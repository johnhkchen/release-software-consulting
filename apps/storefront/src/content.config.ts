import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Product schema for seed data and catalogs
// Uses passthrough to allow KeyStatic-managed fields
const productSchema = z
  .object({
    name: z.string(),
    slug: z.string(),
    description: z.string(),
    price: z.number(),
  })
  .passthrough();

// Seed products collection (JSON data)
const seedProducts = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/seed-products' }),
  schema: productSchema,
});

// Store configuration schema (flexible for KeyStatic)
const storeSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    description: z.string(),
  })
  .passthrough();

// Stores collection
const stores = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/stores' }),
  schema: storeSchema,
});

// Category schema (flexible for KeyStatic)
const categorySchema = z
  .object({
    name: z.string(),
  })
  .passthrough();

// Categories collection (nested by store)
const categories = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/categories' }),
  schema: categorySchema,
});

// Catalogs can be either catalog metadata (_catalog.json) or products
// Using flexible schema to handle both
const catalogItemSchema = z.object({}).passthrough();

// Catalogs collection (products per store + metadata)
// Custom generateId to include folder path (store name) in the ID
const catalogs = defineCollection({
  loader: glob({
    pattern: '**/*.json',
    base: './src/content/catalogs',
    generateId: ({ entry }) => {
      // entry is relative path like "tea-emporium/jasmine-pearl-green.json"
      // Remove .json extension to get "tea-emporium/jasmine-pearl-green"
      return entry.replace(/\.json$/, '');
    },
  }),
  schema: catalogItemSchema,
});

export const collections = {
  'seed-products': seedProducts,
  stores,
  categories,
  catalogs,
};
