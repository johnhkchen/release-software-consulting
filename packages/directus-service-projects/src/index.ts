/**
 * @warp-mall/directus-service-projects
 *
 * Directus schema definitions and templates for project/consulting management.
 *
 * This package provides:
 * 1. TypeScript type definitions for project management collections
 * 2. Schema definitions compatible with sync-directus.ts
 * 3. JSON templates for Keystatic content
 *
 * Collections:
 * - clients: B2B customers (companies purchasing services)
 * - projects: Client engagements (licenses, consulting projects)
 * - milestones: Project progress tracking
 * - invoices: Billing and payment tracking
 *
 * @example
 * ```typescript
 * import { projectsSchema, Project } from '@warp-mall/directus-service-projects';
 *
 * // Use schema for Directus collection creation
 * console.log(projectsSchema.collection); // 'projects'
 *
 * // Use types for API responses
 * const project: Project = await api.get('/items/projects/1');
 * ```
 *
 * @module @warp-mall/directus-service-projects
 */

// Re-export all schemas and types
export * from './schemas';

// Package metadata
export const PACKAGE_NAME = '@warp-mall/directus-service-projects';
export const PACKAGE_VERSION = '0.1.0';
export const PACKAGE_DESCRIPTION = 'Directus schema definitions for project/consulting management';

/**
 * Supported business verticals for project management.
 *
 * These verticals share the same collection structure but may have
 * different field values (e.g., project types, SLA tiers).
 */
export const PROJECT_VERTICALS = [
  'software-consulting',
  'agency',
  'freelance',
  'saas',
] as const;

export type ProjectVertical = (typeof PROJECT_VERTICALS)[number];
