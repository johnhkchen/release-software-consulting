import type { StoreContext } from '../types/store-context.js';

/**
 * GreenScape Lawn Care - Demo Store Configuration
 */
export const lawnCareContext: StoreContext = {
  // Identity
  storeName: "GreenScape Lawn Care",
  storeDescription: "professional lawn maintenance and landscaping services",
  storeTagline: "Your lawn, perfected",

  // Product terminology (used in AI prompts and UI)
  productCategory: "lawn services",
  productNoun: "lawn service",
  productNounPlural: "lawn services",

  // UI strings
  searchPlaceholder: "Find the lawn care service you need...",
  emptyCartMessage: "Your cart is empty. Browse our services!",

  // Support configuration
  supportCategories: [
    "scheduling",
    "seasonal",
    "service-info",
    "landscaping",
    "estimates",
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

export default lawnCareContext;
