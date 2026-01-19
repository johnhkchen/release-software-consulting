/**
 * Railway n8n Service
 *
 * Creates and configures the n8n workflow automation service.
 *
 * @see docs/active/specs/CEP-023-release-pipeline.md
 */

import * as pulumi from '@pulumi/pulumi';
import * as command from '@pulumi/command';

export interface N8nServiceArgs {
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
}

export interface N8nServiceOutputs {
  /** n8n service URL */
  url: pulumi.Output<string>;

  /** n8n service ID */
  serviceId: pulumi.Output<string>;
}

/**
 * Create n8n service on Railway.
 */
export function createN8nService(args: N8nServiceArgs): N8nServiceOutputs {
  const { projectId, slug, stack, postgresUrl, redisUrl } = args;

  const serviceName = `${slug}-n8n`;

  // Create the n8n service (using official Docker image)
  const service = new command.local.Command('n8n-service', {
    create: pulumi.interpolate`railway service create --name ${serviceName} --image n8nio/n8n --project ${projectId}`,
    delete: pulumi.interpolate`railway service delete ${serviceName} --project ${projectId} --yes || true`,
    environment: {
      RAILWAY_TOKEN: process.env.RAILWAY_TOKEN ?? '',
    },
  });

  // Get service ID
  const getServiceId = new command.local.Command(
    'n8n-service-id',
    {
      create: pulumi.interpolate`railway service list --project ${projectId} --json | jq -r '.[] | select(.name == "${serviceName}") | .id'`,
      environment: {
        RAILWAY_TOKEN: process.env.RAILWAY_TOKEN ?? '',
      },
    },
    { dependsOn: [service] }
  );

  // Set environment variables for n8n
  const envVars = pulumi.all([postgresUrl, redisUrl]).apply(([pg, redis]) => {
    const vars: Record<string, string> = {
      // Database (n8n uses DB_ prefix)
      DB_TYPE: 'postgresdb',
      DB_POSTGRESDB_DATABASE: 'n8n',
      DB_POSTGRESDB_HOST: new URL(pg).hostname,
      DB_POSTGRESDB_PORT: new URL(pg).port || '5432',
      DB_POSTGRESDB_USER: new URL(pg).username,
      DB_POSTGRESDB_PASSWORD: new URL(pg).password,

      // Queue (for scaling)
      QUEUE_BULL_REDIS_HOST: new URL(redis).hostname,
      QUEUE_BULL_REDIS_PORT: new URL(redis).port || '6379',

      // Server
      N8N_PORT: '5678',
      N8N_HOST: '0.0.0.0',
      WEBHOOK_URL: `https://${serviceName}.up.railway.app`,

      // Execution
      EXECUTIONS_MODE: 'queue',
      GENERIC_TIMEZONE: 'UTC',
    };

    return Object.entries(vars)
      .map(([k, v]) => `${k}=${v}`)
      .join(' ');
  });

  const setVars = new command.local.Command(
    'n8n-env-vars',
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
    'n8n-url',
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
