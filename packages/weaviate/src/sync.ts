import { getWeaviateClient } from "./client.js";
import { PRODUCT_COLLECTION, type ProductVector } from "./schema.js";

export async function upsertProduct(product: ProductVector): Promise<string> {
  const client = getWeaviateClient();
  const collection = client.collections.get(PRODUCT_COLLECTION);

  // Check if product exists
  const existing = await collection.query.fetchObjects({
    filters: collection.filter.byProperty("productId").equal(product.productId),
    limit: 1,
  });

  if (existing.objects.length > 0) {
    // Update existing product
    const uuid = existing.objects[0].uuid;
    await collection.data.update({
      id: uuid,
      properties: {
        productId: product.productId,
        name: product.name,
        description: product.description,
        category: product.category,
        attributes: product.attributes,
        price: product.price,
      },
    });
    return uuid;
  }

  // Insert new product
  const result = await collection.data.insert({
    properties: {
      productId: product.productId,
      name: product.name,
      description: product.description,
      category: product.category,
      attributes: product.attributes,
      price: product.price,
    },
  });

  return result;
}

export async function deleteProduct(productId: string): Promise<boolean> {
  const client = getWeaviateClient();
  const collection = client.collections.get(PRODUCT_COLLECTION);

  const existing = await collection.query.fetchObjects({
    filters: collection.filter.byProperty("productId").equal(productId),
    limit: 1,
  });

  if (existing.objects.length === 0) {
    return false;
  }

  await collection.data.deleteById(existing.objects[0].uuid);
  return true;
}

export async function syncProducts(products: ProductVector[]): Promise<{
  inserted: number;
  updated: number;
  errors: string[];
}> {
  const results = { inserted: 0, updated: 0, errors: [] as string[] };
  const client = getWeaviateClient();
  const collection = client.collections.get(PRODUCT_COLLECTION);

  for (const product of products) {
    try {
      const existing = await collection.query.fetchObjects({
        filters: collection.filter.byProperty("productId").equal(product.productId),
        limit: 1,
      });

      if (existing.objects.length > 0) {
        await collection.data.update({
          id: existing.objects[0].uuid,
          properties: {
            productId: product.productId,
            name: product.name,
            description: product.description,
            category: product.category,
            attributes: product.attributes,
            price: product.price,
          },
        });
        results.updated++;
      } else {
        await collection.data.insert({
          properties: {
            productId: product.productId,
            name: product.name,
            description: product.description,
            category: product.category,
            attributes: product.attributes,
            price: product.price,
          },
        });
        results.inserted++;
      }
    } catch (error) {
      results.errors.push(
        `Failed to sync product ${product.productId}: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  return results;
}
