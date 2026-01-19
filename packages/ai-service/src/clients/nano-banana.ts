/**
 * Nano Banana Client (Gemini Native Image Generation)
 *
 * Fast preview image generation using Gemini's native image output.
 * Named "Nano Banana" internally - Google's codename for this feature.
 *
 * Uses generateContent with responseModalities: ["IMAGE"]
 */

import type { ImageGenerationResult, ImageGenerationOptions } from "../services/image-generation.js";

// Gemini 2.5 Flash Image - production ready native image generation (Nano Banana)
const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent";

const DEFAULT_OPTIONS: ImageGenerationOptions = {
  width: 1024,
  height: 1024,
  aspectRatio: "1:1",
};

export class NanoBananaError extends Error {
  constructor(
    message: string,
    public code: "RATE_LIMIT" | "API_ERROR" | "INVALID_PROMPT" | "CONFIG_ERROR",
    public retryable: boolean = false
  ) {
    super(message);
    this.name = "NanoBananaError";
  }
}

interface GeminiRequest {
  contents: Array<{
    parts: Array<{
      text: string;
    }>;
  }>;
  generationConfig: {
    responseModalities: string[];
    responseMimeType?: string;
  };
}

interface GeminiResponse {
  candidates?: Array<{
    content: {
      parts: Array<{
        text?: string;
        inlineData?: {
          mimeType: string;
          data: string;
        };
      }>;
    };
  }>;
  error?: {
    code: number;
    message: string;
    status: string;
  };
}

export async function generateWithNanoBanana(
  prompt: string,
  options: ImageGenerationOptions = {}
): Promise<ImageGenerationResult> {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    throw new NanoBananaError(
      "GOOGLE_API_KEY is not configured",
      "CONFIG_ERROR",
      false
    );
  }

  const startTime = Date.now();
  const mergedOptions = { ...DEFAULT_OPTIONS, ...options };

  // Build the image generation prompt
  const imagePrompt = `Generate a product image: ${prompt}. Style: professional product photography, clean background, high quality.`;

  const requestBody: GeminiRequest = {
    contents: [
      {
        parts: [{ text: imagePrompt }],
      },
    ],
    generationConfig: {
      responseModalities: ["IMAGE", "TEXT"],
    },
  };

  try {
    const response = await fetch(GEMINI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();

      if (response.status === 429) {
        throw new NanoBananaError(
          "Rate limit exceeded for Gemini API",
          "RATE_LIMIT",
          true
        );
      }

      if (response.status === 400) {
        throw new NanoBananaError(
          `Invalid request: ${errorText}`,
          "INVALID_PROMPT",
          false
        );
      }

      throw new NanoBananaError(
        `Gemini API error (${response.status}): ${errorText}`,
        "API_ERROR",
        response.status >= 500
      );
    }

    const data: GeminiResponse = await response.json();

    if (data.error) {
      throw new NanoBananaError(
        `Gemini API error: ${data.error.message}`,
        "API_ERROR",
        true
      );
    }

    if (!data.candidates || data.candidates.length === 0) {
      throw new NanoBananaError(
        "No response from Gemini API",
        "API_ERROR",
        true
      );
    }

    // Find the image part in the response
    const parts = data.candidates[0].content.parts;
    const imagePart = parts.find((p) => p.inlineData);

    if (!imagePart?.inlineData) {
      throw new NanoBananaError(
        "No image returned from Gemini API",
        "API_ERROR",
        true
      );
    }

    const generationTime = Date.now() - startTime;
    const mimeType = imagePart.inlineData.mimeType || "image/png";

    return {
      url: `data:${mimeType};base64,${imagePart.inlineData.data}`,
      width: mergedOptions.width ?? 1024,
      height: mergedOptions.height ?? 1024,
      model: "nano-banana",
      prompt,
      generationTime,
    };
  } catch (error) {
    if (error instanceof NanoBananaError) {
      throw error;
    }

    const message = error instanceof Error ? error.message : String(error);

    // Handle rate limiting
    if (message.includes("429") || message.toLowerCase().includes("rate limit")) {
      throw new NanoBananaError(
        "Rate limit exceeded for Gemini API",
        "RATE_LIMIT",
        true
      );
    }

    // Handle content safety issues
    if (message.toLowerCase().includes("safety") || message.toLowerCase().includes("blocked")) {
      throw new NanoBananaError(
        "Prompt was rejected by content safety filter",
        "INVALID_PROMPT",
        false
      );
    }

    throw new NanoBananaError(
      `Gemini API error: ${message}`,
      "API_ERROR",
      true
    );
  }
}
