import { Hono } from "hono";
import { streamSSE } from "hono/streaming";
import { streamProductQA, type Message, type ProductContext } from "../lib/baml.js";
import { searchProducts } from "../lib/weaviate.js";

export const chatRoutes = new Hono();

interface ChatRequest {
  message: string;
  conversation?: Message[];
  sessionId?: string;
}

chatRoutes.post("/chat", async (c) => {
  const body = await c.req.json<ChatRequest>();
  const { span, generation } = c.get("trace");

  if (!body.message || typeof body.message !== "string") {
    return c.json({ error: "Message is required" }, 400);
  }

  // Retrieve relevant products
  const retrievalSpan = span("weaviate-retrieval", { query: body.message });
  let products: ProductContext[];
  try {
    products = await searchProducts(body.message, { limit: 5 });
    retrievalSpan.end({ productCount: products.length, productIds: products.map(p => p.id) });
  } catch (error) {
    console.error("Product search error:", error);
    retrievalSpan.error(error instanceof Error ? error : new Error(String(error)));
    products = [];
  }

  // Stream the response via SSE
  return streamSSE(c, async (stream) => {
    const llmGeneration = generation("ProductQA-stream", {
      message: body.message,
      productCount: products.length,
      conversationLength: body.conversation?.length ?? 0,
    });

    try {
      const conversation = body.conversation ?? [];
      const bamlStream = streamProductQA(body.message, products, conversation);

      // Send initial event with product context
      await stream.writeSSE({
        event: "context",
        data: JSON.stringify({
          products: products.map((p) => ({
            id: p.id,
            name: p.name,
          })),
        }),
      });

      // Stream partial responses
      for await (const partial of bamlStream) {
        if (partial.answer) {
          await stream.writeSSE({
            event: "delta",
            data: JSON.stringify({
              answer: partial.answer,
              sources: partial.sources ?? [],
            }),
          });
        }
      }

      // Get final response
      const final = await bamlStream.getFinalResponse();

      llmGeneration.end({
        answer: final.answer,
        sourceCount: final.sources.length,
        confidence: final.confidence,
      });

      await stream.writeSSE({
        event: "done",
        data: JSON.stringify({
          answer: final.answer,
          sources: final.sources,
          followUp: final.followUp,
          confidence: final.confidence,
        }),
      });
    } catch (error) {
      console.error("Chat stream error:", error);
      llmGeneration.error(error instanceof Error ? error : new Error(String(error)));
      await stream.writeSSE({
        event: "error",
        data: JSON.stringify({
          error: "Chat failed",
          message: error instanceof Error ? error.message : "Unknown error",
        }),
      });
    }
  });
});
