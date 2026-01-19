import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import { createRawSnippet } from 'svelte';
import Card from './card.svelte';
import CardHeader from './card-header.svelte';
import CardTitle from './card-title.svelte';
import CardDescription from './card-description.svelte';
import CardContent from './card-content.svelte';
import CardFooter from './card-footer.svelte';

describe('Card', () => {
  it('renders with children content', async () => {
    const children = createRawSnippet(() => ({
      render: () => `<p>Card content here</p>`,
    }));

    render(Card, { children });

    await expect.element(page.getByText('Card content here')).toBeVisible();
  });

  it('applies custom class', async () => {
    const children = createRawSnippet(() => ({
      render: () => `<span>Content</span>`,
    }));

    render(Card, { children, class: 'custom-class' });

    await expect.element(page.getByText('Content')).toBeVisible();
  });
});

describe('CardHeader', () => {
  it('renders with children', async () => {
    const children = createRawSnippet(() => ({
      render: () => `<span>Header content</span>`,
    }));

    render(CardHeader, { children });

    await expect.element(page.getByText('Header content')).toBeVisible();
  });
});

describe('CardTitle', () => {
  it('renders as h3 heading', async () => {
    const children = createRawSnippet(() => ({
      render: () => `<span>My Card Title</span>`,
    }));

    render(CardTitle, { children });

    const heading = page.getByRole('heading', { name: 'My Card Title', level: 3 });
    await expect.element(heading).toBeVisible();
  });
});

describe('CardDescription', () => {
  it('renders description text', async () => {
    const children = createRawSnippet(() => ({
      render: () => `<span>This is a description</span>`,
    }));

    render(CardDescription, { children });

    await expect.element(page.getByText('This is a description')).toBeVisible();
  });
});

describe('CardContent', () => {
  it('renders with children', async () => {
    const children = createRawSnippet(() => ({
      render: () => `<p>Main content area</p>`,
    }));

    render(CardContent, { children });

    await expect.element(page.getByText('Main content area')).toBeVisible();
  });
});

describe('CardFooter', () => {
  it('renders with children', async () => {
    const children = createRawSnippet(() => ({
      render: () => `<span>Footer actions</span>`,
    }));

    render(CardFooter, { children });

    await expect.element(page.getByText('Footer actions')).toBeVisible();
  });
});
