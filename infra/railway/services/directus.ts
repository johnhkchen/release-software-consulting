/**
 * Railway Directus Service
 *
 * Creates and configures the Directus operational backend service.
 *
 * @see docs/active/specs/CEP-023-release-pipeline.md
 */

import * as pulumi from '@pulumi/pulumi';
import * as command from '@pulumi/command';

export interface DirectusServiceArgs {
  /** Railway project ID */
  projectId: pulumi.Output<string>;

  /** Client slug */
  slug: string;

  /** Stack name (dev/prod) */
  stack: string;

  /** PostgreSQL connection URL */
  postgresUrl: pulumi.Output<string>;

  /** Redis connection URL */
  redisUrl: pulumi.Output<string>;

  /** Directus admin email */
  adminEmail?: pulumi.Output<string>;

  /** Directus admin password (secret) */
  adminPassword?: pulumi.Output<string>;

  /** Directus secret key (secret) */
  secretKey?: pulumi.Output<string>;
}

export interface DirectusServiceOutputs {
  /** Directus service URL */
  url: pulumi.Output<string>;

  /** Directus service ID */
  serviceId: pulumi.Output<string>;
}

/**
 * Create Directus service on Railway.
 */
export function createDirectusService(args: DirectusServiceArgs): DirectusServiceOutputs {
  const {
    projectId,
    slug,
    stack,
    postgresUrl,
    redisUrl,
    adminEmail,
    adminPassword,
    secretKey,
  } = args;

  const serviceName = `${slug}-directus`;

  // Create the Directus service (using official Docker image)
  const service = new command.local.Command('directus-service', {
    create: pulumi.interpolate`railway service create --name ${serviceName} --image directus/directus:11 --project ${projectId}`,
    delete: pulumi.interpolate`railway service delete ${serviceName} --project ${projectId} --yes || true`,
    environment: {
      RAILWAY_TOKEN: process.env.RAILWAY_TOKEN ?? '',
    },
  });

  // Get service ID
  const getServiceId = new command.local.Command(
    'directus-service-id',
    {
      create: pulumi.interpolate`railway service list --project ${projectId} --json | jq -r '.[] | select(.name == "${serviceName}") | .id'`,
      environment: {
        RAILWAY_TOKEN: process.env.RAILWAY_TOKEN ?? '',
      },
    },
    { dependsOn: [service] }
  );

  // Set environment variables for Directus
  const envVars = pulumi
    .all([postgresUrl, redisUrl, adminEmail, adminPassword, secretKey])
    .apply(([pg, redis, email, pass, secret]) => {
      const vars: Record<string, string> = {
        // Database
        DB_CLIENT: 'pg',
        DB_CONNECTION_STRING: pg,

        // Cache
        CACHE_ENABLED: 'true',
        CACHE_STORE: 'redis',
        CACHE_REDIS: redis,

        // Server
        PORT: '8055',
        PUBLIC_URL: `https://${serviceName}.up.railway.app`,

        // Security
        KEY: secret || 'change-me-in-production',
        SECRET: secret || 'change-me-in-production',
      };

      if (email) vars.ADMIN_EMAIL = email;
      if (pass) vars.ADMIN_PASSWORD = pass;

      return Object.entries(vars)
        .map(([k, v]) => `${k}=${v}`)
        .join(' ');
    });

  const setVars = new command.local.Command(
    'directus-env-vars',
    {
      create: pulumi.interpolate`railway variables set ${envVars} --service ${serviceName} --project ${projectId}`,
      environment: {
        RAILWAY_TOKEN: process.env.RAILWAY_TOKEN ?? '',
      },
    },
    { dependsOn: [getServiceId] }
  );

  // Get service URL
  const getUrl = new command.local.Command(
    'directus-url',
    {
      create: pulumi.interpolate`railway domain list --service ${serviceName} --project ${projectId} --json | jq -r '.[0].domain' || echo "${serviceName}.up.railway.app"`,
      environment: {
        RAILWAY_TOKEN: process.env.RAILWAY_TOKEN ?? '',
      },
    },
    { dependsOn: [setVars] }
  );

  return {
    url: getUrl.stdout.apply((s) => `https://${s.trim()}`),
    serviceId: getServiceId.stdout.apply((s) => s.trim()),
  };
}
