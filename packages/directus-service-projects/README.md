# @warp-mall/directus-service-projects

Directus schema definitions and templates for project/consulting management.

## Overview

This package provides TypeScript type definitions and schema configurations for project management operations in Directus. It's designed for B2B/consulting businesses like:

- Software consulting firms
- Digital agencies
- SaaS providers
- Freelance developers

## Collections

| Collection | Description | Synced from Keystatic |
|------------|-------------|----------------------|
| `clients` | B2B customers (companies) | Yes (basic info) |
| `projects` | Client engagements & licenses | Partial (templates) |
| `milestones` | Project progress tracking | No (runtime only) |
| `invoices` | Billing & payment tracking | No (runtime only) |

## Installation

```bash
pnpm add @warp-mall/directus-service-projects
```

## Usage

### TypeScript Types

```typescript
import type { Project, Client, Invoice } from '@warp-mall/directus-service-projects';

// Use types with Directus SDK
const projects = await client.request<Project[]>(
  readItems('projects', { filter: { status: { _eq: 'active' } } })
);
```

### Schema Definitions

```typescript
import { projectsSchema, clientsSchema } from '@warp-mall/directus-service-projects';

// Schema definitions match _schema.json format
console.log(projectsSchema.collection); // 'projects'
console.log(projectsSchema.fields.name.required); // true
```

### Keystatic Sync

The schema definitions in this package match the `_schema.json` files used by `sync-directus.ts`. Content structure:

```
src/content/
├── clients/{tenant}/
│   ├── _schema.json      → clients collection
│   └── acme-corp.json    → client item
└── projects/{tenant}/
    ├── _schema.json      → projects collection
    └── enterprise.json   → project template
```

## Schema Details

### Clients

- **Synced fields**: company_name, contact info, industry, size
- **Runtime fields**: vendure_customer_id, status, notes, timestamps
- **Use case**: Track B2B customer relationships

### Projects

- **Synced fields**: name, description, deployment_type, sla_tier
- **Runtime fields**: license_key, status, vendure_order_id, dates, budget
- **Relations**: client → clients
- **Use case**: Track client engagements, software licenses

### Milestones

- **Synced fields**: title, description
- **Runtime fields**: status, due_date, completed_at, sort_order
- **Relations**: project → projects
- **Use case**: Track project progress and deliverables

### Invoices

- **Synced fields**: description
- **Runtime fields**: invoice_number, amount, currency, status, stripe IDs
- **Relations**: project → projects
- **Use case**: Track billing and payments

## Dogfooding (CEP-021)

This package enables the "DevSolutions" dogfooding use case where:

1. Customer purchases "Warp Mall Enterprise Instance" in Vendure
2. n8n webhook creates client + project in Directus
3. License key is generated automatically
4. Welcome email is sent via Directus Flow
5. Operator tracks progress via milestones
6. Invoices are created for additional services

## Development

```bash
# Build package
pnpm --filter=@warp-mall/directus-service-projects build

# Type check
pnpm --filter=@warp-mall/directus-service-projects typecheck

# Sync to Directus
just sync-directus --tenant=software-consulting
```

## Related

- [CEP-021: Dogfooding Agency Platform](../../docs/active/specs/CEP-021-dogfood-agency.md)
- [CEP-022: Agency Fleet Management](../../docs/active/specs/CEP-022-fleet-management.md)
- [Directus Operational Backend Pattern](../../docs/knowledge/patterns/directus-operational-backend-pattern.md)
- [@warp-mall/directus-service-fleet](../directus-service-fleet/) (logistics-based)
- [@warp-mall/directus-service-booking](../directus-service-booking/) (appointment-based)
