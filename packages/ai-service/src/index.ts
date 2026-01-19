import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { healthRoutes } from "./routes/health.js";
import { searchRoutes } from "./routes/search.js";
import { qaRoutes } from "./routes/qa.js";
import { chatRoutes } from "./routes/chat.js";
import { eventsRoutes } from "./routes/events.js";
import { imageRoutes } from "./routes/image.js";
import { authMiddleware } from "./middleware/auth.js";
import { tracingMiddleware } from "./middleware/tracing.js";

// ─── Secret Validation ────────────────────────────────────────────────────────

interface SecretCheck {
  name: string;
  required: boolean;
  feature: string;
}

const AI_SERVICE_SECRETS: SecretCheck[] = [
  { name: "GOOGLE_API_KEY", required: true, feature: "AI functions" },
  { name: "WEAVIATE_HOST", required: true, feature: "AI search" },
  { name: "WEAVIATE_API_KEY", required: true, feature: "AI search" },
  { name: "LANGFUSE_PUBLIC_KEY", required: false, feature: "AI tracing" },
  { name: "LANGFUSE_SECRET_KEY", required: false, feature: "AI tracing" },
  { name: "FIREFLY_CLIENT_ID", required: false, feature: "Production image generation" },
  { name: "FIREFLY_ACCESS_TOKEN", required: false, feature: "Production image generation" },
];

function validateStartupSecrets(): void {
  const missingRequired: SecretCheck[] = [];
  const missingOptional: SecretCheck[] = [];

  for (const secret of AI_SERVICE_SECRETS) {
    const value = process.env[secret.name];
    if (!value || value.trim() === "") {
      if (secret.required) {
        missingRequired.push(secret);
      } else {
        missingOptional.push(secret);
      }
    }
  }

  if (missingRequired.length > 0) {
    console.error("\n⚠️  Missing Required Configuration");
    console.error("────────────────────────────────\n");
    for (const secret of missingRequired) {
      console.error(`  ✗ ${secret.name.padEnd(25)} ${secret.feature}`);
    }
    console.error("\nTo fix:");
    console.error("  1. Run: just setup --secrets");
    console.error("  2. Or:  doppler secrets set <NAME> <value>\n");
    console.error("Cannot start AI Service without required secrets.");
    process.exit(1);
  }

  if (missingOptional.length > 0) {
    console.warn("\n⚠️  Optional features disabled (missing secrets):");
    for (const secret of missingOptional) {
      console.warn(`  ○ ${secret.name.padEnd(25)} ${secret.feature}`);
    }
    console.warn("");
  }
}

// Validate secrets at startup
validateStartupSecrets();

// ─── App Setup ────────────────────────────────────────────────────────────────

const app = new Hono();

// Global middleware
app.use("*", logger());
app.use("*", cors());
app.use("*", tracingMiddleware());

// Public routes (no auth required)
app.route("/", healthRoutes);

// Protected routes (auth middleware)
app.use("/search/*", authMiddleware());
app.use("/qa/*", authMiddleware());
app.use("/chat/*", authMiddleware());
app.use("/image/*", authMiddleware());

app.route("/", searchRoutes);
app.route("/", qaRoutes);
app.route("/", chatRoutes);
app.route("/", eventsRoutes);
app.route("/", imageRoutes);

const port = parseInt(process.env.PORT ?? "3001", 10);

serve(
  {
    fetch: app.fetch,
    port,
  },
  (info) => {
    console.log(`AI Service running on http://localhost:${info.port}`);
  }
);

export { app };
