/**
 * Image Generation Routes
 *
 * API endpoints for generating product images using Nano Banana (preview)
 * and Adobe Firefly (production). Supports optional persistence to Cloudinary
 * and sync to Vendure catalog.
 */

import { Hono } from "hono";
import { streamSSE } from "hono/streaming";
import { generateImagePrompt, streamImagePrompt, type ProductImageContext, type ImageStyle } from "../lib/baml.js";
import { generateWithNanoBanana, NanoBananaError } from "../clients/nano-banana.js";
import { generateWithFirefly, FireflyError } from "../clients/firefly.js";
import type { ImageGenerationOptions } from "../services/image-generation.js";
import {
  uploadFromUrl,
  isCloudinaryConfigured,
  CloudinaryError,
} from "../services/cloudinary.js";
import {
  syncImageToVendure,
  isVendureAdminAvailable,
  VendureAdminError,
} from "../clients/vendure-admin.js";

export const imageRoutes = new Hono();

// Re-export ImageStyle enum values for API consumers
const VALID_STYLES = ["Realistic", "ThreeDRender", "FlatArt", "Watercolor"] as const;

interface PreviewRequest {
  productId?: string;
  productName: string;
  productDescription: string;
  category?: string;
  style?: (typeof VALID_STYLES)[number];
  attributes?: Record<string, string>;
}

interface GenerateRequest extends PreviewRequest {
  previewApproved?: boolean;
  negativePrompt?: string;
  // Persistence options - if provided, image will be saved to Cloudinary and Vendure
  persist?: {
    storeId: string;       // Cloudinary folder and Vendure channel token
    productId: string;     // Product ID to update in Vendure
  };
}

function parseStyle(style?: string): ImageStyle {
  if (!style) return "Realistic" as ImageStyle;
  if (VALID_STYLES.includes(style as typeof VALID_STYLES[number])) {
    return style as ImageStyle;
  }
  return "Realistic" as ImageStyle;
}

