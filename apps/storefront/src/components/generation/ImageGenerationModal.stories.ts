import type { Meta, StoryObj } from '@storybook/svelte';
import ImageGenerationModal from './ImageGenerationModal.svelte';
import { createMockProduct } from '../../../.storybook/data/products';

const meta = {
  title: 'Components/Generation/ImageGenerationModal',
  component: ImageGenerationModal,
  argTypes: {
    open: {
      control: 'boolean',
      description: 'Whether the modal is open',
    },
    onOpenChange: {
      action: 'openChange',
      description: 'Callback when modal open state changes',
    },
    onGenerated: {
      action: 'generated',
      description: 'Callback when image is generated and approved',
    },
    apiBaseUrl: {
      control: 'text',
      description: 'Base URL for API calls',
    },
  },
  parameters: {
    layout: 'centered',
  },
} satisfies Meta<ImageGenerationModal>;

export default meta;
type Story = StoryObj<typeof meta>;

const teaProduct = createMockProduct({
  name: 'Imperial Dragon Well',
  slug: 'imperial-dragon-well',
  description: 'Premium Chinese green tea with smooth chestnut notes and a delicate sweetness. Hand-picked from the hills of Hangzhou.',
  price: 4200,
  facets: ['Tea', 'Green Tea', 'Premium'],
  featuredAsset: 'placeholder.jpg',
});

const noodleProduct = createMockProduct({
  name: 'Spicy Szechuan Ramen',
  slug: 'spicy-szechuan-ramen',
  description: 'Rich pork bone broth with hand-pulled noodles, topped with braised pork belly, soft-boiled egg, and chili oil.',
  price: 1650,
  facets: ['Noodles', 'Spicy', 'Ramen'],
  featuredAsset: 'placeholder.jpg',
});

export const Default: Story = {
  args: {
    product: teaProduct,
    open: true,
  },
};

export const NoodleShop: Story = {
  args: {
    product: noodleProduct,
    open: true,
  },
};

export const Closed: Story = {
  args: {
    product: teaProduct,
    open: false,
  },
  parameters: {
    docs: {
      description: {
        story: 'Modal in closed state. Click a ProductCard with `allowGeneration` to open.',
      },
    },
  },
};

export const NoProduct: Story = {
  args: {
    product: null,
    open: true,
  },
  parameters: {
    docs: {
      description: {
        story: 'Modal without a product selected.',
      },
    },
  },
};

// For interactive testing, you can mock the API responses
// In a real test environment, you would use MSW or similar
export const InteractiveTesting: Story = {
  args: {
    product: teaProduct,
    open: true,
    // In real usage, this would connect to the AI service
    // For Storybook, the API calls will fail gracefully with error state
  },
  parameters: {
    docs: {
      description: {
        story: 'Click "Generate Image" to test the loading and error states. In production, this connects to the AI image generation service and automatically saves to Cloudinary if configured.',
      },
    },
  },
};
