/**
 * Railway Database Services
 *
 * Creates PostgreSQL and Redis databases via Railway CLI.
 *
 * @see docs/active/specs/CEP-023-release-pipeline.md
 */

import * as pulumi from '@pulumi/pulumi';
import * as command from '@pulumi/command';

export interface DatabaseServicesArgs {
  /** Railway project ID */
  projectId: pulumi.Output<string>;

  /** Client slug */
  slug: string;

  /** Stack name (dev/prod) */
  stack: string;
}

export interface DatabaseServicesOutputs {
  /** PostgreSQL connection URL */
  postgresUrl: pulumi.Output<string>;

  /** Redis connection URL */
  redisUrl: pulumi.Output<string>;
}

/**
 * Create PostgreSQL and Redis databases for Railway project.
 */
export function createDatabases(args: DatabaseServicesArgs): DatabaseServicesOutputs {
  const { projectId, slug, stack } = args;

  // PostgreSQL via Railway plugin
  const postgres = new command.local.Command(
    'postgres',
    {
      create: pulumi.interpolate`railway add --plugin postgresql --project ${projectId}`,
      delete: pulumi.interpolate`railway plugin delete postgresql --project ${projectId} --yes || true`,
      environment: {
        RAILWAY_TOKEN: process.env.RAILWAY_TOKEN ?? '',
      },
    },
    { dependsOn: [] }
  );

  // Redis via Railway plugin
  const redis = new command.local.Command(
    'redis',
    {
      create: pulumi.interpolate`railway add --plugin redis --project ${projectId}`,
      delete: pulumi.interpolate`railway plugin delete redis --project ${projectId} --yes || true`,
      environment: {
        RAILWAY_TOKEN: process.env.RAILWAY_TOKEN ?? '',
      },
    },
    { dependsOn: [postgres] }
  );

  // Get database URLs from Railway variables
  // Railway automatically sets these as project-level variables
  const getPostgresUrl = new command.local.Command(
    'get-postgres-url',
    {
      create: pulumi.interpolate`railway variables get DATABASE_URL --project ${projectId} || echo "postgresql://placeholder"`,
      environment: {
        RAILWAY_TOKEN: process.env.RAILWAY_TOKEN ?? '',
      },
    },
    { dependsOn: [postgres] }
  );

  const getRedisUrl = new command.local.Command(
    'get-redis-url',
    {
      create: pulumi.interpolate`railway variables get REDIS_URL --project ${projectId} || echo "redis://placeholder"`,
      environment: {
        RAILWAY_TOKEN: process.env.RAILWAY_TOKEN ?? '',
      },
    },
    { dependsOn: [redis] }
  );

  return {
    postgresUrl: getPostgresUrl.stdout.apply((s) => s.trim()),
    redisUrl: getRedisUrl.stdout.apply((s) => s.trim()),
  };
}
