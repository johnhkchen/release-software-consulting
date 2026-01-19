/**
 * Vendure Admin API Client
 *
 * Handles admin operations like creating assets and updating products.
 * Used for syncing generated images back to the Vendure catalog.
 */

const VENDURE_ADMIN_API =
  process.env.VENDURE_ADMIN_API || "http://localhost:3000/admin-api";

export class VendureAdminError extends Error {
  constructor(
    message: string,
    public code: "CONFIG_ERROR" | "AUTH_ERROR" | "API_ERROR" | "NOT_FOUND",
    public retryable: boolean = false
  ) {
    super(message);
    this.name = "VendureAdminError";
  }
}

export interface VendureAsset {
  id: string;
  name: string;
  preview: string;
  source: string;
}

export interface VendureProduct {
  id: string;
  name: string;
  featuredAsset: VendureAsset | null;
}

// Cache admin session cookies (includes session and session.sig for signed cookies)
let adminSessionCookies: string | null = null;

/**
 * Authenticate with Vendure Admin API
 */
async function authenticate(): Promise<string> {
  if (adminSessionCookies) {
    return adminSessionCookies;
  }

  const username = process.env.VENDURE_ADMIN_USERNAME || "superadmin";
  const password = process.env.VENDURE_ADMIN_PASSWORD || "superadmin";

  const loginMutation = `
    mutation Login($username: String!, $password: String!) {
      login(username: $username, password: $password) {
        ... on CurrentUser {
          id
        }
        ... on InvalidCredentialsError {
          message
        }
        ... on NativeAuthStrategyError {
          message
        }
      }
    }
  `;

  const response = await fetch(VENDURE_ADMIN_API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: loginMutation,
      variables: { username, password },
    }),
  });

  if (!response.ok) {
    throw new VendureAdminError(
      `Failed to connect to Vendure Admin API: ${response.status}`,
      "CONFIG_ERROR",
      true
    );
  }

  const json = await response.json();

  if (json.errors) {
    throw new VendureAdminError(
      `GraphQL error during login: ${json.errors[0]?.message}`,
      "AUTH_ERROR",
      false
    );
  }

  const result = json.data?.login;
  if (result?.message) {
    throw new VendureAdminError(
      `Login failed: ${result.message}`,
      "AUTH_ERROR",
      false
    );
  }

  // Extract all session cookies from response headers (session + session.sig)
  // Vendure uses signed cookies for security
  const setCookieHeaders = response.headers.get("set-cookie");
  if (setCookieHeaders) {
    // Parse all cookies from the Set-Cookie header
    const cookies: string[] = [];
    const sessionMatch = setCookieHeaders.match(/session=([^;]+)/);
    const sessionSigMatch = setCookieHeaders.match(/session\.sig=([^;]+)/);

    if (sessionMatch) {
      cookies.push(`session=${sessionMatch[1]}`);
    }
    if (sessionSigMatch) {
      cookies.push(`session.sig=${sessionSigMatch[1]}`);
    }

    if (cookies.length > 0) {
      adminSessionCookies = cookies.join("; ");
      return adminSessionCookies;
    }
  }

  throw new VendureAdminError(
    "Failed to extract auth cookies from Vendure response",
    "AUTH_ERROR",
    false
  );
}

/**
 * Execute a GraphQL request against Vendure Admin API
 */
async function adminRequest<T>(
  query: string,
  variables?: Record<string, unknown>,
  channelToken?: string
): Promise<T> {
  const sessionCookies = await authenticate();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Cookie: sessionCookies,
  };

  if (channelToken) {
    headers["vendure-token"] = channelToken;
  }

  const response = await fetch(VENDURE_ADMIN_API, {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    throw new VendureAdminError(
      `Vendure Admin API error: ${response.status}`,
      "API_ERROR",
      response.status >= 500
    );
  }

  const json = await response.json();

  if (json.errors) {
    throw new VendureAdminError(
      `GraphQL error: ${json.errors[0]?.message}`,
      "API_ERROR",
      false
    );
  }

  return json.data;
}

/**
 * Create an asset in Vendure from a URL
 *
 * @param imageUrl - The URL of the image to create an asset from
 * @param filename - Optional filename for the asset
 * @param channelToken - Optional channel token for multi-tenancy
 */
