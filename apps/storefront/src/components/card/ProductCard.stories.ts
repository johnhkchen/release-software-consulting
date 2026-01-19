import type { Meta, StoryObj } from '@storybook/svelte';
import ProductCard from './ProductCard.svelte';
import { createMockProduct, noodleProduct, teaProduct } from '../../../.storybook/data/products';

const meta = {
  title: 'Components/Card/ProductCard',
  component: ProductCard,
  argTypes: {
    allowGeneration: {
      control: 'boolean',
      description: 'Enable hover-to-generate overlay for products without images',
    },
    onGenerateClick: {
      action: 'generateClick',
      description: 'Callback when generate button is clicked',
    },
  },
} satisfies Meta<ProductCard>;

export default meta;
type Story = StoryObj<typeof meta>;

// Product with placeholder image (no real URL)
const productWithoutImage = createMockProduct({
  name: 'Mysterious Tea Blend',
  slug: 'mysterious-tea-blend',
  description: 'A rare blend waiting to be visualized',
  price: 2800,
  facets: ['Tea', 'Premium', 'Limited'],
  featuredAsset: 'placeholder.jpg', // Not a valid URL
});

// Product with real image URL
const productWithImage = createMockProduct({
  name: 'Dragon Well Green Tea',
  slug: 'dragon-well-green-tea',
  description: 'Premium Chinese green tea',
  price: 3200,
  facets: ['Tea', 'Green', 'Premium'],
  featuredAsset: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400&h=400&fit=crop',
});

export const Default: Story = {
  args: {
    product: noodleProduct,
    allowGeneration: false,
  },
};

export const WithImage: Story = {
  args: {
    product: productWithImage,
    allowGeneration: true,
  },
};

export const WithoutImage: Story = {
  args: {
    product: productWithoutImage,
    allowGeneration: false,
  },
};

export const WithGenerationEnabled: Story = {
  args: {
    product: productWithoutImage,
    allowGeneration: true,
  },
  parameters: {
    docs: {
      description: {
        story: 'Hover over the card to see the "Generate Image" button appear.',
      },
    },
  },
};

export const TeaProduct: Story = {
  args: {
    product: teaProduct,
    allowGeneration: false,
  },
};

export const NoodleProduct: Story = {
  args: {
    product: noodleProduct,
    allowGeneration: false,
  },
};
