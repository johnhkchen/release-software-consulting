import { createMiddleware } from "hono/factory";
import type { Context, Next } from "hono";

export interface AuthContext {
  userId?: string;
  apiKey?: string;
  geminiKey?: string;
  authenticated: boolean;
}

declare module "hono" {
  interface ContextVariableMap {
    auth: AuthContext;
  }
}

const RATE_LIMIT_UNAUTH = 10; // requests per minute
const RATE_LIMIT_AUTH = 60; // requests per minute

const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

export function authMiddleware() {
  return createMiddleware(async (c: Context, next: Next) => {
    const apiKey = c.req.header("X-API-Key");
    const geminiKey = c.req.header("X-Gemini-Key");
    const userId = c.req.header("X-User-Id");

    const authenticated = Boolean(apiKey || userId);

    // Rate limiting
    const identifier = userId ?? c.req.header("X-Forwarded-For") ?? "anonymous";
    const limit = authenticated ? RATE_LIMIT_AUTH : RATE_LIMIT_UNAUTH;

    if (!checkRateLimit(identifier, limit)) {
      return c.json(
        {
          error: "Rate limit exceeded",
          retryAfter: 60,
        },
        429
      );
    }

    c.set("auth", {
      userId,
      apiKey,
      geminiKey,
      authenticated,
    });

    await next();
  });
}

function checkRateLimit(identifier: string, limit: number): boolean {
  const now = Date.now();
  const windowMs = 60 * 1000; // 1 minute

  const record = rateLimitStore.get(identifier);

  if (!record || now > record.resetAt) {
    rateLimitStore.set(identifier, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (record.count >= limit) {
    return false;
  }

  record.count++;
  return true;
}

// Clean up old rate limit records periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of rateLimitStore.entries()) {
    if (now > value.resetAt) {
      rateLimitStore.delete(key);
    }
  }
}, 60 * 1000);
