import { expect, test } from '@playwright/test';

test.describe('Products Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/products');
  });

  test('has correct page title', async ({ page }) => {
    await expect(page).toHaveTitle('Products - Warp Mall');
  });

  test('displays products heading', async ({ page }) => {
    const heading = page.getByRole('heading', { level: 1 });

    await expect(heading).toBeVisible();
    await expect(heading).toHaveText('Products');
  });

  test('displays catalog description', async ({ page }) => {
    await expect(page.getByText('Browse our catalog')).toBeVisible();
  });

  test('displays product list with multiple products', async ({ page }) => {
    // Products are displayed in cards with links
    const productLinks = page.locator('a[href^="/products/"]');

    await expect(productLinks).toHaveCount(3);
  });

  test('product cards display product names', async ({ page }) => {
    await expect(page.getByText('Product One')).toBeVisible();
    await expect(page.getByText('Product Two')).toBeVisible();
    await expect(page.getByText('Product Three')).toBeVisible();
  });

  test('product cards display prices', async ({ page }) => {
    await expect(page.getByText('$29.99')).toBeVisible();
    await expect(page.getByText('$49.99')).toBeVisible();
    await expect(page.getByText('$19.99')).toBeVisible();
  });

  test('navigates to product detail page when clicking product card', async ({
    page,
  }) => {
    await page.getByText('Product One').click();

    await expect(page).toHaveURL('/products/product-1');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Product One'
    );
  });

  test('product detail page displays product information', async ({ page }) => {
    await page.goto('/products/product-2');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Product Two'
    );
    await expect(page.getByText('$49.99')).toBeVisible();
    await expect(page.getByText('Our most popular choice.')).toBeVisible();
  });

  test('product detail page has add to cart button', async ({ page }) => {
    await page.goto('/products/product-1');

    const addToCartButton = page.getByRole('button', { name: /add to cart/i });

    await expect(addToCartButton).toBeVisible();
  });

  test('product detail page has back to products link', async ({ page }) => {
    await page.goto('/products/product-1');

    const backLink = page.getByRole('link', { name: /back to products/i });

    await expect(backLink).toBeVisible();
    await expect(backLink).toHaveAttribute('href', '/products');
  });

  test('navigates back to products list from detail page', async ({ page }) => {
    await page.goto('/products/product-1');

    await page.getByRole('link', { name: /back to products/i }).click();

    await expect(page).toHaveURL('/products');
  });
});

// Empty state tests - placeholder for future API integration
// When products are fetched from API, these tests can use route mocking
test.describe('Products Page - API Integration (Future)', () => {
  test.skip('displays empty state when no products', async ({ page }) => {
    // Mock API to return empty products
    await page.route('**/api/products', (route) =>
      route.fulfill({
        status: 200,
        json: [],
      })
    );

    await page.goto('/products');

    await expect(page.getByText(/no products/i)).toBeVisible();
  });

  test.skip('displays loading state while fetching products', async ({
    page,
  }) => {
    // Mock API with delayed response
    await page.route('**/api/products', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      await route.fulfill({
        status: 200,
        json: [{ slug: 'test', name: 'Test Product', price: 9.99 }],
      });
    });

    await page.goto('/products');

    await expect(page.getByText(/loading/i)).toBeVisible();
  });
});
