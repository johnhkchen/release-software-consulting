import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import { createRawSnippet } from 'svelte';
import Button from './button.svelte';

describe('Button', () => {
  it('renders with text content', async () => {
    const children = createRawSnippet(() => ({
      render: () => `<span>Click me</span>`,
    }));

    render(Button, { children });

    const button = page.getByRole('button', { name: 'Click me' });
    await expect.element(button).toBeInTheDocument();
  });

  it('calls onclick when clicked', async () => {
    const onclick = vi.fn();
    const children = createRawSnippet(() => ({
      render: () => `<span>Submit</span>`,
    }));

    render(Button, { children, onclick });

    await page.getByRole('button', { name: 'Submit' }).click();

    expect(onclick).toHaveBeenCalledOnce();
  });

  it('does not call onclick when disabled', async () => {
    const onclick = vi.fn();
    const children = createRawSnippet(() => ({
      render: () => `<span>Disabled</span>`,
    }));

    render(Button, { children, onclick, disabled: true });

    const button = page.getByRole('button', { name: 'Disabled' });
    await expect.element(button).toBeDisabled();

    await button.click({ force: true });

    expect(onclick).not.toHaveBeenCalled();
  });

  describe('variants', () => {
    const variants = ['default', 'destructive', 'outline', 'secondary', 'ghost', 'link'] as const;

    for (const variant of variants) {
      it(`renders ${variant} variant`, async () => {
        const children = createRawSnippet(() => ({
          render: () => `<span>${variant}</span>`,
        }));

        render(Button, { children, variant });

        const button = page.getByRole('button', { name: variant });
        await expect.element(button).toBeVisible();
      });
    }
  });

  describe('sizes', () => {
    const sizes = ['sm', 'default', 'lg', 'icon'] as const;

    for (const size of sizes) {
      it(`renders ${size} size`, async () => {
        const children = createRawSnippet(() => ({
          render: () => `<span>${size}</span>`,
        }));

        render(Button, { children, size });

        const button = page.getByRole('button', { name: size });
        await expect.element(button).toBeVisible();
      });
    }
  });
});
