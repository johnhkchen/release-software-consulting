/**
 * Railway Vendure Service
 *
 * Creates and configures the Vendure e-commerce backend service.
 *
 * @see docs/active/specs/CEP-023-release-pipeline.md
 */

import * as pulumi from '@pulumi/pulumi';
import * as command from '@pulumi/command';

export interface VendureServiceArgs {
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

  /** Vendure admin API key (secret) */
  adminApiKey?: pulumi.Output<string>;

  /** Vendure superadmin password (secret) */
  superadminPassword?: pulumi.Output<string>;
}

export interface VendureServiceOutputs {
  /** Vendure service URL */
  url: pulumi.Output<string>;

  /** Vendure service ID */
  serviceId: pulumi.Output<string>;
}

/**
 * Create Vendure service on Railway.
 */
export function createVendureService(args: VendureServiceArgs): VendureServiceOutputs {
  const { projectId, slug, stack, postgresUrl, redisUrl, adminApiKey, superadminPassword } = args;

  const serviceName = `${slug}-vendure`;

  // Create the Vendure service
  const service = new command.local.Command('vendure-service', {
    create: pulumi.interpolate`railway service create --name ${serviceName} --project ${projectId}`,
    delete: pulumi.interpolate`railway service delete ${serviceName} --project ${projectId} --yes || true`,
    environment: {
      RAILWAY_TOKEN: process.env.RAILWAY_TOKEN ?? '',
    },
  });

  // Get service ID
  const getServiceId = new command.local.Command(
    'vendure-service-id',
    {
      create: pulumi.interpolate`railway service list --project ${projectId} --json | jq -r '.[] | select(.name == "${serviceName}") | .id'`,
      environment: {
        RAILWAY_TOKEN: process.env.RAILWAY_TOKEN ?? '',
      },
    },
    { dependsOn: [service] }
  );

  // Set environment variables for Vendure
  const envVars = pulumi
    .all([postgresUrl, redisUrl, adminApiKey, superadminPassword])
    .apply(([pg, redis, apiKey, adminPass]) => {
      const vars: Record<string, string> = {
        DATABASE_URL: pg,
        REDIS_URL: redis,
        NODE_ENV: stack === 'prod' ? 'production' : 'development',
        PORT: '3000',
        VENDURE_HOST: '0.0.0.0',
      };

      if (apiKey) vars.VENDURE_ADMIN_API_KEY = apiKey;
      if (adminPass) vars.SUPERADMIN_PASSWORD = adminPass;

      return Object.entries(vars)
        .map(([k, v]) => `${k}=${v}`)
        .join(' ');
    });

  const setVars = new command.local.Command(
    'vendure-env-vars',
    {
      create: pulumi.interpolate`railway variables set ${envVars} --service ${serviceName} --project ${projectId}`,
      environment: {
        RAILWAY_TOKEN: process.env.RAILWAY_TOKEN ?? '',
      },
    },
    { dependsOn: [getServiceId] }
  );

  // Configure build settings (source from apps/vendure)
  const configureBuild = new command.local.Command(
    'vendure-build-config',
    {
      create: pulumi.interpolate`railway service update ${serviceName} --project ${projectId} --root-directory apps/vendure --build-command "pnpm build" --start-command "pnpm start"`,
      environment: {
        RAILWAY_TOKEN: process.env.RAILWAY_TOKEN ?? '',
      },
    },
    { dependsOn: [setVars] }
  );

  // Get service URL
  const getUrl = new command.local.Command(
    'vendure-url',
    {
      create: pulumi.interpolate`railway domain list --service ${serviceName} --project ${projectId} --json | jq -r '.[0].domain' || echo "${serviceName}.up.railway.app"`,
      environment: {
        RAILWAY_TOKEN: process.env.RAILWAY_TOKEN ?? '',
      },
    },
    { dependsOn: [configureBuild] }
  );

  return {
    url: getUrl.stdout.apply((s) => `https://${s.trim()}`),
    serviceId: getServiceId.stdout.apply((s) => s.trim()),
  };
}
