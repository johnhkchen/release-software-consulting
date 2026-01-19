# Warp Mall Infrastructure

This directory contains Pulumi infrastructure-as-code for deploying Warp Mall ejected stores.

## Architecture

```
infra/
├── Pulumi.yaml                 # Project configuration
├── Pulumi.dev.yaml.example     # Dev stack template
├── Pulumi.prod.yaml.example    # Prod stack template
├── railway/                    # Railway backend services
│   ├── index.ts                # Main stack entry
│   └── services/
│       ├── databases.ts        # PostgreSQL + Redis
│       ├── vendure.ts          # E-commerce backend
│       ├── directus.ts         # Operational backend
│       └── n8n.ts              # Workflow automation
├── cloudflare/                 # Cloudflare Pages + DNS
│   └── index.ts                # Pages project + custom domain
└── shared/                     # Shared utilities
    ├── config.ts               # Configuration types
    ├── secrets.ts              # Secret management
    └── index.ts                # Re-exports
```

## Prerequisites

1. **Pulumi CLI**: `curl -fsSL https://get.pulumi.com | sh`
2. **Railway CLI**: `npm install -g @railway/cli` + `railway login`
3. **Cloudflare API Token**: Create at https://dash.cloudflare.com/profile/api-tokens

## Quick Start

### 1. Initialize a new stack

```bash
# From monorepo root
just pulumi-init dev
```

### 2. Configure the stack

```bash
# Set required config
pulumi config set slug devsolutions
pulumi config set domain dev.devsolutions.example.com
pulumi config set template software-consulting
pulumi config set githubOwner your-org
pulumi config set githubRepo devsolutions-store

# Set secrets (encrypted at rest)
pulumi config set --secret cloudflareAccountId xxx
pulumi config set --secret railwayToken xxx
```

### 3. Deploy

```bash
# Preview changes
just pulumi-preview dev

# Apply changes
just pulumi-up dev
```

### 4. Destroy (when done)

```bash
just pulumi-destroy dev
```

## Stacks

| Stack | Purpose | Usage |
|-------|---------|-------|
| `dev` | Development/testing | `--stack=dev` |
| `prod` | Production deployment | `--stack=prod` |

## Railway Services

The Railway stack provisions:

| Service | Image/Source | Port |
|---------|--------------|------|
| Vendure | Source (apps/vendure) | 3000 |
| Directus | `directus/directus:11` | 8055 |
| n8n | `n8nio/n8n` | 5678 |
| PostgreSQL | Railway plugin | 5432 |
| Redis | Railway plugin | 6379 |

## Cloudflare Services

The Cloudflare stack provisions:

- **Pages Project**: Static hosting for Astro storefront
- **Custom Domain**: SSL/TLS + DNS (if zone ID provided)
- **GitHub Integration**: Automatic deployments on push

## Secrets

Never commit secrets to stack config files. Use the CLI:

```bash
# Cloudflare
pulumi config set --secret cloudflareAccountId <id>
pulumi config set --secret cloudflareApiToken <token>

# Railway
pulumi config set --secret railwayToken <token>

# Vendure
pulumi config set --secret vendureAdminApiKey <key>
pulumi config set --secret vendureSuperadminPassword <pass>

# Directus
pulumi config set --secret directusAdminPassword <pass>
pulumi config set --secret directusSecretKey <key>
```

## Outputs

After deployment, view outputs:

```bash
pulumi stack output --show-secrets
```

Key outputs:
- `vendureUrl`: Vendure admin/API URL
- `directusUrl`: Directus admin URL
- `n8nUrl`: n8n workflows URL
- `storefrontUrl`: Public storefront URL

## Troubleshooting

### Railway CLI not authenticated
```bash
railway login
```

### Cloudflare API token permissions
Ensure your token has:
- `Zone:Read` (for DNS)
- `Zone:DNS:Edit` (for DNS records)
- `Account:Cloudflare Pages:Edit`

### Pulumi state issues
```bash
# Refresh state from actual infrastructure
pulumi refresh --stack=dev

# Import existing resources
pulumi import cloudflare:index/pagesProject:PagesProject storefront <project-id>
```

## References

- [CEP-023: Release Pipeline](../docs/active/specs/CEP-023-release-pipeline.md)
- [Pulumi Cloudflare Provider](https://www.pulumi.com/registry/packages/cloudflare/)
- [Railway CLI Reference](https://docs.railway.app/reference/cli)
