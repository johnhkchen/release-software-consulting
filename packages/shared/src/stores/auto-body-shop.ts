import type { StoreContext } from '../types/store-context.js';

/**
 * Precision Auto Body - Demo Store Configuration
 */
export const autoBodyShopContext: StoreContext = {
  // Identity
  storeName: "Precision Auto Body",
  storeDescription: "a professional auto body repair and paint shop",
  storeTagline: "Flawless repairs, lasting results",

  // Product terminology (used in AI prompts and UI)
  productCategory: "body services",
  productNoun: "body service",
  productNounPlural: "body services",

  // UI strings
  searchPlaceholder: "Find the repair service you need...",
  emptyCartMessage: "Your cart is empty. Browse our repair services!",

  // Support configuration
  supportCategories: [
    "estimates",
    "insurance",
    "service-info",
    "warranties",
    "scheduling",
  ],
  supportEmail: "support@warpmall.com",

  // Feature flags
  features: {
    recipes: false,
    chat: true,
    reviews: true,
    wishlist: false,
  },
};

export default autoBodyShopContext;
