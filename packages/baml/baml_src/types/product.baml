// Product types for AI functions
// Mirrors @warp-mall/shared types for LLM context

class Product {
  id string
  name string
  description string
  slug string
  categoryId string
  images string[]
  variants ProductVariant[]
  metadata map<string, string>
}

class ProductVariant {
  id string
  productId string
  sku string
  name string
  price float
  compareAtPrice float?
  inventory int
  options map<string, string>
}

class ProductCategory {
  id string
  name string
  slug string
  description string?
  parentId string?
}

// Simplified product for LLM context (reduces token usage)
class ProductContext {
  id string
  name string
  description string
  category string
  price float
  variants string[]
  attributes map<string, string>
}

// Product reference for citations
class ProductReference {
  productId string
  productName string
  relevance string @description("Why this product is relevant to the answer")
}
