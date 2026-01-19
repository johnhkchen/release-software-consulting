/**
 * StoreContext represents all configuration needed to customize
 * the platform for a specific client/store.
 *
 * Clients provide this config; they never modify system code.
 *
 * @example
 * ```typescript
 * import { noodleShopContext } from '@/config/stores/noodle-shop';
 * const answer = await ProductQA(question, products, noodleShopContext);
 * ```
 */
export interface StoreContext {
  /** Store display name (e.g., "Warp Mall", "Tea Emporium") */
  storeName: string;

  /** Brief description for AI prompts (e.g., "an Asian grocery and noodle shop") */
  storeDescription: string;

  /** Optional tagline for UI (e.g., "Find your perfect noodle") */
  storeTagline?: string;

  /** Primary product category (e.g., "noodles", "tea", "shoes") */
  productCategory: string;

  /** Singular product noun (e.g., "noodle", "tea", "shoe") */
  productNoun: string;

  /** Plural product noun (e.g., "noodles", "teas", "shoes") */
  productNounPlural: string;

  /** Search bar placeholder text (e.g., "Find the perfect noodle...") */
  searchPlaceholder: string;

  /** Empty cart message for UI */
  emptyCartMessage?: string;

  /** Support ticket categories for triage (e.g., ["shipping", "returns", "product-info"]) */
  supportCategories: string[];

  /** Support email address */
  supportEmail?: string;

  /** Feature flags for optional functionality */
  features: StoreFeatures;
}

/**
 * Feature flags to enable/disable store functionality.
 */
export interface StoreFeatures {
  /** Enable recipe suggestions (food-related stores) */
  recipes: boolean;

  /** Enable chat widget */
  chat: boolean;

  /** Enable product reviews */
  reviews: boolean;

  /** Enable wishlist functionality */
  wishlist: boolean;
}

/**
 * Default features for new stores.
 * Most features disabled by default; enable based on store type.
 */
export const defaultFeatures: StoreFeatures = {
  recipes: false,
  chat: true,
  reviews: true,
  wishlist: false,
};

/**
 * Creates a StoreContext with defaults filled in.
 * Use this when creating new store configurations.
 */
export function createStoreContext(
  partial: Partial<StoreContext> & Pick<StoreContext, 'storeName' | 'storeDescription' | 'productCategory' | 'productNoun' | 'productNounPlural'>
): StoreContext {
  return {
    searchPlaceholder: `Search for ${partial.productNounPlural}...`,
    emptyCartMessage: 'Your cart is empty',
    supportCategories: ['shipping', 'returns', 'product-info'],
    features: defaultFeatures,
    ...partial,
  };
}
