/**
 * Adobe Firefly Client
 *
 * Production-quality image generation using Adobe Firefly API.
 * Commercially licensed and indemnified for enterprise use.
 */

import type { ImageGenerationResult, ImageGenerationOptions } from "../services/image-generation.js";

const FIREFLY_API_URL = "https://firefly-api.adobe.io/v3/images/generate";

const DEFAULT_OPTIONS: ImageGenerationOptions = {
  width: 1024,
  height: 1024,
  aspectRatio: "1:1",
};

export class FireflyError extends Error {
  constructor(
    message: string,
    public code: "RATE_LIMIT" | "API_ERROR" | "INVALID_PROMPT" | "CONFIG_ERROR" | "AUTH_ERROR",
    public retryable: boolean = false
  ) {
    super(message);
    this.name = "FireflyError";
  }
}

interface FireflySize {
  width: number;
  height: number;
}

interface FireflyRequest {
  prompt: string;
  size: FireflySize;
  contentClass?: "photo" | "art";
  n?: number;
  style?: {
    presets?: string[];
  };
  negativePrompt?: string;
}

interface FireflyImage {
  image: {
    url: string;
  };
  seed: number;
}

interface FireflyResponse {
  size: FireflySize;
  outputs: FireflyImage[];
  contentClass: string;
}

interface FireflyErrorResponse {
  error_code: string;
  message: string;
}

function aspectRatioToSize(aspectRatio: string, targetSize: number = 1024): FireflySize {
  switch (aspectRatio) {
    case "1:1":
      return { width: targetSize, height: targetSize };
    case "16:9":
      return { width: targetSize, height: Math.round(targetSize * 9 / 16) };
    case "4:3":
      return { width: targetSize, height: Math.round(targetSize * 3 / 4) };
    case "3:2":
      return { width: targetSize, height: Math.round(targetSize * 2 / 3) };
    default:
      return { width: targetSize, height: targetSize };
  }
}

export async function generateWithFirefly(
  prompt: string,
  options: ImageGenerationOptions = {},
  negativePrompt?: string
): Promise<ImageGenerationResult> {
  const clientId = process.env.FIREFLY_CLIENT_ID;
  const accessToken = process.env.FIREFLY_ACCESS_TOKEN;

  if (!clientId) {
    throw new FireflyError(
      "FIREFLY_CLIENT_ID is not configured",
      "CONFIG_ERROR",
      false
    );
  }

  if (!accessToken) {
    throw new FireflyError(
      "FIREFLY_ACCESS_TOKEN is not configured",
      "CONFIG_ERROR",
      false
    );
  }

  const startTime = Date.now();
  const mergedOptions = { ...DEFAULT_OPTIONS, ...options };
  const size = aspectRatioToSize(mergedOptions.aspectRatio ?? "1:1", mergedOptions.width);

  const requestBody: FireflyRequest = {
    prompt,
    size,
    contentClass: "photo",
    n: 1,
    style: {
      presets: ["product_photography"],
    },
  };

  if (negativePrompt) {
    requestBody.negativePrompt = negativePrompt;
  }

  try {
    const response = await fetch(FIREFLY_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "x-api-key": clientId,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorData: FireflyErrorResponse | null = null;
      try {
        errorData = JSON.parse(errorText);
      } catch {
        // Not JSON, use raw text
      }

      if (response.status === 401 || response.status === 403) {
        throw new FireflyError(
          errorData?.message ?? "Authentication failed with Firefly API",
          "AUTH_ERROR",
          false
        );
      }

      if (response.status === 429) {
        throw new FireflyError(
          "Rate limit exceeded for Firefly API",
          "RATE_LIMIT",
          true
        );
      }

      if (response.status === 400) {
        throw new FireflyError(
          `Invalid request: ${errorData?.message ?? errorText}`,
          "INVALID_PROMPT",
          false
        );
      }

      throw new FireflyError(
        `Firefly API error (${response.status}): ${errorData?.message ?? errorText}`,
        "API_ERROR",
        response.status >= 500
      );
    }

    const data: FireflyResponse = await response.json();

    if (!data.outputs || data.outputs.length === 0) {
      throw new FireflyError(
        "No images returned from Firefly API",
        "API_ERROR",
        true
      );
    }

    const output = data.outputs[0];
    const generationTime = Date.now() - startTime;

    return {
      url: output.image.url,
      width: data.size.width,
      height: data.size.height,
      model: "firefly",
      prompt,
      generationTime,
    };
  } catch (error) {
    if (error instanceof FireflyError) {
      throw error;
    }

    const message = error instanceof Error ? error.message : String(error);

    // Handle rate limiting
    if (message.includes("429") || message.toLowerCase().includes("rate limit")) {
      throw new FireflyError(
        "Rate limit exceeded for Firefly API",
        "RATE_LIMIT",
        true
      );
    }

    // Handle auth issues
    if (message.toLowerCase().includes("unauthorized") || message.toLowerCase().includes("forbidden")) {
      throw new FireflyError(
        "Authentication failed with Firefly API",
        "AUTH_ERROR",
        false
      );
    }

    throw new FireflyError(
      `Firefly API error: ${message}`,
      "API_ERROR",
      true
    );
  }
}
