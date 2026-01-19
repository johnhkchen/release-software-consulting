# Warp Mall - run `just` for commands

default:
    @just --list

# ─── Development ───────────────────────────────────────────────

# Start all services (TUI mode) - excludes vendure (runs in Docker via `just infra`)
dev:
    doppler run -- pnpm turbo dev --filter='!@warp-mall/vendure' --ui tui

# Start all services (streaming logs) - excludes vendure
dev-stream:
    doppler run -- pnpm turbo dev --filter='!@warp-mall/vendure'

# Start storefront only
storefront:
    doppler run -- pnpm dev --filter=storefront

# Start Docker services (Medusa, n8n, Postgres, Redis)
infra:
    doppler run -- docker-compose up -d

# Stop Docker services
infra-down:
    docker-compose down

# View Docker logs
infra-logs:
    docker-compose logs -f

# Open Directus admin
directus:
    @echo "Directus Admin: http://localhost:8055"
    @echo "Login: admin@warp-mall.dev / admin"
    @open http://localhost:8055 2>/dev/null || xdg-open http://localhost:8055 2>/dev/null || echo "Open http://localhost:8055 in your browser"

# Clean shutdown: stop dev processes + Docker
down:
    @echo "🛑 Shutting down all services..."
    @npx tsx scripts/cleanup-ports.ts || true
    @docker-compose down 2>/dev/null || true
    @echo "✓ All services stopped"

# Clean up stale dev processes hogging ports
cleanup *args:
    npx tsx scripts/cleanup-ports.ts {{args}}

# Sync n8n workflows (import/export)
workflows mode:
    npx tsx scripts/sync-workflows.ts {{mode}}



# Start Storybook component gallery
stories:
    pnpm --filter=storefront storybook

# Build Storybook
stories-build:
    pnpm --filter=storefront storybook:build

# ─── Testing ───────────────────────────────────────────────────

# Run unit tests (browser mode)
test:
    pnpm --filter=storefront test:run

# Run unit tests in watch mode
test-watch:
    pnpm --filter=storefront test

# Run unit tests with UI
test-ui:
    pnpm --filter=storefront test --ui

# Run E2E tests
e2e:
    pnpm --filter=storefront e2e

# Run E2E with UI
e2e-ui:
    pnpm --filter=storefront e2e:ui

# Show E2E test report
e2e-report:
    pnpm --filter=storefront e2e:report

# Run BAML prompt tests
test-baml:
    pnpm test:baml

# Run tests with specific store context
test-store store="noodle-shop":
    STORE_CONFIG={{store}} pnpm --filter=storefront test:run

# Verify platform abstraction (both store configs must pass)
verify-abstraction:
    @echo "=== Testing with noodle-shop config ==="
    STORE_CONFIG=noodle-shop pnpm --filter=storefront test:run
    @echo ""
    @echo "=== Testing with tea-emporium config ==="
    STORE_CONFIG=tea-emporium pnpm --filter=storefront test:run
    @echo ""
    @echo "✓ Platform abstraction verified - both store contexts pass"

# ─── CI/CD ─────────────────────────────────────────────────────

# Run full CI locally
ci:
    dagger call test

# Run CI with benchmarking
ci-bench:
    dagger call test --benchmark

# View last 10 benchmark runs
bench-history:
    @cat benchmarks.jsonl 2>/dev/null | jq -s 'sort_by(.timestamp) | .[-10:]' || echo "No benchmarks found. Run 'just ci-bench' first."

# Compare last two benchmark runs
bench-compare:
    @cat benchmarks.jsonl 2>/dev/null | jq -s 'if length < 2 then "Need at least 2 runs to compare" else {prev: .[-2], curr: .[-1], diff: {structureTests: (.[-1].metrics.structureTests - .[-2].metrics.structureTests), dataLayerTests: (.[-1].metrics.dataLayerTests - .[-2].metrics.dataLayerTests), aiLayerTests: (.[-1].metrics.aiLayerTests - .[-2].metrics.aiLayerTests), unitTests: (.[-1].metrics.unitTests - .[-2].metrics.unitTests), total: (.[-1].metrics.total - .[-2].metrics.total)}} end' || echo "No benchmarks found. Run 'just ci-bench' first."

# Deploy all services
deploy:
    dagger call deploy

# ─── Database ──────────────────────────────────────────────────

# Push Drizzle schema to Turso
db-push:
    pnpm db:push

# Open Drizzle Studio
db-studio:
    pnpm db:studio

# Seed Vendure from KeyStatic products (default: noodle-shop)
seed store="noodle-shop":
    npx tsx scripts/seed-vendure.ts {{store}}

# Seed all demo stores
seed-all:
    npx tsx scripts/seed-vendure.ts --all

# Sync KeyStatic products to Vendure (idempotent - creates or updates)
sync-vendure *args:
    npx tsx scripts/sync-to-vendure.ts {{args}}

# Sync all stores to Vendure (dry run)
sync-vendure-dry:
    npx tsx scripts/sync-to-vendure.ts --dry-run

# Sync Keystatic content to Directus (CEP-022)
sync-directus *args:
    doppler run -- npx tsx scripts/sync-directus.ts {{args}}

# Sync specific tenant to Directus
sync-directus-tenant tenant:
    just sync-directus --tenant={{tenant}}

# Set up Directus Flows (welcome email, etc.)
setup-directus-flows:
    doppler run -- npx tsx scripts/setup-directus-flows.ts

