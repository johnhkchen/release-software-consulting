/**
 * Milestones collection schema for project management.
 *
 * Milestones track progress and deliverables within a project.
 * Examples: "Instance Live", "Training Complete", "Go-Live", "First Review"
 */

import type { SchemaHint } from './types';

export const milestonesSchema: SchemaHint = {
  collection: 'milestones',
  display_name: 'Milestones',
  icon: 'flag',
  fields: {
    title: {
      type: 'string',
      required: true,
      note: "Milestone name (e.g., 'Instance Live')",
    },
    description: {
      type: 'text',
      note: 'What this milestone represents',
    },
  },
  runtime_fields: {
    status: {
      type: 'string',
      interface: 'select-dropdown',
      options: ['pending', 'in_progress', 'completed', 'blocked', 'skipped'],
      default: 'pending',
      note: 'Milestone status',
    },
    due_date: {
      type: 'date',
      note: 'Target completion date',
    },
    completed_at: {
      type: 'datetime',
      note: 'When milestone was completed',
    },
    sort_order: {
      type: 'integer',
      default: 0,
      note: 'Order in milestone list',
    },
    notes: {
      type: 'text',
      note: 'Progress notes or blockers',
    },
    created_at: {
      type: 'datetime',
      note: 'When milestone was created',
    },
  },
  relations: {
    project: {
      collection: 'projects',
      type: 'M2O',
    },
  },
};

/** Milestone status options */
export type MilestoneStatus =
  | 'pending'
  | 'in_progress'
  | 'completed'
  | 'blocked'
  | 'skipped';

/** Milestone document type (template) */
export interface MilestoneContent {
  title: string;
  description?: string;
}

/** Milestone runtime fields (Directus only) */
export interface MilestoneRuntime {
  status: MilestoneStatus;
  due_date?: string;
  completed_at?: string;
  sort_order: number;
  notes?: string;
  created_at?: string;
}

/** Full milestone record in Directus */
export interface Milestone extends MilestoneContent, Partial<MilestoneRuntime> {
  id: number;
  keystatic_id?: string;
  tenant_id: string;
  project?: number | null;
}

/** Common milestone templates for software projects */
export const MILESTONE_TEMPLATES = [
  { title: 'Contract Signed', description: 'Agreement finalized' },
  { title: 'Kickoff Meeting', description: 'Initial project meeting' },
  { title: 'Environment Setup', description: 'Development/staging environment ready' },
  { title: 'Instance Provisioned', description: 'Platform instance created' },
  { title: 'Data Migration', description: 'Historical data imported' },
  { title: 'User Training', description: 'Admin training completed' },
  { title: 'UAT Complete', description: 'User acceptance testing passed' },
  { title: 'Go Live', description: 'Production launch' },
  { title: 'Post-Launch Review', description: '30-day review meeting' },
] as const;
