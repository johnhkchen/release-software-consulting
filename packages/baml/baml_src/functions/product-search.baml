// ProductSearch: Parse natural language into structured search intent
// Used to interpret user queries before Weaviate vector search

function ProductSearch(
  userQuery: string,
  storeContext: StoreContext
) -> SearchIntent {
  client Gemini

  prompt #"
    You are a search query parser for {{ storeContext.storeName }}, {{ storeContext.storeDescription }}.

    Parse the user's natural language query into a structured search intent.
    Extract:
    - A clean search query optimized for semantic search
    - Any explicit filters (category, price range, stock status)
    - Preferred sort order if mentioned

    User query: {{ userQuery }}

    Guidelines:
    - Remove filler words but keep product-specific terms
    - Infer category from context when relevant to {{ storeContext.productCategory }}
    - Parse price mentions (e.g., "under $10" -> maxPrice: 10)
    - "in stock" or "available" -> inStock: true
    - Default sort is relevance unless user specifies otherwise

    {{ ctx.output_format }}
  "#
}
