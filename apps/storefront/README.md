# Storefront

Astro + Svelte customer-facing website for Warp Mall.

## Quick Start

```bash
# From repo root
just storefront     # Start storefront only
just dev            # Start all services (storefront + API + DB)
```

## Development Playbook

| Goal | Command | Notes |
|------|---------|-------|
| **Start dev server** | `just storefront` | Port 4321 |
| **Component dev** | `just stories` | Storybook on port 6006 |
| **Run unit tests** | `just test` | Vitest browser mode |
| **Run E2E tests** | `just e2e` | Playwright |
| **Debug E2E** | `just e2e-ui` | Interactive mode |
| **View E2E report** | `just e2e-report` | HTML report |

## E2E Testing Playbook

### Running Tests

```bash
# Run all E2E tests
just e2e

# Run with interactive UI (for debugging)
just e2e-ui

# View last test report
just e2e-report
```

### Test Structure

```
e2e/
├── fixtures/       # Test data and mock responses
├── homepage.spec.ts
├── products.spec.ts
└── search.spec.ts
```

### Writing E2E Tests

1. Create spec file in `e2e/` directory
2. Use Playwright route mocking for API isolation:

```typescript
test('handles search results', async ({ page }) => {
  // Mock API response
  await page.route('**/api/search', route =>
    route.fulfill({ json: { results: mockProducts } })
  );

  await page.goto('/');
  // ... test assertions
});
```

3. Run tests: `just e2e`

### Debugging Failed Tests

Use the `/debug-e2e` skill with Claude Code:
1. Run `just e2e` to see failures
2. Use `/debug-e2e` to investigate with Playwright MCP
3. View `playwright-report/` for traces and screenshots

See `docs/knowledge/patterns/e2e-testing-pattern.md` for detailed patterns.

## Component Testing

### Storybook

```bash
just stories        # Start Storybook dev server
just stories-build  # Build static Storybook
```

### Unit Tests

```bash
just test           # Run once
just test-watch     # Watch mode
just test-ui        # Interactive UI
```

## Project Structure

```
src/
├── components/
│   ├── ui/         # Shared UI components (button, card, etc.)
│   └── features/   # Feature components (ProductCard, etc.)
├── layouts/
├── pages/
├── lib/            # Utilities, API clients
└── styles/
```

## AI Agent Integration

- Playwright MCP enabled for browser automation
- Use `/test-flow` for full test workflow
- Use `/debug-e2e` to debug failing tests
