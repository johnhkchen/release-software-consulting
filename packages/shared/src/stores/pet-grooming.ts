import type { StoreContext } from '../types/store-context.js';

/**
 * Pampered Paws Grooming - Demo Store Configuration
 */
export const petGroomingContext: StoreContext = {
  // Identity
  storeName: "Pampered Paws Grooming",
  storeDescription: "a full-service pet grooming and spa",
  storeTagline: "Where every pet gets the royal treatment",

  // Product terminology (used in AI prompts and UI)
  productCategory: "grooming services",
  productNoun: "grooming service",
  productNounPlural: "grooming services",

  // UI strings
  searchPlaceholder: "Find the perfect grooming service for your pet...",
  emptyCartMessage: "Your cart is empty. Time to pamper your pet!",

  // Support configuration
  supportCategories: [
    "breed-specific",
    "add-ons",
    "first-visit",
    "retail",
    "special-needs",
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

export default petGroomingContext;
