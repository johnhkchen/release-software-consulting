/**
 * Cloudflare Pulumi Stack
 *
 * Provisions Cloudflare infrastructure for Warp Mall ejected stores:
 * - Cloudflare Pages project for storefront hosting
 * - Custom domain configuration
 * - SSL/TLS certificates (automatic)
 *
 * @see docs/active/specs/CEP-023-release-pipeline.md
 * @see docs/active/tickets/S26-004-github-actions-deploy.md
 */

import * as pulumi from '@pulumi/pulumi';
import * as cloudflare from '@pulumi/cloudflare';

// ─── Configuration ────────────────────────────────────────────────────────────

const config = new pulumi.Config();
const slug = config.require('slug');
const domain = config.require('domain');
const stack = pulumi.getStack();

// Required secrets
const accountId = config.requireSecret('cloudflareAccountId');

// GitHub repository configuration
const githubOwner = config.require('githubOwner');
const githubRepo = config.require('githubRepo');

// Optional: Zone ID (if managing DNS through Cloudflare)
const zoneId = config.get('cloudflareZoneId');

// ─── Cloudflare Pages Project ─────────────────────────────────────────────────

const pagesProjectName = `${slug}-storefront`;

const pages = new cloudflare.PagesProject('storefront', {
  accountId: accountId,
  name: pagesProjectName,
  productionBranch: 'main',

  // Build configuration for Astro storefront
  buildConfig: {
    buildCommand: 'pnpm build --filter=storefront',
    destinationDir: 'apps/storefront/dist',
    rootDir: '.',
    webAnalyticsTag: undefined,
    webAnalyticsToken: undefined,
  },

  // GitHub integration
  source: {
    type: 'github',
    config: {
      owner: githubOwner,
      repoName: githubRepo,
      productionBranch: 'main',
      deploymentsEnabled: true,
      productionDeploymentEnabled: true,
      previewDeploymentSetting: 'all',
      previewBranchIncludes: ['*'],
      previewBranchExcludes: [],
    },
  },

  // Deployment configuration
  deploymentConfigs: {
    production: {
      environmentVariables: {
        NODE_ENV: 'production',
        PUBLIC_SITE_URL: `https://${domain}`,
      },
      compatibilityDate: '2024-01-01',
      compatibilityFlags: [],
    },
    preview: {
      environmentVariables: {
        NODE_ENV: 'development',
      },
      compatibilityDate: '2024-01-01',
      compatibilityFlags: [],
    },
  },
});

// ─── Custom Domain ────────────────────────────────────────────────────────────

// Only create custom domain if not using default .pages.dev subdomain
const isCustomDomain = !domain.endsWith('.pages.dev');

const customDomain = isCustomDomain
  ? new cloudflare.PagesDomain(
      'custom-domain',
      {
        accountId: accountId,
        projectName: pages.name,
        domain: domain,
      },
      { dependsOn: [pages] }
    )
  : undefined;

// ─── DNS Records (if Zone ID provided) ────────────────────────────────────────

// Create CNAME record pointing to Pages project
const dnsRecord =
  isCustomDomain && zoneId
    ? new cloudflare.Record(
        'storefront-dns',
        {
          zoneId: zoneId,
          name: domain.split('.')[0], // subdomain part
          type: 'CNAME',
          content: `${pagesProjectName}.pages.dev`,
          proxied: true,
          ttl: 1, // Auto TTL when proxied
        },
        { dependsOn: [pages] }
      )
    : undefined;

// ─── Outputs ──────────────────────────────────────────────────────────────────

export const pagesProject = pages.name;
export const pagesSubdomain = pulumi.interpolate`${pagesProjectName}.pages.dev`;

export const storefrontUrl = isCustomDomain
  ? pulumi.interpolate`https://${domain}`
  : pulumi.interpolate`https://${pagesProjectName}.pages.dev`;

export const previewUrl = pulumi.interpolate`https://${pagesProjectName}.pages.dev`;

export const customDomainStatus = customDomain
  ? customDomain.status
  : pulumi.output('not-configured');

// Summary output for easy reference
export const summary = pulumi.interpolate`
Cloudflare Stack: ${stack}
Pages Project: ${pagesProjectName}

URLs:
  Production: ${storefrontUrl}
  Preview:    ${previewUrl}

GitHub Integration:
  Repository: ${githubOwner}/${githubRepo}
  Branch:     main

Custom Domain: ${isCustomDomain ? domain : 'Using pages.dev subdomain'}
`;
