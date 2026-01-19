import { config, fields, collection } from '@keystatic/core';

export default config({
  storage: {
    kind: 'local',
  },
  collections: {
    pages: collection({
      label: 'Pages',
      slugField: 'title',
      path: 'src/content/pages/*',
      format: { contentField: 'content' },
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        description: fields.text({
          label: 'Description',
          description: 'Meta description for SEO',
        }),
        content: fields.markdoc({
          label: 'Content',
        }),
      },
    }),
    seedProducts: collection({
      label: 'Seed Products',
      slugField: 'name',
      path: 'src/content/seed-products/*',
      format: { data: 'json' },
      schema: {
        name: fields.slug({ name: { label: 'Product Name' } }),
        slug: fields.text({ label: 'URL Slug' }),
        description: fields.text({ label: 'Description', multiline: true }),
        price: fields.integer({ label: 'Price (cents)', description: 'e.g., 1999 = $19.99' }),
        sku: fields.text({ label: 'SKU' }),
        facets: fields.array(
          fields.text({ label: 'Facet' }),
          {
            label: 'Facets',
            description: 'e.g., Electronics, Camera, Outdoor',
            itemLabel: (props) => props.value || 'Facet',
          }
        ),
        featuredAsset: fields.text({
          label: 'Featured Asset',
          description: 'Filename from apps/vendure/static/assets/source/',
        }),
      },
    }),
    stores: collection({
      label: 'Stores',
      slugField: 'id',
      path: 'src/content/stores/*',
      format: { data: 'json' },
      schema: {
        id: fields.slug({ name: { label: 'Store ID' } }),
        name: fields.text({ label: 'Store Name' }),
        tagline: fields.text({ label: 'Tagline' }),
        description: fields.text({ label: 'Description', multiline: true }),
        branding: fields.object({
          primaryColor: fields.text({ label: 'Primary Color' }),
          accentColor: fields.text({ label: 'Accent Color' }),
        }),
        features: fields.object({
          recipes: fields.checkbox({ label: 'Enable Recipes' }),
          chat: fields.checkbox({ label: 'Enable Chat' }),
          reviews: fields.checkbox({ label: 'Enable Reviews' }),
          wishlist: fields.checkbox({ label: 'Enable Wishlist' }),
        }),
        ai: fields.object({
          productNoun: fields.text({ label: 'Product Noun (singular)', description: 'e.g. "tea"' }),
          productNounPlural: fields.text({
            label: 'Product Noun (plural)',
            description: 'e.g. "teas"',
          }),
          searchPlaceholder: fields.text({ label: 'Search Placeholder' }),
          supportCategories: fields.array(fields.text({ label: 'Category' }), {
            label: 'Support Categories',
            itemLabel: (props) => props.value || 'Category',
          }),
        }),
      },
    }),
    catalogs: collection({
      label: 'Catalogs',
      slugField: 'slug',
      path: 'src/content/catalogs/**',
      format: { data: 'json' },
      schema: {
        slug: fields.slug({ name: { label: 'Product/Service Slug' } }),
        name: fields.text({ label: 'Name' }),
        description: fields.text({ label: 'Description', multiline: true }),
        price: fields.integer({ label: 'Price (cents)' }),
      },
    }),
  },
});