export async function createAssetFromUrl(
  imageUrl: string,
  filename?: string,
  channelToken?: string
): Promise<VendureAsset> {
  // Fetch the image from URL
  const imageResponse = await fetch(imageUrl);
  if (!imageResponse.ok) {
    throw new VendureAdminError(
      `Failed to fetch image from URL: ${imageResponse.status}`,
      "API_ERROR",
      true
    );
  }

  const imageBuffer = await imageResponse.arrayBuffer();
  const contentType = imageResponse.headers.get("content-type") || "image/png";
  const assetFilename = filename || `generated-${Date.now()}.png`;

  // Authenticate first
  const sessionCookies = await authenticate();

  // Use GraphQL multipart request spec format
  // See: https://github.com/jaydenseric/graphql-multipart-request-spec
  const mutation = `
    mutation CreateAssets($input: [CreateAssetInput!]!) {
      createAssets(input: $input) {
        ... on Asset {
          id
          name
          preview
          source
        }
      }
    }
  `;

  const operations = {
    query: mutation,
    variables: {
      input: [
        {
          file: null, // Will be mapped from form data
        },
      ],
    },
  };

  const map = {
    "0": ["variables.input.0.file"],
  };

  const formData = new FormData();
  formData.append("operations", JSON.stringify(operations));
  formData.append("map", JSON.stringify(map));

  // Create blob from image buffer
  const blob = new Blob([Buffer.from(imageBuffer)], { type: contentType });
  formData.append("0", blob, assetFilename);

  const headers: Record<string, string> = {
    Cookie: sessionCookies,
  };

  if (channelToken) {
    headers["vendure-token"] = channelToken;
  }

  const uploadResponse = await fetch(VENDURE_ADMIN_API, {
    method: "POST",
    headers,
    body: formData,
  });

  if (!uploadResponse.ok) {
    const errorText = await uploadResponse.text();
    throw new VendureAdminError(
      `Failed to upload asset: ${uploadResponse.status} - ${errorText}`,
      "API_ERROR",
      true
    );
  }

  const uploadResult = await uploadResponse.json();

  if (uploadResult.errors) {
    throw new VendureAdminError(
      `GraphQL error during asset creation: ${uploadResult.errors[0]?.message}`,
      "API_ERROR",
      false
    );
  }

  const assets = uploadResult.data?.createAssets;
  if (Array.isArray(assets) && assets.length > 0) {
    const asset = assets[0];
    return {
      id: asset.id,
      name: asset.name,
      preview: asset.preview,
      source: asset.source,
    };
  }

  throw new VendureAdminError(
    "Asset upload returned unexpected format",
    "API_ERROR",
    true
  );
}

/**
 * Update a product's featured asset
 *
 * @param productId - The product ID to update
 * @param assetId - The asset ID to set as featured
 * @param channelToken - Optional channel token for multi-tenancy
 */
export async function updateProductFeaturedAsset(
  productId: string,
  assetId: string,
  channelToken?: string
): Promise<VendureProduct> {
  const mutation = `
    mutation UpdateProductFeaturedAsset($productId: ID!, $assetId: ID!) {
      updateProduct(input: {
        id: $productId
        featuredAssetId: $assetId
      }) {
        id
        name
        featuredAsset {
          id
          preview
          source
        }
      }
    }
  `;

  const result = await adminRequest<{ updateProduct: VendureProduct }>(
    mutation,
    { productId, assetId },
    channelToken
  );

  if (!result.updateProduct) {
    throw new VendureAdminError(
      `Product ${productId} not found`,
      "NOT_FOUND",
      false
    );
  }

  return result.updateProduct;
}

/**
 * Full sync: Create asset from URL and assign to product
 *
 * @param productId - The product ID to update
 * @param imageUrl - The URL of the generated image
 * @param channelToken - The channel token (store ID)
 */
export async function syncImageToVendure(
  productId: string,
  imageUrl: string,
  channelToken: string
): Promise<{ asset: VendureAsset; product: VendureProduct }> {
  // 1. Create asset from URL (assets are global, no channel token needed)
  const filename = `product-${productId}-generated-${Date.now()}`;
  const asset = await createAssetFromUrl(imageUrl, filename);

  // 2. Assign asset to product (use channel token for product operations)
  const product = await updateProductFeaturedAsset(
    productId,
    asset.id,
    channelToken
  );

  return { asset, product };
}

/**
 * Check if Vendure Admin API is reachable
 */
export async function isVendureAdminAvailable(): Promise<boolean> {
  try {
    const response = await fetch(VENDURE_ADMIN_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: "{ __typename }" }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Clear cached admin session (useful for testing)
 */
export function clearAdminSession(): void {
  adminSessionCookies = null;
}
