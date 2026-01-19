/**
 * Test fixture factories for generating mock data.
 * Uses StoreContext to generate appropriate test data for any store type.
 */

/**
 * Store context type for test fixtures.
 * Mirrors @warp-mall/shared StoreContext for test independence.
 */
export interface StoreContext {
  storeName: string;
  storeDescription: string;
  productCategory: string;
  productNoun: string;
  productNounPlural: string;
  searchPlaceholder: string;
  supportCategories: string[];
  features: StoreFeatures;
}

export interface StoreFeatures {
  recipes: boolean;
  chat: boolean;
  reviews: boolean;
  wishlist: boolean;
}

export interface MockProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  inStock: boolean;
}

export interface MockSearchResult {
  id: string;
  name: string;
  score: number;
}

export interface MockSearchResponse {
  query: string;
  filters: { category?: string } | null;
  sortBy: string | null;
  products: Array<{
    id: string;
    name: string;
    description: string;
    price: number;
    category: string;
  }>;
  count: number;
}

/**
 * Default test context using generic terminology.
 * Use this for tests that should work with any store type.
 */
export const testStoreContext: StoreContext = {
  storeName: "Test Store",
  storeDescription: "a test store",
  productCategory: "products",
  productNoun: "product",
  productNounPlural: "products",
  searchPlaceholder: "Search products...",
  supportCategories: ["general", "shipping", "returns"],
  features: {
    recipes: false,
    chat: true,
    reviews: true,
    wishlist: false,
  },
};

/**
 * Noodle shop context for demo-specific tests.
 */
export const noodleShopContext: StoreContext = {
  storeName: "Warp Mall",
  storeDescription: "an Asian grocery and noodle shop",
  productCategory: "noodles",
  productNoun: "noodle",
  productNounPlural: "noodles",
  searchPlaceholder: "Find the perfect noodle...",
  supportCategories: ["shipping", "returns", "product-info", "cooking-tips"],
  features: {
    recipes: true,
    chat: true,
    reviews: true,
    wishlist: false,
  },
};

/**
 * Create mock products based on store context.
 */
export function createMockProducts(
  context: StoreContext = testStoreContext,
  count: number = 3
): MockProduct[] {
  return Array.from({ length: count }, (_, i) => ({
    id: String(i + 1),
    name: `${capitalize(context.productNoun)} ${i + 1}`,
    description: `A great ${context.productNoun} for testing purposes.`,
    price: Number(((i + 1) * 9.99).toFixed(2)),
    imageUrl: `/images/products/${context.productNoun}-${i + 1}.jpg`,
    category: context.productCategory,
    inStock: i % 3 !== 2, // Every 3rd product is out of stock
  }));
}

/**
 * Create mock categories based on store context.
 */
export function createMockCategories(
  context: StoreContext = testStoreContext
): string[] {
  return [context.productCategory, 'accessories', 'sale', 'new-arrivals'];
}

/**
 * Create mock search results based on store context.
 */
export function createMockSearchResults(
  context: StoreContext = testStoreContext,
  count: number = 2
): MockSearchResult[] {
  return Array.from({ length: count }, (_, i) => ({
    id: String(i + 1),
    name: `${capitalize(context.productNoun)} ${i + 1}`,
    score: Number((0.95 - i * 0.1).toFixed(2)),
  }));
}

/**
 * Create mock search API response.
 */
export function createMockSearchResponse(
  context: StoreContext = testStoreContext,
  query: string = 'test',
  count: number = 2
): MockSearchResponse {
  const products = createMockProducts(context, count).map(p => ({
    id: p.id,
    name: p.name,
    description: p.description,
    price: p.price,
    category: p.category,
  }));

  return {
    query,
    filters: null,
    sortBy: null,
    products,
    count: products.length,
  };
}

/**
 * Create empty search response.
 */
export function createEmptySearchResponse(query: string = 'nonexistent'): MockSearchResponse {
  return {
    query,
    filters: null,
    sortBy: null,
    products: [],
    count: 0,
  };
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
