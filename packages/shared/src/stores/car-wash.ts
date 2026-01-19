import type { StoreContext } from '../types/store-context.js';

/**
 * Shine On Auto Spa - Demo Store Configuration
 */
export const carWashContext: StoreContext = {
  // Identity
  storeName: "Shine On Auto Spa",
  storeDescription: "a premium car wash and detailing center",
  storeTagline: "Gleaming clean, every time",

  // Product terminology (used in AI prompts and UI)
  productCategory: "wash packages",
  productNoun: "wash package",
  productNounPlural: "wash packages",

  // UI strings
  searchPlaceholder: "Find the perfect wash or detail package...",
  emptyCartMessage: "Your cart is empty. Get your car sparkling!",

  // Support configuration
  supportCategories: [
    "packages",
    "memberships",
    "service-info",
    "add-ons",
    "special-vehicles",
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

export default carWashContext;
