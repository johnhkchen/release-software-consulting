/**
 * Project Management Schema Definitions
 *
 * @module @warp-mall/directus-service-projects/schemas
 */

// Schema types
export type { SchemaHint, FieldDefinition, FieldType, RelationDefinition } from './types';

// Clients
export { clientsSchema } from './clients';
export type {
  Client,
  ClientContent,
  ClientRuntime,
  ClientStatus,
  ClientIndustry,
  CompanySize,
} from './clients';

// Projects
export { projectsSchema } from './projects';
export type {
  Project,
  ProjectContent,
  ProjectRuntime,
  ProjectStatus,
  DeploymentType,
  SlaTier,
} from './projects';

// Milestones
export { milestonesSchema, MILESTONE_TEMPLATES } from './milestones';
export type {
  Milestone,
  MilestoneContent,
  MilestoneRuntime,
  MilestoneStatus,
} from './milestones';

// Invoices
export { invoicesSchema, generateInvoiceNumber } from './invoices';
export type {
  Invoice,
  InvoiceContent,
  InvoiceRuntime,
  InvoiceStatus,
  CurrencyCode,
} from './invoices';

/** All project management schemas */
export const projectSchemas = {
  clients: async () => (await import('./clients')).clientsSchema,
  projects: async () => (await import('./projects')).projectsSchema,
  milestones: async () => (await import('./milestones')).milestonesSchema,
  invoices: async () => (await import('./invoices')).invoicesSchema,
};

/** Collection names for project management */
export const PROJECT_COLLECTIONS = ['clients', 'projects', 'milestones', 'invoices'] as const;
export type ProjectCollection = (typeof PROJECT_COLLECTIONS)[number];
