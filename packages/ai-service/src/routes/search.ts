import { Hono } from "hono";
import { parseSearchIntent } from "../lib/baml.js";
import { searchProducts } from "../lib/weaviate.js";
import type { SearchOptions } from "../lib/weaviate.js";

export const searchRoutes = new Hono();

interface SearchRequest {
  query: string;
  limit?: number;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
}

searchRoutes.post("/search", async (c) => {
  const body = await c.req.json<SearchRequest>();
  const { span, generation } = c.get("trace");

  if (!body.query || typeof body.query !== "string") {
    return c.json({ error: "Query is required" }, 400);
  }

  try {
    // Use BAML to parse the search intent
    const intentGeneration = generation("ProductSearch", { query: body.query });
    let intent;
    try {
      intent = await parseSearchIntent(body.query);
      intentGeneration.end({
        parsedQuery: intent.query,
        filters: intent.filters,
        sortBy: intent.sortBy,
      });
    } catch (error) {
      intentGeneration.error(error instanceof Error ? error : new Error(String(error)));
      throw error;
    }

    // Build search options from intent and request
    const options: SearchOptions = {
      limit: body.limit ?? 10,
      category: intent.filters?.category ?? body.category,
      minPrice: intent.filters?.minPrice ?? body.minPrice,
      maxPrice: intent.filters?.maxPrice ?? body.maxPrice,
    };

    // Search products using the parsed query
    const retrievalSpan = span("weaviate-retrieval", { query: intent.query, options });
    let products;
    try {
      products = await searchProducts(intent.query, options);
      retrievalSpan.end({ productCount: products.length });
    } catch (error) {
      retrievalSpan.error(error instanceof Error ? error : new Error(String(error)));
      throw error;
    }

    return c.json({
      query: intent.query,
      filters: intent.filters,
      sortBy: intent.sortBy,
      products,
      count: products.length,
    });
  } catch (error) {
    console.error("Search error:", error);
    return c.json(
      {
        error: "Search failed",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      500
    );
  }
});
