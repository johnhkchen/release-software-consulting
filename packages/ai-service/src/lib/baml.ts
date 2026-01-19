import { b } from "@warp-mall/baml";
import type { BamlStream } from "@boundaryml/baml";
import type {
  ProductContext,
  Message,
  ProductQAResponse,
  SearchIntent,
  StoreContext,
  ProductImageContext,
  ImageGenerationPrompt,
  ImageStyle,
} from "@warp-mall/baml";
import { defaultStoreContext } from "../config/store-context.js";

// Partial type for streaming responses
interface PartialProductQAResponse {
  answer?: string | null;
  sources?: Array<{ productId?: string | null; productName?: string | null; relevance?: string | null }> | null;
  followUp?: string | null;
  confidence?: string | null;
}

export async function parseSearchIntent(
  userQuery: string,
  storeContext: StoreContext = defaultStoreContext
): Promise<SearchIntent> {
  return await b.ProductSearch(userQuery, storeContext);
}

export async function answerProductQuestion(
  question: string,
  products: ProductContext[],
  conversation: Message[] = [],
  storeContext: StoreContext = defaultStoreContext
): Promise<ProductQAResponse> {
  return await b.ProductQA(question, products, conversation, storeContext);
}

export function streamProductQA(
  question: string,
  products: ProductContext[],
  conversation: Message[] = [],
  storeContext: StoreContext = defaultStoreContext
): BamlStream<PartialProductQAResponse, ProductQAResponse> {
  return b.stream.ProductQA(question, products, conversation, storeContext);
}

export async function generateImagePrompt(
  context: ProductImageContext
): Promise<ImageGenerationPrompt> {
  return await b.GenerateProductImagePrompt(context);
}

export function streamImagePrompt(
  context: ProductImageContext
): BamlStream<Partial<ImageGenerationPrompt>, ImageGenerationPrompt> {
  return b.stream.GenerateProductImagePrompt(context);
}

export { defaultStoreContext };
export type { ProductContext, Message, ProductQAResponse, SearchIntent, StoreContext, ProductImageContext, ImageGenerationPrompt, ImageStyle };
