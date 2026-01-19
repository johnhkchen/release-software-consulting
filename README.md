# Warp Mall

AI-powered e-commerce platform built with modern tooling.

## Prerequisites

Install these tools before starting:

| Tool | Install | Purpose |
|------|---------|---------|
| [Flox](https://flox.dev) | `curl -fsSL https://flox.dev/install \| sh` | Reproducible dev environment |
| [Doppler](https://doppler.com) | `brew install doppler` | Secrets management |
| [Docker](https://docker.com) | Docker Desktop | Container runtime |
| [Dagger](https://dagger.io) | `curl -fsSL https://dl.dagger.io/dagger/install.sh \| sh` | CI/CD (optional) |

After installing dagger, add `~/.local/bin` to your PATH.

## Quick Start

### Prerequisites

Install these before cloning:

1. **Flox**: `curl -fsSL https://flox.dev/install | sh`
2. **Doppler**: `brew install doppler`
3. **Docker**: [Docker Desktop](https://docker.com/products/docker-desktop)

### Setup

```bash
git clone https://github.com/your-org/warp-mall.git
cd warp-mall
flox activate       # Enter reproducible environment
doppler login       # Browser auth (first time)
doppler setup       # Select project/config (first time)
pnpm install        # Install JS deps
just setup          # Interactive setup wizard
```

The setup wizard will:
1. Verify your environment
2. Configure secrets (Doppler)
3. Start infrastructure (Docker)
4. Seed demo data
5. Run verification

### You're Ready!

| Dashboard | URL | Credentials |
|-----------|-----|-------------|
| Storefront | http://localhost:4321 | - |
| Vendure Admin | http://localhost:3000/admin | superadmin / superadmin |
| n8n Workflows | http://localhost:5678 | - |
| KeyStatic CMS | http://localhost:4321/keystatic | - |

### Daily Development

```bash
flox activate       # Enter environment
just infra          # Start Docker stack (if not running)
just dev            # Start dev services
just health         # Quick health check (~5s)
just smoke          # Full verification (~30-60s)
```

> **Tip**: Run `just` to see all available commands.

## Playbook

| Goal | Command | Notes |
|------|---------|-------|
| **First time setup** | `just setup` | Interactive wizard (secrets → infra → seed → verify) |
| **Start infrastructure** | `just infra` | Vendure, Postgres, Redis, n8n |
| **Start dev services** | `just dev` | Storefront + AI Service |
| **Quick health check** | `just health` | Connectivity (~5s) |
| **Full verification** | `just smoke` | Agent-driven verification (~30-60s) |
| **Seed demo data** | `just seed` | Seed noodle-shop (default) |
| **Seed specific store** | `just seed tea-emporium` | Or `just seed noodle-shop` |
| **Run unit tests** | `just test` | Vitest browser mode |
| **Run E2E tests** | `just e2e` | Playwright |
| **Debug E2E** | `just e2e-ui` | Interactive Playwright UI |
| **Component dev** | `just stories` | Storybook on port 6006 |
| **View database** | `just db-studio` | Drizzle Studio |
| **Manage content** | `just cms` | KeyStatic CMS |
| **Run CI locally** | `just ci` | Full Dagger pipeline |
| **Deploy** | `just deploy` | Deploy all services |

## Architecture

See [specification.md](./specification.md) for complete architecture documentation.

## Project Structure

```
warp-mall/
├── apps/           # Deployable applications
│   ├── storefront/ # Customer-facing website (Astro + Svelte)
│   ├── docs/       # Documentation (Starlight)
│   └── storybook/  # Component showcase
├── packages/       # Shared libraries
│   ├── ai-service/ # AI API (Hono)
│   ├── baml/       # Prompt definitions
│   ├── database/   # Drizzle + Turso
│   ├── weaviate/   # Vector store
│   └── shared/     # Common types/utils
├── workflows/      # n8n workflow exports
├── scripts/        # Utility scripts
├── dagger/         # CI/CD pipeline definitions
└── docs/           # The Command Center (specs, tickets, patterns)
```

## Commands

All commands available via `just`. Run `just` to see the full list.

```bash
# Development
just dev            # Start all services
just storefront     # Start storefront only
just stories        # Storybook component gallery

# Testing
just test           # Unit tests (vitest browser mode)
just e2e            # E2E tests (Playwright)
just test-baml      # BAML prompt tests

# Database
just db-push        # Push schema to Turso
just db-studio      # Open Drizzle Studio
just seed           # Reset and seed database

# CI/CD
just ci             # Run CI locally
just deploy         # Deploy all services
```

## Documentation

See [docs/](./docs/) for the full documentation system:
- **Active**: Current sprint, in-progress tickets
- **Knowledge**: Architecture, patterns, runbooks
- **Archive**: Completed specs and tickets
