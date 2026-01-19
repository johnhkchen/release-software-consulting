// LLM Client Configuration
// Uses Gemini as the primary LLM (BYOK model)

// Primary client for general tasks (Q&A, search, etc.)
client<llm> Gemini {
  provider google-ai
  retry_policy Exponential
  options {
    model "gemini-2.5-flash"
    api_key env.GOOGLE_API_KEY
  }
}

// Pro client for code review and complex reasoning
client<llm> GeminiPro {
  provider google-ai
  retry_policy Exponential
  options {
    model "gemini-2.5-pro"
    api_key env.GOOGLE_API_KEY
  }
}

// Retry policy for handling 429 Resource Exhausted errors
// Uses exponential backoff: 1s -> 2s -> 4s -> 8s -> 16s
retry_policy Exponential {
  max_retries 5
  strategy {
    type exponential_backoff
    delay_ms 1000
    multiplier 2
    max_delay_ms 30000
  }
}
