import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import Input from './input.svelte';

describe('Input', () => {
  it('renders with placeholder', async () => {
    render(Input, { placeholder: 'Enter your email' });

    const input = page.getByPlaceholder('Enter your email');
    await expect.element(input).toBeVisible();
  });

  it('accepts user input', async () => {
    render(Input, { placeholder: 'Type here' });

    const input = page.getByPlaceholder('Type here');
    await input.fill('Hello World');

    await expect.element(input).toHaveValue('Hello World');
  });

  it('renders with initial value', async () => {
    render(Input, { value: 'Initial value', placeholder: 'Input' });

    const input = page.getByPlaceholder('Input');
    await expect.element(input).toHaveValue('Initial value');
  });

  it('can be disabled', async () => {
    render(Input, { disabled: true, placeholder: 'Disabled input' });

    const input = page.getByPlaceholder('Disabled input');
    await expect.element(input).toBeDisabled();
  });

  it('supports different types', async () => {
    render(Input, { type: 'password', placeholder: 'Password' });

    const input = page.getByPlaceholder('Password');
    await expect.element(input).toBeVisible();
  });

  it('renders with aria-label for accessibility', async () => {
    render(Input, { 'aria-label': 'Search products' });

    const input = page.getByRole('textbox', { name: 'Search products' });
    await expect.element(input).toBeVisible();
  });
});
