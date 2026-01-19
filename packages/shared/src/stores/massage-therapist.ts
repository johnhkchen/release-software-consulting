import type { StoreContext } from '../types/store-context.js';

/**
 * Serenity Massage & Wellness - Demo Store Configuration
 */
export const massageTherapistContext: StoreContext = {
  // Identity
  storeName: "Serenity Massage & Wellness",
  storeDescription: "a therapeutic massage and wellness studio",
  storeTagline: "Restore your body and mind",

  // Product terminology (used in AI prompts and UI)
  productCategory: "massages",
  productNoun: "massage",
  productNounPlural: "massages",

  // UI strings
  searchPlaceholder: "Find the perfect massage for relaxation and recovery...",
  emptyCartMessage: "Your cart is empty. Time to book some self-care!",

  // Support configuration
  supportCategories: [
    "booking",
    "gift-certificates",
    "service-info",
    "wellness-tips",
    "cancellations",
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

export default massageTherapistContext;
