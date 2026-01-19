/**
 * Shared Configuration Types for Warp Mall Infrastructure
 *
 * These types are shared between Railway and Cloudflare Pulumi stacks.
 *
 * @see docs/active/specs/CEP-023-release-pipeline.md
 */

/**
 * Core infrastructure configuration loaded from Pulumi config.
 */
export interface InfraConfig {
  /** Client slug (lowercase, no spaces, e.g., "devsolutions") */
  slug: string;

  /** Primary domain for the storefront (e.g., "devsolutions.example.com") */
  domain: string;

  /** Template ID from warp-mall (e.g., "software-consulting", "hair-salon") */
  template: string;

  /** Deployment environment */
  environment: 'dev' | 'prod';
}

/**
 * Outputs from the Railway Pulumi stack.
 */
export interface RailwayOutputs {
  /** Railway project ID */
  projectId: string;

  /** Vendure service URL */
  vendureUrl: string;

  /** Directus service URL */
  directusUrl: string;

  /** n8n workflow automation URL */
  n8nUrl: string;

  /** PostgreSQL connection string (internal) */
  postgresUrl: string;

  /** Redis connection string (internal) */
  redisUrl: string;
}

/**
 * Outputs from the Cloudflare Pulumi stack.
 */
export interface CloudflareOutputs {
  /** Storefront URL (custom domain) */
  storefrontUrl: string;

  /** Cloudflare Pages project name */
  pagesProjectName: string;

  /** Preview URL (*.pages.dev subdomain) */
  previewUrl: string;
}

/**
 * Combined deployment outputs from all infrastructure stacks.
 */
export interface DeploymentOutputs {
  railway: RailwayOutputs;
  cloudflare: CloudflareOutputs;
}

/**
 * Service configuration for Railway services.
 */
export interface RailwayServiceConfig {
  /** Service name (used in Railway dashboard) */
  name: string;

  /** Docker image (for image-based services) */
  image?: string;

  /** Build configuration (for source-based services) */
  build?: {
    /** Root directory relative to repo root */
    rootDir: string;
    /** Build command */
    buildCommand?: string;
    /** Start command */
    startCommand?: string;
  };

  /** Environment variables */
  envVars?: Record<string, string>;

  /** Health check path */
  healthCheckPath?: string;

  /** Number of replicas (default: 1) */
  replicas?: number;

  /** Memory limit in MB */
  memoryMb?: number;
}

/**
 * Database configuration for Railway plugins.
 */
export interface RailwayDatabaseConfig {
  /** Database plugin type */
  type: 'postgresql' | 'redis';

  /** Database name suffix */
  nameSuffix: string;

  /** Region for the database */
  region?: string;
}
