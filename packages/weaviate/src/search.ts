import { getWeaviateClient } from "./client.js";
import { PRODUCT_COLLECTION, type ProductVector } from "./schema.js";

export interface SearchResult {
  product: ProductVector;
  score: number;
  uuid: string;
}

export interface SearchOptions {
  limit?: number;
  offset?: number;
  category?: string;
  attributes?: string[];
  minPrice?: number;
  maxPrice?: number;
}

export async function semanticSearch(
  query: string,
  options: SearchOptions = {}
): Promise<SearchResult[]> {
  const client = getWeaviateClient();
  const collection = client.collections.get(PRODUCT_COLLECTION);
  const limit = options.limit ?? 10;

  const filters = buildFilters(collection, options);

  const response = await collection.query.nearText(query, {
    limit,
    offset: options.offset,
    filters,
    returnMetadata: ["distance"],
  });

  return response.objects.map((obj) => ({
    product: {
      productId: obj.properties.productId as string,
      name: obj.properties.name as string,
      description: obj.properties.description as string,
      category: obj.properties.category as string,
      attributes: obj.properties.attributes as string[],
      price: obj.properties.price as number,
    },
    score: 1 - (obj.metadata?.distance ?? 0),
    uuid: obj.uuid,
  }));
}

export async function hybridSearch(
  query: string,
  options: SearchOptions = {}
): Promise<SearchResult[]> {
  const client = getWeaviateClient();
  const collection = client.collections.get(PRODUCT_COLLECTION);
  const limit = options.limit ?? 10;

  const filters = buildFilters(collection, options);

  const response = await collection.query.hybrid(query, {
    limit,
    offset: options.offset,
    filters,
    returnMetadata: ["score"],
    alpha: 0.5, // Balance between vector (1.0) and keyword (0.0) search
  });

  return response.objects.map((obj) => ({
    product: {
      productId: obj.properties.productId as string,
      name: obj.properties.name as string,
      description: obj.properties.description as string,
      category: obj.properties.category as string,
      attributes: obj.properties.attributes as string[],
      price: obj.properties.price as number,
    },
    score: obj.metadata?.score ?? 0,
    uuid: obj.uuid,
  }));
}

export async function keywordSearch(
  query: string,
  options: SearchOptions = {}
): Promise<SearchResult[]> {
  const client = getWeaviateClient();
  const collection = client.collections.get(PRODUCT_COLLECTION);
  const limit = options.limit ?? 10;

  const filters = buildFilters(collection, options);

  const response = await collection.query.bm25(query, {
    limit,
    offset: options.offset,
    filters,
    returnMetadata: ["score"],
  });

  return response.objects.map((obj) => ({
    product: {
      productId: obj.properties.productId as string,
      name: obj.properties.name as string,
      description: obj.properties.description as string,
      category: obj.properties.category as string,
      attributes: obj.properties.attributes as string[],
      price: obj.properties.price as number,
    },
    score: obj.metadata?.score ?? 0,
    uuid: obj.uuid,
  }));
}

export async function getProductById(
  productId: string
): Promise<SearchResult | null> {
  const client = getWeaviateClient();
  const collection = client.collections.get(PRODUCT_COLLECTION);

  const response = await collection.query.fetchObjects({
    filters: collection.filter.byProperty("productId").equal(productId),
    limit: 1,
  });

  if (response.objects.length === 0) {
    return null;
  }

  const obj = response.objects[0];
  return {
    product: {
      productId: obj.properties.productId as string,
      name: obj.properties.name as string,
      description: obj.properties.description as string,
      category: obj.properties.category as string,
      attributes: obj.properties.attributes as string[],
      price: obj.properties.price as number,
    },
    score: 1,
    uuid: obj.uuid,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function buildFilters(collection: any, options: SearchOptions) {
  const conditions = [];

  if (options.category) {
    conditions.push(
      collection.filter.byProperty("category").equal(options.category)
    );
  }

  if (options.attributes && options.attributes.length > 0) {
    for (const attr of options.attributes) {
      conditions.push(
        collection.filter.byProperty("attributes").containsAny([attr])
      );
    }
  }

  if (options.minPrice !== undefined) {
    conditions.push(
      collection.filter.byProperty("price").greaterOrEqual(options.minPrice)
    );
  }

  if (options.maxPrice !== undefined) {
    conditions.push(
      collection.filter.byProperty("price").lessOrEqual(options.maxPrice)
    );
  }

  if (conditions.length === 0) {
    return undefined;
  }

  if (conditions.length === 1) {
    return conditions[0];
  }

  return collection.filter.and(...conditions);
}
