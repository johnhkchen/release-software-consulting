// StoreContext: Configuration for store-agnostic AI functions
// Mirrors @warp-mall/shared StoreContext type

class StoreContext {
  storeName string @description("Store display name (e.g., 'Warp Mall')")
  storeDescription string @description("Brief description (e.g., 'an Asian grocery and noodle shop')")
  productCategory string @description("Primary product category (e.g., 'noodles', 'tea')")
  productNoun string @description("Singular product noun (e.g., 'noodle')")
  productNounPlural string @description("Plural product noun (e.g., 'noodles')")
  supportCategories string[] @description("Valid support ticket categories")
  features StoreFeatures @description("Feature flags for optional functionality")
}

class StoreFeatures {
  recipes bool @description("Enable recipe suggestions")
  chat bool @description("Enable chat widget")
  reviews bool @description("Enable product reviews")
  wishlist bool @description("Enable wishlist")
}
