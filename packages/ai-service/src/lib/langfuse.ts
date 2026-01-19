import { Langfuse } from "langfuse";

let langfuseClient: Langfuse | null = null;

export function getLangfuse(): Langfuse | null {
  if (langfuseClient) {
    return langfuseClient;
  }

  const publicKey = process.env.LANGFUSE_PUBLIC_KEY;
  const secretKey = process.env.LANGFUSE_SECRET_KEY;

  if (!publicKey || !secretKey) {
    if (process.env.NODE_ENV !== "test") {
      console.log("Langfuse keys not configured - tracing disabled");
    }
    return null;
  }

  langfuseClient = new Langfuse({
    publicKey,
    secretKey,
    baseUrl: process.env.LANGFUSE_BASE_URL ?? "https://cloud.langfuse.com",
    flushAt: 1, // Flush after each event for real-time visibility
  });

  return langfuseClient;
}

export async function shutdownLangfuse(): Promise<void> {
  if (langfuseClient) {
    await langfuseClient.shutdownAsync();
    langfuseClient = null;
  }
}

export type { Langfuse };
