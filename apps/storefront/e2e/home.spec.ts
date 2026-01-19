import { expect, test } from '@playwright/test';

test.describe('Homepage', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('has correct page title', async ({ page }) => {
    await expect(page).toHaveTitle('Warp Mall - Home');
  });

  test('displays hero section with welcome heading', async ({ page }) => {
    const heading = page.getByRole('heading', { level: 1 });

    await expect(heading).toBeVisible();
    await expect(heading).toContainText('Welcome to Warp Mall');
  });

  test('displays hero description text', async ({ page }) => {
    await expect(
      page.getByText('Discover products with AI-powered search')
    ).toBeVisible();
  });

  test('displays browse products button', async ({ page }) => {
    const browseLink = page.getByRole('link', { name: /browse products/i });

    await expect(browseLink).toBeVisible();
  });

  test('navigation header is visible with logo', async ({ page }) => {
    const logo = page.getByRole('link', { name: 'Warp Mall', exact: true });

    await expect(logo).toBeVisible();
    await expect(logo).toHaveAttribute('href', '/');
  });

  test('navigation has products link', async ({ page }) => {
    const productsNavLink = page
      .getByRole('navigation')
      .getByRole('link', { name: 'Products' });

    await expect(productsNavLink).toBeVisible();
    await expect(productsNavLink).toHaveAttribute('href', '/products');
  });

  test('navigates to products page via hero button', async ({ page }) => {
    await page.getByRole('link', { name: /browse products/i }).click();

    await expect(page).toHaveURL('/products');
  });

  test('navigates to products page via nav link', async ({ page }) => {
    await page
      .getByRole('navigation')
      .getByRole('link', { name: 'Products' })
      .click();

    await expect(page).toHaveURL('/products');
  });

  test('displays footer with copyright', async ({ page }) => {
    const footer = page.locator('footer');

    await expect(footer).toBeVisible();
    await expect(footer).toContainText('Warp Mall');
    await expect(footer).toContainText('All rights reserved');
  });
});
