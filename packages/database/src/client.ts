import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema/index.js";

export function createDbClient(options?: {
  url?: string;
  authToken?: string;
}) {
  const url = options?.url ?? process.env.TURSO_DATABASE_URL;
  const authToken = options?.authToken ?? process.env.TURSO_AUTH_TOKEN;

  if (!url) {
    throw new Error("TURSO_DATABASE_URL is required");
  }

  const client = createClient({
    url,
    authToken,
  });

  return drizzle(client, { schema });
}

export type Database = ReturnType<typeof createDbClient>;
