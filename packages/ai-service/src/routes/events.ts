import { Hono } from "hono";
import { upsertProduct } from "@warp-mall/weaviate";
import type { ProductVector } from "@warp-mall/weaviate";

export const eventsRoutes = new Hono();

eventsRoutes.post("/events/product-managed", async (c) => {
    const body = await c.req.json();
    const { span } = c.get("trace");

    // Log incoming webhook
    console.log("Received product event:", body.event_name, body.data?.id);

    if (!body.data) {
        return c.json({ error: "No data payload" }, 400);
    }

    const product = body.data;

    // Transform Vendure Product to Weaviate ProductVector
    // Vendure GraphQL response structure:
    // - id, name, slug, description
    // - variants[].id, variants[].sku, variants[].price
    // - facetValues[].name for categories

    const productVector: ProductVector = {
        productId: product.id,
        name: product.name || product.title || "Untitled Product",
        description: product.description || "",
        // Handle category from Vendure facetValues or collections
        category: product.facetValues?.[0]?.name || product.collections?.[0]?.name || "Uncategorized",
        price: product.variants?.[0]?.price || product.variants?.[0]?.priceWithTax || 0,
        attributes: [] // TODO: Extract from customFields if needed
    };

    const upsertSpan = span("weaviate.upsert", { productId: product.id });

    try {
        await upsertProduct(productVector);
        upsertSpan.end();
        return c.json({ success: true, id: product.id });
    } catch (err) {
        upsertSpan.error(err instanceof Error ? err : new Error(String(err)));
        console.error("Upsert failed:", err);
        return c.json({ error: "Upsert failed" }, 500);
    }
});
