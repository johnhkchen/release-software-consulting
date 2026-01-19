import { getWeaviateClient } from "./client.js";
import weaviate from "weaviate-client";

export const PRODUCT_COLLECTION = "Product";

export interface ProductVector {
  productId: string;
  name: string;
  description: string;
  category: string;
  attributes: string[];
  price: number;
}

export async function ensureProductCollection(): Promise<void> {
  const client = getWeaviateClient();

  const exists = await client.collections.exists(PRODUCT_COLLECTION);
  if (exists) {
    return;
  }

  await client.collections.create({
    name: PRODUCT_COLLECTION,
    description: "Product catalog for semantic search",
    vectorizers: weaviate.configure.vectorizer.text2VecPalm({
      projectId: "warp-mall",
      modelId: "text-embedding-004",
      sourceProperties: ["name", "description"],
    }),
    properties: [
      {
        name: "productId",
        dataType: "text" as const,
        description: "Reference ID linking to Turso/Medusa product",
        indexFilterable: true,
        indexSearchable: false,
      },
      {
        name: "name",
        dataType: "text" as const,
        description: "Product name",
        indexFilterable: true,
        indexSearchable: true,
      },
      {
        name: "description",
        dataType: "text" as const,
        description: "Product description",
        indexFilterable: false,
        indexSearchable: true,
      },
      {
        name: "category",
        dataType: "text" as const,
        description: "Product category",
        indexFilterable: true,
        indexSearchable: true,
      },
      {
        name: "attributes",
        dataType: "text[]" as const,
        description: "Product attributes like spicy, vegan, etc.",
        indexFilterable: true,
        indexSearchable: true,
      },
      {
        name: "price",
        dataType: "number" as const,
        description: "Product price",
        indexFilterable: true,
        indexSearchable: false,
      },
    ],
  });
}

export async function deleteProductCollection(): Promise<void> {
  const client = getWeaviateClient();
  const exists = await client.collections.exists(PRODUCT_COLLECTION);
  if (exists) {
    await client.collections.delete(PRODUCT_COLLECTION);
  }
}
