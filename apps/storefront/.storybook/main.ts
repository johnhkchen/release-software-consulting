import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import type { StorybookConfig } from '@storybook/svelte-vite';
import tailwindcss from '@tailwindcss/vite';

const __dirname = dirname(fileURLToPath(import.meta.url));

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|svelte)'],
  addons: [
    '@storybook/addon-svelte-csf',
    '@storybook/addon-docs',
  ],
  framework: {
    name: '@storybook/svelte-vite',
    options: {},
  },
  viteFinal: async (config) => {
    // Filter out svelte-docgen-plugin which doesn't support Svelte 5 snippets
    config.plugins = config.plugins?.filter((plugin) => {
      const name = Array.isArray(plugin) ? plugin[0]?.name : (plugin as any)?.name;
      return name !== 'storybook:svelte-docgen-plugin';
    });

    // Add a Svelte plugin instance that processes node_modules/@storybook
    config.plugins?.push(
      svelte({
        include: /node_modules\/@storybook\/.*\.svelte$/,
      })
    );

    // Add Tailwind 4 plugin
    config.plugins?.push(tailwindcss());

    // Add path aliases
    config.resolve = config.resolve || {};
    config.resolve.alias = {
      ...config.resolve.alias,
      $lib: resolve(__dirname, '../src/lib'),
      '@': resolve(__dirname, '../src'),
    };

    return config;
  },
};

export default config;
