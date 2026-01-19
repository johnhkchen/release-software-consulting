/**
 * Secret Management Utilities for Warp Mall Infrastructure
 *
 * Provides helpers for accessing secrets from Pulumi config.
 * Secrets are encrypted at rest in Pulumi stack configs.
 *
 * @see docs/active/specs/CEP-023-release-pipeline.md
 */

import * as pulumi from '@pulumi/pulumi';

/**
 * Secret configuration keys used across infrastructure stacks.
 */
export const SECRET_KEYS = {
  // Cloudflare
  CLOUDFLARE_ACCOUNT_ID: 'cloudflareAccountId',
  CLOUDFLARE_API_TOKEN: 'cloudflareApiToken',

  // Railway
  RAILWAY_TOKEN: 'railwayToken',

  // Vendure
  VENDURE_ADMIN_API_KEY: 'vendureAdminApiKey',
  VENDURE_SUPERADMIN_PASSWORD: 'vendureSuperadminPassword',

  // Directus
  DIRECTUS_ADMIN_EMAIL: 'directusAdminEmail',
  DIRECTUS_ADMIN_PASSWORD: 'directusAdminPassword',
  DIRECTUS_SECRET_KEY: 'directusSecretKey',

  // Stripe
  STRIPE_SECRET_KEY: 'stripeSecretKey',
  STRIPE_WEBHOOK_SECRET: 'stripeWebhookSecret',

  // External Services
  TURSO_DATABASE_URL: 'tursoDatabaseUrl',
  TURSO_AUTH_TOKEN: 'tursoAuthToken',
  WEAVIATE_URL: 'weaviateUrl',
  WEAVIATE_API_KEY: 'weaviateApiKey',
  LANGFUSE_PUBLIC_KEY: 'langfusePublicKey',
  LANGFUSE_SECRET_KEY: 'langfuseSecretKey',
} as const;

export type SecretKey = (typeof SECRET_KEYS)[keyof typeof SECRET_KEYS];

/**
 * Get a required secret from Pulumi config.
 * Throws if the secret is not set.
 */
export function getRequiredSecret(config: pulumi.Config, key: SecretKey): pulumi.Output<string> {
  return config.requireSecret(key);
}

/**
 * Get an optional secret from Pulumi config.
 * Returns undefined if not set.
 */
export function getOptionalSecret(
  config: pulumi.Config,
  key: SecretKey
): pulumi.Output<string> | undefined {
  return config.getSecret(key);
}

/**
 * Build environment variables object for a service.
 * Automatically handles Pulumi Output types for secrets.
 */
export function buildEnvVars(
  vars: Record<string, string | pulumi.Output<string> | undefined>
): pulumi.Output<Record<string, string>> {
  const entries = Object.entries(vars).filter(([, v]) => v !== undefined);

  // If no async outputs, return plain object
  const hasOutputs = entries.some(([, v]) => pulumi.Output.isInstance(v));

  if (!hasOutputs) {
    const plainVars: Record<string, string> = {};
    for (const [k, v] of entries) {
      if (typeof v === 'string') {
        plainVars[k] = v;
      }
    }
    return pulumi.output(plainVars);
  }

  // Combine all outputs
  return pulumi.all(entries.map(([k, v]) => pulumi.output(v).apply((val) => [k, val]))).apply(
    (resolved) => {
      const result: Record<string, string> = {};
      for (const [k, v] of resolved) {
        if (v !== undefined) {
          result[k as string] = v as string;
        }
      }
      return result;
    }
  );
}

/**
 * Mask a secret for logging (shows first/last 4 chars).
 */
export function maskSecret(secret: string): string {
  if (secret.length <= 8) {
    return '***';
  }
  return `${secret.slice(0, 4)}...${secret.slice(-4)}`;
}
