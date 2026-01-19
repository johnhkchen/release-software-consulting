/**
 * Railway Pulumi Stack
 *
 * Provisions Railway infrastructure for Warp Mall ejected stores:
 * - PostgreSQL database
 * - Redis cache
 * - Vendure e-commerce backend
 * - Directus operational backend
 * - n8n workflow automation
 *
 * This stack uses @pulumi/command to interact with Railway CLI since
 * Railway doesn't have an official Pulumi provider.
 *
 * @see docs/active/specs/CEP-023-release-pipeline.md
 * @see docs/active/tickets/S26-004-github-actions-deploy.md
 */

import * as pulumi from '@pulumi/pulumi';
import * as command from '@pulumi/command';

import { createDatabases } from './services/databases.js';
import { createVendureService } from './services/vendure.js';
import { createDirectusService } from './services/directus.js';
import { createN8nService } from './services/n8n.js';

// ─── Configuration ────────────────────────────────────────────────────────────

const config = new pulumi.Config();
const slug = config.require('slug');
const stack = pulumi.getStack();

// Optional secrets (can be set via `pulumi config set --secret`)
const vendureAdminApiKey = config.getSecret('vendureAdminApiKey');
const vendureSuperadminPassword = config.getSecret('vendureSuperadminPassword');
const directusAdminEmail = config.get('directusAdminEmail');
const directusAdminPassword = config.getSecret('directusAdminPassword');
const directusSecretKey = config.getSecret('directusSecretKey');

// ─── Railway Project ──────────────────────────────────────────────────────────

const projectName = `${slug}-${stack}`;

// Create Railway project
const project = new command.local.Command('create-project', {
  create: `railway init --name ${projectName}`,
  delete: `railway delete --yes || true`,
  environment: {
    RAILWAY_TOKEN: process.env.RAILWAY_TOKEN ?? '',
  },
});

// Get project ID from created project
const getProjectId = new command.local.Command(
  'get-project-id',
  {
    create: `railway whoami --json | jq -r '.projects[] | select(.name == "${projectName}") | .id'`,
    environment: {
      RAILWAY_TOKEN: process.env.RAILWAY_TOKEN ?? '',
    },
  },
  { dependsOn: [project] }
);

const projectId = getProjectId.stdout.apply((s) => s.trim());

// ─── Databases ────────────────────────────────────────────────────────────────

const databases = createDatabases({
  projectId,
  slug,
  stack,
});

// ─── Services ─────────────────────────────────────────────────────────────────

const vendure = createVendureService({
  projectId,
  slug,
  stack,
  postgresUrl: databases.postgresUrl,
  redisUrl: databases.redisUrl,
  adminApiKey: vendureAdminApiKey,
  superadminPassword: vendureSuperadminPassword,
});

const directus = createDirectusService({
  projectId,
  slug,
  stack,
  postgresUrl: databases.postgresUrl,
  redisUrl: databases.redisUrl,
  adminEmail: directusAdminEmail ? pulumi.output(directusAdminEmail) : undefined,
  adminPassword: directusAdminPassword,
  secretKey: directusSecretKey,
});

const n8n = createN8nService({
  projectId,
  slug,
  stack,
  postgresUrl: databases.postgresUrl,
  redisUrl: databases.redisUrl,
});

// ─── Outputs ──────────────────────────────────────────────────────────────────

export const railwayProjectId = projectId;
export const railwayProjectName = projectName;

export const vendureUrl = vendure.url;
export const vendureServiceId = vendure.serviceId;

export const directusUrl = directus.url;
export const directusServiceId = directus.serviceId;

export const n8nUrl = n8n.url;
export const n8nServiceId = n8n.serviceId;

export const postgresUrl = databases.postgresUrl;
export const redisUrl = databases.redisUrl;

// Summary output for easy reference
export const summary = pulumi.interpolate`
Railway Stack: ${stack}
Project: ${projectName} (${projectId})

Services:
  Vendure:  ${vendure.url}
  Directus: ${directus.url}
  n8n:      ${n8n.url}

Databases:
  PostgreSQL: (internal)
  Redis:      (internal)
`;
