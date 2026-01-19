// Image generation types for AI-powered catalog visuals
// Used by GenerateProductImagePrompt to create prompts for image models

class ProductImageContext {
  name string
  description string
  category string
  style ImageStyle
  attributes map<string, string>
}

enum ImageStyle {
  Realistic
  ThreeDRender
  FlatArt
  Watercolor
}

class ImageGenerationPrompt {
  subject string @description("Main subject of the image")
  lighting string @description("Lighting style: natural, studio, dramatic, soft")
  composition string @description("Framing and layout guidance")
  style_notes string @description("Visual style details")
  negative_prompt string @description("What to avoid in the image")
  full_prompt string @description("Complete prompt for the image model, ~50-100 words")
}
