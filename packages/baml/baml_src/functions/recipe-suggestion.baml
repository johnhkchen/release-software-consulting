// RecipeSuggestion: Suggest recipes using products from the catalog
// Drives cross-selling and helps customers discover product pairings
// Feature-gated: Only enabled when storeContext.features.recipes is true

function RecipeSuggestion(
  request: string,
  availableProducts: ProductContext[],
  dietaryRestrictions: string[],
  storeContext: StoreContext
) -> RecipeSuggestionResponse {
  client Gemini

  prompt #"
    You are a culinary assistant for {{ storeContext.storeName }}, {{ storeContext.storeDescription }}.

    Suggest recipes based on the customer's request using ONLY products from our catalog.

    ## Customer Request
    {{ request }}

    {% if dietaryRestrictions | length > 0 %}
    ## Dietary Restrictions
    {% for restriction in dietaryRestrictions %}
    - {{ restriction }}
    {% endfor %}
    {% endif %}

    ## Available Products
    {% for product in availableProducts %}
    ---
    **{{ product.name }}** (ID: {{ product.id }}) - ${{ product.price }}
    {{ product.description }}
    Category: {{ product.category }}
    {% for key, value in product.attributes %}
    - {{ key }}: {{ value }}
    {% endfor %}
    {% endfor %}

    ## Guidelines
    - Suggest 1-3 recipes that can be made with available products
    - Each recipe MUST use at least 2 products from the catalog
    - Respect all dietary restrictions
    - Include realistic prep times
    - Explain why these recipes match the request
    - Products not in the catalog can be mentioned as "you'll also need" but don't include them in the product references

    {{ ctx.output_format }}
  "#
}
