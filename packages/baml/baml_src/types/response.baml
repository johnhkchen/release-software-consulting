// Response types for AI functions

class ProductQAResponse {
  answer string @description("Clear, helpful answer to the question")
  sources ProductReference[] @description("Products cited in the answer")
  followUp string? @description("Suggested follow-up question")
  confidence ConfidenceLevel
}

enum ConfidenceLevel {
  High @description("Answer is well-supported by product data")
  Medium @description("Answer is partially supported, some inference")
  Low @description("Limited data available, answer is best-effort")
  Unable @description("Cannot answer - outside scope or harmful")
}

class SupportTriageResponse {
  category SupportCategory
  urgency SupportUrgency
  summary string @description("Brief summary of the issue")
  suggestedAction string @description("Recommended next step")
  needsHuman bool @description("True if human agent should handle")
}

class RecipeSuggestionResponse {
  recipes Recipe[]
  explanation string @description("Why these recipes were suggested")
}

class Recipe {
  name string
  description string
  products ProductReference[] @description("Products from catalog for this recipe")
  difficulty DifficultyLevel
  prepTime string @description("e.g. '30 minutes'")
}

enum DifficultyLevel {
  Easy
  Medium
  Hard
}
