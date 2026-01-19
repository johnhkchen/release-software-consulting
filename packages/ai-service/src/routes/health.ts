import { Hono } from "hono";

export const healthRoutes = new Hono();

healthRoutes.get("/health", (c) => {
  return c.json({
    status: "ok",
    service: "ai-service",
    timestamp: new Date().toISOString(),
  });
});
