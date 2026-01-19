/**
 * Image Generation Service
 *
 * Orchestrates image generation using Nano Banana (Gemini Imagen) for previews
 * and Adobe Firefly for production-quality images.
 */

export interface ImageGenerationResult {
  url: string;
  width: number;
  height: number;
  model: "nano-banana" | "firefly";
  prompt: string;
  generationTime: number;
}

export interface ImageGenerationOptions {
  width?: number;
  height?: number;
  aspectRatio?: "1:1" | "16:9" | "4:3" | "3:2";
}

export interface ImageGenerationService {
  generatePreview(prompt: string, options?: ImageGenerationOptions): Promise<ImageGenerationResult>;
  generateProduction(prompt: string, options?: ImageGenerationOptions): Promise<ImageGenerationResult>;
}
