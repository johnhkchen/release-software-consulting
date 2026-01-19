/**
 * Cloudinary Upload Service
 *
 * Handles uploading generated images to Cloudinary CDN.
 * Images are organized in folder structure: generated/{storeId}/
 */

import { v2 as cloudinary } from "cloudinary";

// Configure Cloudinary with environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export interface CloudinaryUploadResult {
  publicId: string;
  url: string;
  secureUrl: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
}

export interface CloudinaryUploadOptions {
  productId: string;
  storeId: string;
  filename?: string;
}

export class CloudinaryError extends Error {
  constructor(
    message: string,
    public code: "CONFIG_ERROR" | "UPLOAD_ERROR" | "INVALID_INPUT",
    public retryable: boolean = false
  ) {
    super(message);
    this.name = "CloudinaryError";
  }
}

/**
 * Check if Cloudinary is properly configured
 */
export function isCloudinaryConfigured(): boolean {
  return !!(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );
}

/**
 * Upload a generated image to Cloudinary
 *
 * @param imageData - Base64 encoded image data or data URL
 * @param options - Upload options including productId and storeId
 * @returns Upload result with URLs and metadata
 */
export async function uploadGeneratedImage(
  imageData: string,
  options: CloudinaryUploadOptions
): Promise<CloudinaryUploadResult> {
  if (!isCloudinaryConfigured()) {
    throw new CloudinaryError(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
      "CONFIG_ERROR",
      false
    );
  }

  if (!imageData) {
    throw new CloudinaryError("Image data is required", "INVALID_INPUT", false);
  }

  if (!options.productId || !options.storeId) {
    throw new CloudinaryError(
      "productId and storeId are required",
      "INVALID_INPUT",
      false
    );
  }

  // Ensure the image data is in data URL format
  const dataUrl = imageData.startsWith("data:")
    ? imageData
    : `data:image/png;base64,${imageData}`;

  // Generate a unique filename
  const filename =
    options.filename || `${options.productId}-${Date.now()}`;

  try {
    const result = await cloudinary.uploader.upload(dataUrl, {
      folder: `generated/${options.storeId}`,
      public_id: filename,
      resource_type: "image",
      overwrite: true,
      transformation: [
        { quality: "auto:best" },
        { fetch_format: "auto" },
      ],
      tags: ["generated", options.storeId, options.productId],
    });

    return {
      publicId: result.public_id,
      url: result.url,
      secureUrl: result.secure_url,
      width: result.width,
      height: result.height,
      format: result.format,
      bytes: result.bytes,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    // Check for rate limiting
    if (message.includes("rate") || message.includes("limit")) {
      throw new CloudinaryError(
        "Cloudinary rate limit exceeded",
        "UPLOAD_ERROR",
        true
      );
    }

    throw new CloudinaryError(
      `Failed to upload image to Cloudinary: ${message}`,
      "UPLOAD_ERROR",
      true
    );
  }
}

/**
 * Upload an image from a URL to Cloudinary
 *
 * @param imageUrl - The URL of the image to upload
 * @param options - Upload options including productId and storeId
 * @returns Upload result with URLs and metadata
 */
export async function uploadFromUrl(
  imageUrl: string,
  options: CloudinaryUploadOptions
): Promise<CloudinaryUploadResult> {
  if (!isCloudinaryConfigured()) {
    throw new CloudinaryError(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
      "CONFIG_ERROR",
      false
    );
  }

  if (!imageUrl) {
    throw new CloudinaryError("Image URL is required", "INVALID_INPUT", false);
  }

  if (!options.productId || !options.storeId) {
    throw new CloudinaryError(
      "productId and storeId are required",
      "INVALID_INPUT",
      false
    );
  }

  const filename =
    options.filename || `${options.productId}-${Date.now()}`;

  try {
    const result = await cloudinary.uploader.upload(imageUrl, {
      folder: `generated/${options.storeId}`,
      public_id: filename,
      resource_type: "image",
      overwrite: true,
      transformation: [
        { quality: "auto:best" },
        { fetch_format: "auto" },
      ],
      tags: ["generated", options.storeId, options.productId],
    });

    return {
      publicId: result.public_id,
      url: result.url,
      secureUrl: result.secure_url,
      width: result.width,
      height: result.height,
      format: result.format,
      bytes: result.bytes,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    throw new CloudinaryError(
      `Failed to upload image from URL to Cloudinary: ${message}`,
      "UPLOAD_ERROR",
      true
    );
  }
}
