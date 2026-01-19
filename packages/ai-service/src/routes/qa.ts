import { Hono } from "hono";
import { answerProductQuestion, type Message } from "../lib/baml.js";
import { searchProducts } from "../lib/weaviate.js";

export const qaRoutes = new Hono();

interface QARequest {
  question: string;
  productIds?: string[];
  conversation?: Message[];
}

qaRoutes.post("/qa", async (c) => {
  const body = await c.req.json<QARequest>();
  const { span, generation } = c.get("trace");

  if (!body.question || typeof body.question !== "string") {
    return c.json({ error: "Question is required" }, 400);
  }

  try {
    // Retrieve relevant products via semantic search
    const retrievalSpan = span("weaviate-retrieval", { query: body.question });
    let products;
    try {
      products = await searchProducts(body.question, { limit: 5 });
      retrievalSpan.end({ productCount: products.length, productIds: products.map(p => p.id) });
    } catch (error) {
      retrievalSpan.error(error instanceof Error ? error : new Error(String(error)));
      throw error;
    }

    if (products.length === 0) {
      return c.json({
        answer:
          "I couldn't find any relevant products to answer your question. Please try rephrasing or browse our product catalog.",
        sources: [],
        confidence: "Unable",
      });
    }

    // Get answer from BAML ProductQA function
    const llmGeneration = generation("ProductQA", {
      question: body.question,
      productCount: products.length,
      conversationLength: body.conversation?.length ?? 0,
    });

    let response;
    try {
      response = await answerProductQuestion(
        body.question,
        products,
        body.conversation ?? []
      );
      llmGeneration.end({
        answer: response.answer,
        sourceCount: response.sources.length,
        confidence: response.confidence,
      });
    } catch (error) {
      llmGeneration.error(error instanceof Error ? error : new Error(String(error)));
      throw error;
    }

    return c.json({
      answer: response.answer,
      sources: response.sources,
      followUp: response.followUp,
      confidence: response.confidence,
    });
  } catch (error) {
    console.error("QA error:", error);
    return c.json(
      {
        error: "Question answering failed",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      500
    );
  }
});
