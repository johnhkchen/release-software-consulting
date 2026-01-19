// Query types for search and chat

class Message {
  role MessageRole
  content string
}

enum MessageRole {
  User
  Assistant
  System
}

// Parsed search intent from natural language
class SearchIntent {
  query string @description("Cleaned search query for vector search")
  filters SearchFilters?
  sortBy SortOption?
}

class SearchFilters {
  category string?
  minPrice float?
  maxPrice float?
  inStock bool?
  attributes map<string, string>?
}

enum SortOption {
  Relevance
  PriceAsc
  PriceDesc
  Newest
}

// Support ticket classification
enum SupportCategory {
  OrderStatus @description("Questions about order tracking, delivery")
  Returns @description("Return requests, refund inquiries")
  ProductIssue @description("Damaged items, quality concerns")
  ProductQuestion @description("Questions about product details, usage")
  Account @description("Account settings, password reset")
  Other @description("Anything that doesn't fit above categories")
}

enum SupportUrgency {
  Low @description("General questions, no time pressure")
  Medium @description("Needs response within 24 hours")
  High @description("Urgent issue affecting order or account")
}
