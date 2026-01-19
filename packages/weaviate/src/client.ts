import weaviate, { WeaviateClient } from "weaviate-client";

export interface WeaviateClientOptions {
  scheme?: "http" | "https";
  host?: string;
  apiKey?: string;
  headers?: Record<string, string>;
}

let clientInstance: WeaviateClient | null = null;

export async function createWeaviateClient(
  options?: WeaviateClientOptions
): Promise<WeaviateClient> {
  const scheme = options?.scheme ?? (process.env.WEAVIATE_SCHEME as "http" | "https") ?? "http";
  const host = options?.host ?? process.env.WEAVIATE_HOST ?? "localhost:8080";
  const apiKey = options?.apiKey ?? process.env.WEAVIATE_API_KEY;

  const headers: Record<string, string> = {
    ...options?.headers,
  };

  // Add Gemini API key for embeddings if available
  const geminiApiKey = process.env.GEMINI_API_KEY;
  if (geminiApiKey) {
    headers["X-Google-Api-Key"] = geminiApiKey;
  }

  const client = await weaviate.connectToCustom({
    httpHost: host,
    httpPort: scheme === "https" ? 443 : 8080,
    httpSecure: scheme === "https",
    grpcHost: host.split(":")[0],
    grpcPort: 50051,
    grpcSecure: scheme === "https",
    authCredentials: apiKey ? new weaviate.ApiKey(apiKey) : undefined,
    headers,
  });

  clientInstance = client;
  return client;
}

export function getWeaviateClient(): WeaviateClient {
  if (!clientInstance) {
    throw new Error(
      "Weaviate client not initialized. Call createWeaviateClient() first."
    );
  }
  return clientInstance;
}

export async function closeWeaviateClient(): Promise<void> {
  if (clientInstance) {
    clientInstance.close();
    clientInstance = null;
  }
}

export type { WeaviateClient };
