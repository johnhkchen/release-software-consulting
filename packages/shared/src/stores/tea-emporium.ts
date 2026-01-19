import type { StoreContext } from '../types/store-context.js';

/**
 * Tea Emporium - Alternative Store Configuration
 *
 * This store exists to verify the platform abstraction works.
 * If tests pass with both noodle-shop AND tea-emporium configs,
 * the abstraction is proven complete.
 */
export const teaEmporiumContext: StoreContext = {
  // Identity
  storeName: "Tea Emporium",
  storeDescription: "a premium loose-leaf tea shop",
  storeTagline: "Discover your perfect brew",

  // Product terminology (used in AI prompts and UI)
  productCategory: "teas",
  productNoun: "tea",
  productNounPlural: "teas",

  // UI strings
  searchPlaceholder: "Find your perfect tea...",
  emptyCartMessage: "Your cart is empty. Time to explore our teas!",

  // Support configuration
  supportCategories: [
    "shipping",
    "returns",
    "product-info",
    "brewing-tips",
    "tea-selection",
  ],
  supportEmail: "support@teaemporium.com",

  // Feature flags
  features: {
    recipes: false,     // No recipes for tea shop
    chat: true,         // AI chat widget enabled
    reviews: true,      // Product reviews enabled
    wishlist: true,     // Wishlist enabled for tea collectors
  },
};

// Default export for convenience
export default teaEmporiumContext;
