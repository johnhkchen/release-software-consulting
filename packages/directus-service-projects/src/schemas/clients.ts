/**
 * Clients collection schema for project management.
 *
 * Clients are B2B customers who purchase services (e.g., software consulting,
 * platform licenses). This collection links to Vendure customer records.
 */

import type { SchemaHint } from './types';

export const clientsSchema: SchemaHint = {
  collection: 'clients',
  display_name: 'Clients',
  icon: 'business',
  fields: {
    company_name: {
      type: 'string',
      required: true,
      note: 'Company or organization name',
    },
    contact_name: {
      type: 'string',
      note: 'Primary contact person',
    },
    contact_email: {
      type: 'string',
      required: true,
      note: 'Primary contact email',
    },
    contact_phone: {
      type: 'string',
      note: 'Primary contact phone number',
    },
    website: {
      type: 'string',
      note: 'Company website URL',
    },
    industry: {
      type: 'string',
      interface: 'select-dropdown',
      options: [
        'technology',
        'retail',
        'healthcare',
        'finance',
        'manufacturing',
        'services',
        'other',
      ],
    },
    company_size: {
      type: 'string',
      interface: 'select-dropdown',
      options: ['1-10', '11-50', '51-200', '201-500', '500+'],
      note: 'Number of employees',
    },
    address: {
      type: 'text',
      note: 'Mailing address',
    },
  },
  runtime_fields: {
    vendure_customer_id: {
      type: 'string',
      note: 'Link to Vendure customer record',
      hidden: true,
    },
    status: {
      type: 'string',
      interface: 'select-dropdown',
      options: ['prospect', 'active', 'inactive', 'churned'],
      default: 'active',
      note: 'Client relationship status',
    },
    notes: {
      type: 'text',
      note: 'Internal notes about this client',
    },
    created_at: {
      type: 'datetime',
      note: 'When client was created',
    },
    updated_at: {
      type: 'datetime',
      note: 'Last update timestamp',
    },
  },
};

/** Client status options */
export type ClientStatus = 'prospect' | 'active' | 'inactive' | 'churned';

/** Industry options */
export type ClientIndustry =
  | 'technology'
  | 'retail'
  | 'healthcare'
  | 'finance'
  | 'manufacturing'
  | 'services'
  | 'other';

/** Company size options */
export type CompanySize = '1-10' | '11-50' | '51-200' | '201-500' | '500+';

/** Client document type (Keystatic content) */
export interface ClientContent {
  company_name: string;
  contact_name?: string;
  contact_email: string;
  contact_phone?: string;
  website?: string;
  industry?: ClientIndustry;
  company_size?: CompanySize;
  address?: string;
}

/** Client runtime fields (Directus only) */
export interface ClientRuntime {
  vendure_customer_id?: string;
  status: ClientStatus;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

/** Full client record in Directus */
export interface Client extends ClientContent, Partial<ClientRuntime> {
  id: number;
  keystatic_id?: string;
  tenant_id: string;
}
