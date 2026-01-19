// GenerateProductImagePrompt: Transform product metadata into image generation prompts
// Used to create prompts for Nano Banana (preview) and Adobe Firefly (final asset)

function GenerateProductImagePrompt(
  product: ProductImageContext
) -> ImageGenerationPrompt {
  client Gemini

  prompt #"
    You are an expert at crafting prompts for AI image generation models.

    Create a detailed image generation prompt for this product:

    Product: {{ product.name }}
    Description: {{ product.description }}
    Category: {{ product.category }}
    Style: {{ product.style }}
    {% if product.attributes %}
    Additional attributes:
    {% for key, value in product.attributes %}
    - {{ key }}: {{ value }}
    {% endfor %}
    {% endif %}

    Guidelines:
    - Focus on the product as the hero of the image
    - Use appropriate backgrounds for the category:
      - Food/tea/coffee: kitchen, zen garden, cozy cafe setting
      - Services: clean professional environment
      - Retail: minimal studio backdrop
    - Include lighting that enhances the product's appeal
    - Match the requested style:
      - Realistic: photorealistic, high detail, professional photography
      - ThreeDRender: clean 3D render, soft shadows, product visualization
      - FlatArt: vector-style, bold colors, minimal shadows
      - Watercolor: soft edges, artistic, hand-painted feel
    - Keep the full_prompt concise but descriptive (50-100 words)
    - The negative_prompt should exclude: text, watermarks, logos, hands, people (unless relevant), blurry, low quality

    {{ ctx.output_format }}
  "#
}

// Test cases for GenerateProductImagePrompt
test TestTeaProduct {
  functions [GenerateProductImagePrompt]
  args {
    product {
      name "Dragon Well Green Tea"
      description "Premium Chinese green tea with chestnut notes and a smooth, sweet finish"
      category "tea"
      style Realistic
      attributes {
        origin "Hangzhou, China"
        grade "Premium"
        harvest "Spring 2024"
      }
    }
  }
}

test TestNoodleProduct {
  functions [GenerateProductImagePrompt]
  args {
    product {
      name "Spicy Szechuan Dan Dan Noodles"
      description "Traditional Szechuan noodles with peanut sauce, chili oil, and minced pork"
      category "food"
      style ThreeDRender
      attributes {
        spiceLevel "Medium-Hot"
        servingSize "Single"
      }
    }
  }
}
