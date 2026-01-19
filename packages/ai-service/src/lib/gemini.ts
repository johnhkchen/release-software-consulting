import { GoogleGenerativeAI } from "@google/generative-ai";

let genAI: GoogleGenerativeAI | null = null;

export function getGeminiClient(apiKey?: string): GoogleGenerativeAI {
  const key = apiKey ?? process.env.GEMINI_API_KEY;
  if (!key) {
    throw new Error("Gemini API key not provided");
  }

  if (!genAI || apiKey) {
    genAI = new GoogleGenerativeAI(key);
  }

  return genAI;
}

export async function generateText(
  prompt: string,
  options: { apiKey?: string; model?: string } = {}
): Promise<string> {
  const client = getGeminiClient(options.apiKey);
  const model = client.getGenerativeModel({
    model: options.model ?? "gemini-2.5-flash",
  });

  const result = await model.generateContent(prompt);
  return result.response.text();
}

export async function* streamText(
  prompt: string,
  options: { apiKey?: string; model?: string } = {}
): AsyncGenerator<string> {
  const client = getGeminiClient(options.apiKey);
  const model = client.getGenerativeModel({
    model: options.model ?? "gemini-2.5-flash",
  });

  const result = await model.generateContentStream(prompt);

  for await (const chunk of result.stream) {
    const text = chunk.text();
    if (text) {
      yield text;
    }
  }
}
