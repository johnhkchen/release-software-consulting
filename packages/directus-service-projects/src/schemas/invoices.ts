/**
 * Invoices collection schema for project management.
 *
 * Invoices track billing for projects. They can be linked to Stripe
 * invoices for payment processing.
 */

import type { SchemaHint } from './types';

export const invoicesSchema: SchemaHint = {
  collection: 'invoices',
  display_name: 'Invoices',
  icon: 'receipt_long',
  fields: {
    description: {
      type: 'string',
      note: 'Invoice line item description',
    },
  },
  runtime_fields: {
    invoice_number: {
      type: 'string',
      note: 'Auto-generated invoice number (e.g., INV-2026-001)',
    },
    amount: {
      type: 'decimal',
      required: true,
      note: 'Invoice amount in currency units',
    },
    currency: {
      type: 'string',
      default: 'USD',
      note: 'Currency code (ISO 4217)',
    },
    status: {
      type: 'string',
      interface: 'select-dropdown',
      options: ['draft', 'sent', 'paid', 'overdue', 'cancelled', 'refunded'],
      default: 'draft',
      note: 'Invoice status',
    },
    due_date: {
      type: 'date',
      note: 'Payment due date',
    },
    paid_at: {
      type: 'datetime',
      note: 'When payment was received',
    },
    stripe_invoice_id: {
      type: 'string',
      note: 'Stripe invoice ID for payment processing',
      hidden: true,
    },
    stripe_payment_intent_id: {
      type: 'string',
      note: 'Stripe payment intent ID',
      hidden: true,
    },
    notes: {
      type: 'text',
      note: 'Internal notes or payment details',
    },
    created_at: {
      type: 'datetime',
      note: 'When invoice was created',
    },
    updated_at: {
      type: 'datetime',
      note: 'Last update timestamp',
    },
  },
  relations: {
    project: {
      collection: 'projects',
      type: 'M2O',
    },
  },
};

/** Invoice status options */
export type InvoiceStatus =
  | 'draft'
  | 'sent'
  | 'paid'
  | 'overdue'
  | 'cancelled'
  | 'refunded';

/** Currency codes (common subset) */
export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'AUD';

/** Invoice document type (minimal - mostly runtime) */
export interface InvoiceContent {
  description?: string;
}

/** Invoice runtime fields (Directus only) */
export interface InvoiceRuntime {
  invoice_number?: string;
  amount: number;
  currency: CurrencyCode;
  status: InvoiceStatus;
  due_date?: string;
  paid_at?: string;
  stripe_invoice_id?: string;
  stripe_payment_intent_id?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

/** Full invoice record in Directus */
export interface Invoice extends InvoiceContent, Partial<InvoiceRuntime> {
  id: number;
  keystatic_id?: string;
  tenant_id: string;
  project?: number | null;
}

/**
 * Generate invoice number in format INV-YYYY-NNN
 */
export function generateInvoiceNumber(year: number, sequence: number): string {
  return `INV-${year}-${sequence.toString().padStart(3, '0')}`;
}
