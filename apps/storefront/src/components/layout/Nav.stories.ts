import type { Meta, StoryObj } from '@storybook/svelte';
import Nav from './Nav.svelte';

const meta = {
    title: 'Components/Layout/Nav',
    component: Nav,
    argTypes: {
        theme: {
            control: 'select',
            options: ['warm', 'cool', 'neutral'],
        },
        cartCount: {
            control: { type: 'number', min: 0, max: 150 },
        },
        onCartClick: {
            action: 'cart-clicked',
        },
    },
} satisfies Meta<Nav>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NoodleShopHeader: Story = {
    args: {
        storeName: "Warp Noodle Shop",
        theme: "warm",
        cartCount: 3,
    },
};

export const TeaEmporiumHeader: Story = {
    args: {
        storeName: "Grand Tea Emporium",
        theme: "cool",
        cartCount: 0,
    },
};

export const GenericHeader: Story = {
    args: {
        storeName: "My Store",
        theme: "neutral",
        cartCount: 12,
    },
};

export const FullCart: Story = {
    args: {
        storeName: "Busy Store",
        theme: "neutral",
        cartCount: 99,
    },
};

export const OverflowCart: Story = {
    args: {
        storeName: "Very Busy Store",
        theme: "warm",
        cartCount: 150,
    },
};