# Set up Directus Insights Dashboard (DevSolutions operations)
setup-dashboard:
    doppler run -- npx tsx scripts/setup-directus-dashboard.ts

# Test digital fulfillment workflow (Vendure order → Directus project)
test-fulfillment *args:
    doppler run -- npx tsx scripts/test-digital-fulfillment.ts {{args}}

# Provision a new tenant (interactive or with flags)
provision-tenant *args:
    doppler run -- npx tsx scripts/provision-tenant.ts {{args}}

# ─── Content ───────────────────────────────────────────────────

# Open KeyStatic CMS (requires `just dev` running)
cms:
    open http://localhost:4321/keystatic

# ─── Utilities ─────────────────────────────────────────────────

# Run unified setup wizard (full onboarding)
setup *args:
    npx tsx scripts/setup.ts {{args}}

# Configure secrets only
setup-secrets:
    npx tsx scripts/setup.ts --secrets

# Run system health check (quick connectivity)
health:
    doppler run -- npx tsx scripts/health-check.ts

# Run comprehensive smoke test (agent-driven)
smoke:
    @echo "🧪 Running smoke test..."
    doppler run -- npx tsx scripts/smoke-test.ts

# Run smoke test expecting dev services (after `just dev`)
smoke-dev:
    @echo "🧪 Running smoke test (expecting dev services)..."
    doppler run -- npx tsx scripts/smoke-test.ts --expect-dev

# Force product sync to vector store
sync:
    pnpm sync:weaviate

# Clean build artifacts
clean:
    pnpm clean


# ─── Release Pipeline ─────────────────────────────────────────

# Generate standalone repository from template (CEP-023)
release *args:
    npx tsx scripts/release.ts {{args}}

# Generate release in dry-run mode (preview changes)
release-dry *args:
    npx tsx scripts/release.ts --dry-run {{args}}

# Publish template release to GitHub (CEP-023 S26-006)
release-publish *args:
    npx tsx scripts/release-publish.ts {{args}}

# Publish template release in dry-run mode
release-publish-dry *args:
    npx tsx scripts/release-publish.ts --dry-run {{args}}

# ─── CEP Completion ───────────────────────────────────────────

# Complete a CEP: extract, summarize, notify, archive
cep-complete cep_id *flags:
    doppler run -- npx tsx scripts/cep-complete.ts {{cep_id}} {{flags}}

# Complete and archive (shortcut)
cep-complete-archive cep_id:
    doppler run -- npx tsx scripts/cep-complete.ts {{cep_id}} --archive

# ─── Infrastructure (Pulumi) ─────────────────────────────────

# Initialize Pulumi stack for both Railway and Cloudflare
pulumi-init stack="dev":
    @echo "Initializing Pulumi stack: {{stack}}"
    cd infra/railway && pnpm install && pulumi stack init {{stack}} 2>/dev/null || pulumi stack select {{stack}}
    cd infra/cloudflare && pnpm install && pulumi stack init {{stack}} 2>/dev/null || pulumi stack select {{stack}}
    @echo "✓ Stack '{{stack}}' initialized. Configure with: pulumi config set <key> <value>"

# Preview infrastructure changes (Railway + Cloudflare)
pulumi-preview stack="dev":
    @echo "=== Railway Stack Preview ==="
    cd infra/railway && pulumi preview --stack={{stack}}
    @echo ""
    @echo "=== Cloudflare Stack Preview ==="
    cd infra/cloudflare && pulumi preview --stack={{stack}}

# Preview Railway stack only
pulumi-preview-railway stack="dev":
    cd infra/railway && pulumi preview --stack={{stack}}

# Preview Cloudflare stack only
pulumi-preview-cloudflare stack="dev":
    cd infra/cloudflare && pulumi preview --stack={{stack}}

# Apply infrastructure changes (Railway + Cloudflare)
pulumi-up stack="dev":
    @echo "=== Deploying Railway Stack ==="
    cd infra/railway && pulumi up --stack={{stack}} --yes
    @echo ""
    @echo "=== Deploying Cloudflare Stack ==="
    cd infra/cloudflare && pulumi up --stack={{stack}} --yes
    @echo ""
    @echo "✓ Infrastructure deployed to {{stack}}"

# Apply Railway stack only
pulumi-up-railway stack="dev":
    cd infra/railway && pulumi up --stack={{stack}} --yes

# Apply Cloudflare stack only
pulumi-up-cloudflare stack="dev":
    cd infra/cloudflare && pulumi up --stack={{stack}} --yes

# Destroy infrastructure (Railway + Cloudflare)
pulumi-destroy stack="dev":
    @echo "⚠️  Destroying {{stack}} infrastructure..."
    cd infra/cloudflare && pulumi destroy --stack={{stack}} --yes
    cd infra/railway && pulumi destroy --stack={{stack}} --yes
    @echo "✓ Infrastructure destroyed"

# Show Pulumi stack outputs
pulumi-outputs stack="dev":
    @echo "=== Railway Outputs ==="
    cd infra/railway && pulumi stack output --stack={{stack}}
    @echo ""
    @echo "=== Cloudflare Outputs ==="
    cd infra/cloudflare && pulumi stack output --stack={{stack}}

# Refresh Pulumi state from actual infrastructure
pulumi-refresh stack="dev":
    cd infra/railway && pulumi refresh --stack={{stack}} --yes
    cd infra/cloudflare && pulumi refresh --stack={{stack}} --yes

# Typecheck Pulumi stacks
pulumi-typecheck:
    cd infra/railway && pnpm typecheck
    cd infra/cloudflare && pnpm typecheck
