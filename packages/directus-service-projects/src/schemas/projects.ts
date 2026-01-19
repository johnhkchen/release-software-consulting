/**
 * Projects collection schema for project management.
 *
 * Projects represent client engagements - software licenses, consulting projects,
 * or any service that requires tracking. For CEP-021 (dogfooding), this is used
 * to track "Warp Mall Enterprise Instance" purchases.
 */

import type { SchemaHint } from './types';

export const projectsSchema: SchemaHint = {
  collection: 'projects',
  display_name: 'Projects',
  icon: 'folder_special',
  fields: {
    name: {
      type: 'string',
      required: true,
      note: "Project name (e.g., 'Acme Corp Instance')",
    },
    description: {
      type: 'text',
      note: 'Project description and scope',
    },
    deployment_type: {
      type: 'string',
      interface: 'select-dropdown',
      options: ['cloud', 'on-prem', 'hybrid'],
      note: 'Deployment configuration',
    },
    sla_tier: {
      type: 'string',
      interface: 'select-dropdown',
      options: ['standard', 'gold', 'platinum'],
      default: 'standard',
      note: 'Service level agreement tier',
    },
  },
  runtime_fields: {
    license_key: {
      type: 'uuid',
      note: 'Generated license key (UUID)',
    },
    status: {
      type: 'string',
      interface: 'select-dropdown',
      options: ['provisioning', 'active', 'suspended', 'cancelled', 'completed'],
      default: 'provisioning',
      note: 'Project lifecycle status',
    },
    vendure_order_id: {
      type: 'string',
      note: 'Link to originating Vendure order',
      hidden: true,
    },
    provisioned_at: {
      type: 'datetime',
      note: 'When project was activated',
    },
    start_date: {
      type: 'date',
      note: 'Project start date',
    },
    end_date: {
      type: 'date',
      note: 'Project end date (if applicable)',
    },
    budget: {
      type: 'float',
      note: 'Total project budget',
    },
    notes: {
      type: 'text',
      note: 'Internal notes',
    },
    created_at: {
      type: 'datetime',
      note: 'When project was created',
    },
    updated_at: {
      type: 'datetime',
      note: 'Last update timestamp',
    },
  },
  relations: {
    client: {
      collection: 'clients',
      type: 'M2O',
    },
  },
};

/** Project status options */
export type ProjectStatus =
  | 'provisioning'
  | 'active'
  | 'suspended'
  | 'cancelled'
  | 'completed';

/** Deployment type options */
export type DeploymentType = 'cloud' | 'on-prem' | 'hybrid';

/** SLA tier options */
export type SlaTier = 'standard' | 'gold' | 'platinum';

/** Project document type (Keystatic content - templates) */
export interface ProjectContent {
  name: string;
  description?: string;
  deployment_type?: DeploymentType;
  sla_tier?: SlaTier;
}

/** Project runtime fields (Directus only) */
export interface ProjectRuntime {
  license_key?: string;
  status: ProjectStatus;
  vendure_order_id?: string;
  provisioned_at?: string;
  start_date?: string;
  end_date?: string;
  budget?: number;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

/** Full project record in Directus */
export interface Project extends ProjectContent, Partial<ProjectRuntime> {
  id: number;
  keystatic_id?: string;
  tenant_id: string;
  client?: number | null;
}
