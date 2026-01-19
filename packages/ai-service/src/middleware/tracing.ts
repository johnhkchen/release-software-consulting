import { createMiddleware } from "hono/factory";
import type { Context, Next } from "hono";
import { getLangfuse, type Langfuse } from "../lib/langfuse.js";

type LangfuseTrace = ReturnType<Langfuse["trace"]>;
type LangfuseSpan = ReturnType<LangfuseTrace["span"]>;

export interface TraceContext {
  traceId: string;
  spanId: string;
  startTime: number;
  trace: LangfuseTrace | null;
  span: (name: string, input?: unknown) => SpanHandle;
  generation: (name: string, input: unknown, model?: string) => GenerationHandle;
}

export interface SpanHandle {
  end: (output?: unknown) => void;
  error: (error: Error) => void;
}

export interface GenerationHandle {
  end: (output: unknown) => void;
  error: (error: Error) => void;
}

declare module "hono" {
  interface ContextVariableMap {
    trace: TraceContext;
  }
}

export function tracingMiddleware() {
  return createMiddleware(async (c: Context, next: Next) => {
    const langfuse = getLangfuse();
    const traceId = c.req.header("X-Trace-Id") ?? generateId();
    const spanId = generateId();
    const startTime = Date.now();

    // Create Langfuse trace if client is available
    const trace = langfuse?.trace({
      id: traceId,
      name: `${c.req.method} ${c.req.path}`,
      metadata: {
        method: c.req.method,
        path: c.req.path,
        userAgent: c.req.header("User-Agent"),
      },
      userId: c.req.header("X-User-Id"),
      sessionId: c.req.header("X-Session-Id"),
    }) ?? null;

    // Helper to create spans
    const span = (name: string, input?: unknown): SpanHandle => {
      const langfuseSpan = trace?.span({
        name,
        input,
        startTime: new Date(),
      });
      const spanStartTime = Date.now();

      return {
        end: (output?: unknown) => {
          langfuseSpan?.end({ output });
          logSpan(name, spanStartTime, "success");
        },
        error: (error: Error) => {
          langfuseSpan?.end({
            output: { error: error.message },
            level: "ERROR",
          });
          logSpan(name, spanStartTime, "error");
        },
      };
    };

    // Helper to create generation events (for LLM calls)
    const generation = (name: string, input: unknown, model?: string): GenerationHandle => {
      const langfuseGeneration = trace?.generation({
        name,
        input,
        model: model ?? "gemini-2.5-flash",
        startTime: new Date(),
      });
      const genStartTime = Date.now();

      return {
        end: (output: unknown) => {
          langfuseGeneration?.end({ output });
          logSpan(`generation:${name}`, genStartTime, "success");
        },
        error: (error: Error) => {
          langfuseGeneration?.end({
            output: { error: error.message },
            level: "ERROR",
          });
          logSpan(`generation:${name}`, genStartTime, "error");
        },
      };
    };

    c.set("trace", {
      traceId,
      spanId,
      startTime,
      trace,
      span,
      generation,
    });

    c.header("X-Trace-Id", traceId);

    await next();

    const duration = Date.now() - startTime;

    // Update trace with response status
    trace?.update({
      output: { status: c.res.status },
      metadata: {
        method: c.req.method,
        path: c.req.path,
        status: c.res.status,
        duration,
      },
    });

    // Log for local debugging
    if (process.env.NODE_ENV !== "test") {
      console.log(
        JSON.stringify({
          traceId,
          spanId,
          method: c.req.method,
          path: c.req.path,
          status: c.res.status,
          duration,
          langfuse: !!trace,
        })
      );
    }
  });
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

function logSpan(name: string, startTime: number, status: "success" | "error"): void {
  if (process.env.NODE_ENV !== "test") {
    console.log(
      JSON.stringify({
        span: name,
        duration: Date.now() - startTime,
        status,
      })
    );
  }
}
