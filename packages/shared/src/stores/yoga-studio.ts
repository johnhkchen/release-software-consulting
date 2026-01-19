import type { StoreContext } from '../types/store-context.js';

/**
 * Harmony Flow Yoga - Demo Store Configuration
 */
export const yogaStudioContext: StoreContext = {
  // Identity
  storeName: "Harmony Flow Yoga",
  storeDescription: "a welcoming yoga and wellness studio",
  storeTagline: "Find your balance",

  // Product terminology (used in AI prompts and UI)
  productCategory: "classes",
  productNoun: "class",
  productNounPlural: "classes",

  // UI strings
  searchPlaceholder: "Find your perfect yoga class or package...",
  emptyCartMessage: "Your cart is empty. Start your wellness journey!",

  // Support configuration
  supportCategories: [
    "class-info",
    "packages",
    "beginners",
    "retail",
    "memberships",
  ],
  supportEmail: "support@warpmall.com",

  // Feature flags
  features: {
    recipes: false,
    chat: true,
    reviews: true,
    wishlist: true, // Enable wishlist for favoriting classes
  },
};

export default yogaStudioContext;
