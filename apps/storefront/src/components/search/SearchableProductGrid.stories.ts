import type { Meta, StoryObj } from '@storybook/svelte';
import SearchableProductGrid from './SearchableProductGrid.svelte';
import { noodleProduct, teaProduct, createMockProduct } from '../../../.storybook/data/products';

const meta = {
    title: 'Components/Search/SearchableProductGrid',
    component: SearchableProductGrid,
    parameters: {
        layout: 'padded',
    },
} satisfies Meta<SearchableProductGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

// Tea products with varied facets for filtering demo
const teaProducts = [
    { ...teaProduct, id: 'tea-1' },
    { ...createMockProduct({ name: "Jasmine Pearl Green", price: 2499, facets: ["Green Tea", "Bestseller"], featuredAsset: "tea-jasmine.jpg" }), id: 'tea-2' },
    { ...createMockProduct({ name: "Dragon Well", price: 3200, facets: ["Green Tea", "Premium"], featuredAsset: "tea-dragon-well.jpg" }), id: 'tea-3' },
    { ...createMockProduct({ name: "Iron Goddess Oolong", price: 2800, facets: ["Oolong", "Bestseller"], featuredAsset: "tea-oolong.jpg" }), id: 'tea-4' },
    { ...createMockProduct({ name: "Golden Yunnan", price: 2200, facets: ["Black Tea"], featuredAsset: "tea-yunnan.jpg" }), id: 'tea-5' },
    { ...createMockProduct({ name: "Cast Iron Teapot", price: 8500, facets: ["Accessories"], featuredAsset: "teapot.jpg" }), id: 'tea-6' },
];

// Noodle products
const noodleProducts = [
    { ...noodleProduct, id: 'noodle-1' },
    { ...createMockProduct({ name: "Dan Dan Noodles", price: 1250, facets: ["Noodles", "Spicy", "Bestseller"], featuredAsset: "noodles-dan-dan.jpg" }), id: 'noodle-2' },
    { ...createMockProduct({ name: "Sesame Cold Noodles", price: 1100, facets: ["Noodles", "Cold"], featuredAsset: "noodles-cold.jpg" }), id: 'noodle-3' },
    { ...createMockProduct({ name: "Chili Oil", price: 850, facets: ["Condiment", "Spicy"], featuredAsset: "chili-oil.jpg" }), id: 'noodle-4' },
];

export const TeaShop: Story = {
    args: {
        products: teaProducts,
        storeId: 'tea-emporium',
        productNounPlural: 'Teas',
    },
};

export const NoodleShop: Story = {
    args: {
        products: noodleProducts,
        storeId: 'noodle-shop',
        productNounPlural: 'Products',
    },
};

export const EmptyState: Story = {
    args: {
        products: [],
        storeId: 'empty-store',
        productNounPlural: 'Items',
    },
};

export const SingleProduct: Story = {
    args: {
        products: [{ ...teaProduct, id: 'single-1' }],
        storeId: 'single-store',
        productNounPlural: 'Products',
    },
};