imageRoutes.post("/image/preview", async (c) => {
  const body = await c.req.json<PreviewRequest>();
  const { span, generation } = c.get("trace");

  // Validate required fields
  if (!body.productName || typeof body.productName !== "string") {
    return c.json({ error: "productName is required" }, 400);
  }

  if (!body.productDescription || typeof body.productDescription !== "string") {
    return c.json({ error: "productDescription is required" }, 400);
  }

  try {
    // Build product context for BAML
    const productContext: ProductImageContext = {
      name: body.productName,
      description: body.productDescription,
      category: body.category ?? "general",
      style: parseStyle(body.style),
      attributes: body.attributes ?? {},
    };

    // Generate prompt using BAML
    const promptGen = generation("GenerateProductImagePrompt", { product: productContext });
    let imagePrompt;
    try {
      imagePrompt = await generateImagePrompt(productContext);
      promptGen.end({
        subject: imagePrompt.subject,
        full_prompt: imagePrompt.full_prompt,
      });
    } catch (error) {
      promptGen.error(error instanceof Error ? error : new Error(String(error)));
      throw error;
    }

    // Generate preview image using Nano Banana
    const imageGen = span("nano-banana-generation", { prompt: imagePrompt.full_prompt });
    let result;
    try {
      const options: ImageGenerationOptions = {
        aspectRatio: "1:1",
      };
      result = await generateWithNanoBanana(imagePrompt.full_prompt, options);
      imageGen.end({
        model: result.model,
        generationTime: result.generationTime,
        width: result.width,
        height: result.height,
      });
    } catch (error) {
      imageGen.error(error instanceof Error ? error : new Error(String(error)));
      throw error;
    }

    return c.json({
      url: result.url,
      width: result.width,
      height: result.height,
      model: result.model,
      generationTime: result.generationTime,
      prompt: {
        subject: imagePrompt.subject,
        full_prompt: imagePrompt.full_prompt,
        negative_prompt: imagePrompt.negative_prompt,
      },
    });
  } catch (error) {
    console.error("Preview generation error:", error);

    if (error instanceof NanoBananaError) {
      const status = error.code === "RATE_LIMIT" ? 429 : error.code === "CONFIG_ERROR" ? 503 : 500;
      return c.json(
        {
          error: "Preview generation failed",
          code: error.code,
          message: error.message,
          retryable: error.retryable,
        },
        status
      );
    }

    return c.json(
      {
        error: "Preview generation failed",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      500
    );
  }
});

imageRoutes.post("/image/generate", async (c) => {
  const body = await c.req.json<GenerateRequest>();
  const { span, generation } = c.get("trace");
  const streamMode = c.req.header("Accept") === "text/event-stream";

  // Validate required fields
  if (!body.productName || typeof body.productName !== "string") {
    return c.json({ error: "productName is required" }, 400);
  }

  if (!body.productDescription || typeof body.productDescription !== "string") {
    return c.json({ error: "productDescription is required" }, 400);
  }

  // If streaming mode, use SSE
  if (streamMode) {
    let eventId = 0;
    return streamSSE(c, async (stream) => {
      try {
        // Build product context for BAML
        const productContext: ProductImageContext = {
          name: body.productName,
          description: body.productDescription,
          category: body.category ?? "general",
          style: parseStyle(body.style),
          attributes: body.attributes ?? {},
        };

        // Stream prompt generation
        const promptGen = generation("GenerateProductImagePrompt", { product: productContext });
        let imagePrompt;
        try {
          const startTime = Date.now();

          // Use BAML streaming to get prompt chunks as they're generated
          const promptStream = streamImagePrompt(productContext);

          for await (const partial of promptStream) {
            // Stream each chunk of the prompt as it's generated
            if (partial.full_prompt) {
              await stream.writeSSE({
                data: JSON.stringify({
                  prompt: partial.full_prompt,
                  partial: true,
                }),
                event: "prompt-chunk",
                id: String(eventId++),
              });
            }
          }

          // Get the final complete prompt
          imagePrompt = await promptStream.getFinalResponse();
          const duration = Date.now() - startTime;

          promptGen.end({
            subject: imagePrompt.subject,
            full_prompt: imagePrompt.full_prompt,
          });

          // Send final complete event
          await stream.writeSSE({
            data: JSON.stringify({
              prompt: imagePrompt.full_prompt,
              subject: imagePrompt.subject,
              duration,
              partial: false,
            }),
            event: "prompt-complete",
            id: String(eventId++),
          });
        } catch (error) {
          promptGen.error(error instanceof Error ? error : new Error(String(error)));
          await stream.writeSSE({
            data: JSON.stringify({ error: "Failed to generate prompt" }),
            event: "error",
            id: String(eventId++),
          });
          return;
        }

        // Stream image generation progress
        await stream.writeSSE({
          data: JSON.stringify({ message: "Generating image..." }),
          event: "image-start",
          id: String(eventId++),
        });

        const useFirefly = !!(process.env.FIREFLY_CLIENT_ID && process.env.FIREFLY_ACCESS_TOKEN);
        const providerName = useFirefly ? "firefly" : "nano-banana";
        const imageGen = span(`${providerName}-generation`, { prompt: imagePrompt.full_prompt });

        let result;
        try {
          const startTime = Date.now();
          if (useFirefly) {
            const negativePrompt = body.negativePrompt ?? imagePrompt.negative_prompt;
            result = await generateWithFirefly(imagePrompt.full_prompt, { aspectRatio: "1:1" }, negativePrompt);
          } else {
            result = await generateWithNanoBanana(imagePrompt.full_prompt, { aspectRatio: "1:1" });
          }

          imageGen.end({
            model: result.model,
            generationTime: result.generationTime,
            width: result.width,
            height: result.height,
          });

          await stream.writeSSE({
            data: JSON.stringify({
              url: result.url,
              duration: Date.now() - startTime,
            }),
            event: "image-complete",
            id: String(eventId++),
          });
        } catch (error) {
          imageGen.error(error instanceof Error ? error : new Error(String(error)));
          await stream.writeSSE({
            data: JSON.stringify({ error: "Failed to generate image" }),
            event: "error",
            id: String(eventId++),
          });
          return;
        }

        // Handle persistence
        if (body.persist) {
          const { storeId, productId } = body.persist;
          await stream.writeSSE({
            data: JSON.stringify({ message: "Saving to Cloudinary..." }),
            event: "persist-start",
            id: String(eventId++),
          });

          if (!isCloudinaryConfigured()) {
            await stream.writeSSE({
              data: JSON.stringify({ reason: "Cloudinary not configured" }),
              event: "persist-skipped",
              id: String(eventId++),
            });
          } else {
            try {
              const cloudinaryResult = await uploadFromUrl(result.url, { productId, storeId });
              await stream.writeSSE({
                data: JSON.stringify({
                  cloudinaryUrl: cloudinaryResult.secureUrl,
                }),
                event: "persist-complete",
                id: String(eventId++),
              });

              // Try Vendure sync
              try {
                const vendureResult = await syncImageToVendure(productId, cloudinaryResult.secureUrl, storeId);
                await stream.writeSSE({
                  data: JSON.stringify({
                    assetId: vendureResult.asset.id,
                  }),
                  event: "vendure-complete",
                  id: String(eventId++),
                });
              } catch (vendureError) {
                console.error("[Image Persistence] Vendure sync failed:", vendureError);
              }
            } catch (persistError) {
              console.error("[Image Persistence] Cloudinary upload failed:", persistError);
            }
          }
        }

        await stream.writeSSE({
          data: JSON.stringify({}),
          event: "done",
          id: String(eventId++),
        });
      } catch (error) {
        await stream.writeSSE({
          data: JSON.stringify({
            error: error instanceof Error ? error.message : "Unknown error",
          }),
          event: "error",
          id: String(eventId++),
        });
      }
    });
  }

  // Non-streaming mode (original implementation)
  try {
    // Build product context for BAML
    const productContext: ProductImageContext = {
      name: body.productName,
      description: body.productDescription,
      category: body.category ?? "general",
      style: parseStyle(body.style),
      attributes: body.attributes ?? {},
    };

    // Generate prompt using BAML
    const promptGen = generation("GenerateProductImagePrompt", { product: productContext });
    let imagePrompt;
    try {
      imagePrompt = await generateImagePrompt(productContext);
      promptGen.end({
        subject: imagePrompt.subject,
        full_prompt: imagePrompt.full_prompt,
      });
    } catch (error) {
      promptGen.error(error instanceof Error ? error : new Error(String(error)));
      throw error;
    }

    // Generate image - use Firefly if configured, otherwise fall back to Nano Banana
    const useFirefly = !!(process.env.FIREFLY_CLIENT_ID && process.env.FIREFLY_ACCESS_TOKEN);
    const providerName = useFirefly ? "firefly" : "nano-banana";
    const imageGen = span(`${providerName}-generation`, { prompt: imagePrompt.full_prompt });
    let result;
    try {
      if (useFirefly) {
        const negativePrompt = body.negativePrompt ?? imagePrompt.negative_prompt;
        result = await generateWithFirefly(imagePrompt.full_prompt, { aspectRatio: "1:1" }, negativePrompt);
      } else {
        // Fall back to Nano Banana when Firefly isn't configured
        result = await generateWithNanoBanana(imagePrompt.full_prompt, { aspectRatio: "1:1" });
      }
      imageGen.end({
        model: result.model,
        generationTime: result.generationTime,
        width: result.width,
        height: result.height,
      });
    } catch (error) {
      imageGen.error(error instanceof Error ? error : new Error(String(error)));
      throw error;
    }

    // If persistence is requested, upload to Cloudinary and sync to Vendure
    let persistenceResult: {
      cloudinary?: {
        publicId: string;
        secureUrl: string;
      };
      vendure?: {
        assetId: string;
        productId: string;
      };
    } | undefined;

    if (body.persist) {
      const { storeId, productId } = body.persist;
      console.log(`[Image Persistence] Starting persistence for product ${productId} in store ${storeId}`);

      const persistSpan = span("image-persistence", { storeId, productId });

      try {
        // Check if Cloudinary is configured before attempting upload
        if (!isCloudinaryConfigured()) {
          console.warn('[Image Persistence] Cloudinary is not configured. Skipping persistence.');
          console.warn('[Image Persistence] Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to enable image persistence.');
          persistSpan.end({ skipped: true, reason: 'Cloudinary not configured' });
        } else {
          // 1. Upload to Cloudinary
          console.log(`[Image Persistence] Uploading to Cloudinary: ${result.url}`);
          const cloudinarySpan = span("cloudinary-upload", { storeId, productId });
          const cloudinaryResult = await uploadFromUrl(result.url, {
            productId,
            storeId,
          });
          cloudinarySpan.end({
            publicId: cloudinaryResult.publicId,
            secureUrl: cloudinaryResult.secureUrl,
          });
          console.log(`[Image Persistence] Cloudinary upload successful: ${cloudinaryResult.secureUrl}`);

          persistenceResult = {
            cloudinary: {
              publicId: cloudinaryResult.publicId,
              secureUrl: cloudinaryResult.secureUrl,
            },
          };

          // 2. Sync to Vendure (create asset + update product)
          const vendureSpan = span("vendure-sync", { productId, storeId });
          try {
            console.log(`[Image Persistence] Syncing to Vendure for product ${productId}`);
            const vendureResult = await syncImageToVendure(
              productId,
              cloudinaryResult.secureUrl,
              storeId
            );
            vendureSpan.end({
              assetId: vendureResult.asset.id,
              productId: vendureResult.product.id,
            });
            console.log(`[Image Persistence] Vendure sync successful. Asset ID: ${vendureResult.asset.id}`);

            persistenceResult.vendure = {
              assetId: vendureResult.asset.id,
              productId: vendureResult.product.id,
            };
          } catch (vendureError) {
            // Log Vendure sync failure but don't fail the whole request
            // The image is still available via Cloudinary
            vendureSpan.error(
              vendureError instanceof Error ? vendureError : new Error(String(vendureError))
            );
            console.error("[Image Persistence] Vendure sync failed:", vendureError);
            console.error("[Image Persistence] Image is still available via Cloudinary");
          }

          persistSpan.end({
            cloudinary: persistenceResult.cloudinary,
            vendure: persistenceResult.vendure,
          });
        }
      } catch (persistError) {
        persistSpan.error(
          persistError instanceof Error ? persistError : new Error(String(persistError))
        );

        // If Cloudinary fails, we still return the generated image
        console.error("[Image Persistence] Persistence failed:", persistError);
        if (persistError instanceof CloudinaryError) {
          console.error(`[Image Persistence] Cloudinary error code: ${persistError.code}`);
          console.error(`[Image Persistence] Retryable: ${persistError.retryable}`);
        }
      }
    } else {
      console.log('[Image Persistence] No persistence requested (missing storeId or productId)');
    }

    return c.json({
      url: persistenceResult?.cloudinary?.secureUrl || result.url,
      width: result.width,
      height: result.height,
      model: result.model,
      generationTime: result.generationTime,
      prompt: {
        subject: imagePrompt.subject,
        full_prompt: imagePrompt.full_prompt,
        negative_prompt: imagePrompt.negative_prompt,
      },
      // Include persistence results if requested
      ...(persistenceResult && {
        persisted: {
          cloudinary: persistenceResult.cloudinary,
          vendure: persistenceResult.vendure,
        },
      }),
    });
  } catch (error) {
    console.error("Image generation error:", error);

    if (error instanceof FireflyError) {
      const status =
        error.code === "RATE_LIMIT"
          ? 429
          : error.code === "AUTH_ERROR"
            ? 401
            : error.code === "CONFIG_ERROR"
              ? 503
              : 500;
      return c.json(
        {
          error: "Image generation failed",
          code: error.code,
          message: error.message,
          retryable: error.retryable,
        },
        status
      );
    }

    if (error instanceof NanoBananaError) {
      const status = error.code === "RATE_LIMIT" ? 429 : error.code === "CONFIG_ERROR" ? 503 : 500;
      return c.json(
        {
          error: "Image generation failed",
          code: error.code,
          message: error.message,
          retryable: error.retryable,
        },
        status
      );
    }

    return c.json(
      {
        error: "Image generation failed",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      500
    );
  }
});

// Health check for image generation services
imageRoutes.get("/image/health", async (c) => {
  const vendureAvailable = await isVendureAdminAvailable();

  const checks: Record<string, { configured: boolean; available?: boolean; error?: string }> = {
    "nano-banana": { configured: !!process.env.GOOGLE_API_KEY },
    firefly: {
      configured: !!(process.env.FIREFLY_CLIENT_ID && process.env.FIREFLY_ACCESS_TOKEN),
    },
    cloudinary: {
      configured: isCloudinaryConfigured(),
    },
    vendure: {
      configured: !!process.env.VENDURE_ADMIN_API || true, // Always configured (uses default)
      available: vendureAvailable,
    },
  };

  const allConfigured = Object.values(checks).every((check) => check.configured);

  return c.json({
    status: allConfigured ? "healthy" : "degraded",
    services: checks,
  });
});
