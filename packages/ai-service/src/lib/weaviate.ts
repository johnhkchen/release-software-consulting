import {
  createWeaviateClient,
  semanticSearch,
  hybridSearch,
  getProductById,
  type SearchResult,
  type SearchOptions,
} from "@warp-mall/weaviate";
import type { ProductContext } from "@warp-mall/baml";

let initialized = false;

export async function initWeaviate(): Promise<void> {
  if (initialized) return;

  const host = process.env.WEAVIATE_HOST;
  const scheme = (process.env.WEAVIATE_SCHEME as "http" | "https") ?? "http";
  const apiKey = process.env.WEAVIATE_API_KEY;

  if (!host) {
    throw new Error("WEAVIATE_HOST must be set");
  }

  await createWeaviateClient({ host, scheme, apiKey });
  initialized = true;
}

export async function searchProducts(
  query: string,
  options: SearchOptions = {}
): Promise<ProductContext[]> {
  await initWeaviate();

  const results = await hybridSearch(query, {
    limit: options.limit ?? 5,
    ...options,
  });

  return results.map(toProductContext);
}

export async function semanticSearchProducts(
  query: string,
  options: SearchOptions = {}
): Promise<ProductContext[]> {
  await initWeaviate();

  const results = await semanticSearch(query, {
    limit: options.limit ?? 5,
    ...options,
  });

  return results.map(toProductContext);
}

export async function getProduct(productId: string): Promise<ProductContext | null> {
  await initWeaviate();

  const result = await getProductById(productId);
  if (!result) return null;

  return toProductContext(result);
}

function toProductContext(result: SearchResult): ProductContext {
  return {
    id: result.product.productId,
    name: result.product.name,
    description: result.product.description,
    category: result.product.category,
    price: result.product.price,
    variants: [],
    attributes: Object.fromEntries(
      (result.product.attributes ?? []).map((attr) => [attr, "true"])
    ),
  };
}

export type { SearchOptions };
