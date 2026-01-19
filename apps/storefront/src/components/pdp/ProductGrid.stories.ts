import type { Meta, StoryObj } from '@storybook/svelte';
import ProductGrid from './ProductGrid.svelte';
import { noodleProduct, teaProduct, createMockProduct } from '../../../.storybook/data/products';

const meta = {
    title: 'Components/PDP/ProductGrid',
    component: ProductGrid,
} satisfies Meta<ProductGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

// Generate lists
const noodleList = [
    noodleProduct,
    createMockProduct({ name: "Tonkotsu Ramen", price: 1550, featuredAsset: "ramen-tonkotsu.jpg" }),
    createMockProduct({ name: "Shoyu Ramen", price: 1350, featuredAsset: "ramen-shoyu.jpg" }),
    createMockProduct({ name: "Gyoza", price: 800, facets: ["Side", "Spicy"], featuredAsset: "gyoza.jpg" })
];

const teaList = [
    teaProduct,
    createMockProduct({ name: "Jasmine Green", price: 1800, facets: ["Green Tea"], featuredAsset: "tea-jasmine.jpg" }),
    createMockProduct({ name: "Oolong", price: 2100, facets: ["Oolong"], featuredAsset: "tea-oolong.jpg" }),
    createMockProduct({ name: "Matcha Set", price: 4500, facets: ["Accessories"], featuredAsset: "matcha-set.jpg" })
];

export const NoodleShopGrid: Story = {
    args: {
        title: "Ramen Selection",
        description: "Freshly made noodles and handcrafted broths.",
        products: noodleList,
    },
};

export const TeaEmporiumGrid: Story = {
    args: {
        title: "Premium Teas",
        description: "Sourced from the finest gardens in the world.",
        products: teaList,
    },
};

export const EmptyState: Story = {
    args: {
        title: "New Arrivals",
        products: [],
    },
};
