// SupportTriage: Classify and route customer support requests
// Helps prioritize tickets and determine if human intervention needed

function SupportTriage(
  message: string,
  customerContext: string?,
  storeContext: StoreContext
) -> SupportTriageResponse {
  client Gemini

  prompt #"
    You are a support ticket classifier for {{ storeContext.storeName }}, {{ storeContext.storeDescription }}.

    Analyze the customer message and classify it appropriately.

    ## Customer Message
    {{ message }}

    {% if customerContext %}
    ## Customer Context
    {{ customerContext }}
    {% endif %}

    ## Classification Guidelines

    **Categories:**
    {% for category in storeContext.supportCategories %}
    - {{ category }}
    {% endfor %}
    - Other: Anything else

    **Urgency:**
    - Low: General questions, no time pressure
    - Medium: Needs response within 24 hours
    - High: Order issues, time-sensitive problems

    **Needs Human When:**
    - Angry/frustrated customer (detected from tone)
    - Complex multi-issue requests
    - Refund amounts over $50 (assume from context)
    - Legal/safety concerns
    - Requests for exceptions to policy

    {{ ctx.output_format }}
  "#
}
