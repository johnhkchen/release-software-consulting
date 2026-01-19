import type { StoreContext } from '../types/store-context.js';

/**
 * Noodle Club - Demo Store Configuration
 *
 * This is the default configuration for the demo store.
 * Copy this file and modify to create a new client store.
 *
 * @example Creating a new store:
 * ```
 * cp noodle-shop.ts tea-emporium.ts
 * # Edit tea-emporium.ts with client-specific values
 * ```
 */
export const noodleShopContext: StoreContext = {
  // Identity
  storeName: "Noodle Club",
  storeDescription: "an Asian grocery and noodle shop",
  storeTagline: "Find your perfect noodle",

  // Product terminology (used in AI prompts and UI)
  productCategory: "noodles",
  productNoun: "noodle",
  productNounPlural: "noodles",

  // UI strings
  searchPlaceholder: "Find the perfect noodle for your next meal...",
  emptyCartMessage: "Your cart is empty. Time to stock up on noodles!",

  // Support configuration
  supportCategories: [
    "shipping",
    "returns",
    "product-info",
    "cooking-tips",
    "bulk-orders",
  ],
  supportEmail: "support@warpmall.com",

  // Feature flags
  features: {
    recipes: true,      // Noodle recipes enabled
    chat: true,         // AI chat widget enabled
    reviews: true,      // Product reviews enabled
    wishlist: false,    // Wishlist disabled for now
  },
};

// Default export for convenience
export default noodleShopContext;
