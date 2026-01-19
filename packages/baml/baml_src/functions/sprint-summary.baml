// SprintSummary: Generate Discord-friendly sprint completion summaries
// Used by `just cep-complete` to summarize CEP work for notifications

class SprintSummaryResult {
  emoji string @description("Status emoji: 🟢 complete, 🟡 partial, 🔴 blocked")
  title string @description("CEP ID and title, e.g. 'CEP-016: Diagnostic Clarity'")
  summary string @description("2-3 sentence overview of what was delivered")
  deliverables string[] @description("Key items delivered (max 5 bullet points)")
  remaining string? @description("What's left to do, if incomplete. Null if complete.")
  formatted_message string @description("Ready-to-post Discord message, under 500 chars")
}

function SprintSummary(sprint_data: string) -> SprintSummaryResult {
  client Gemini

  prompt #"
    Generate a Discord-friendly sprint completion summary.

    ## Sprint Data (JSON)
    {{ sprint_data }}

    ## Guidelines

    1. **Status Emoji**
       - 🟢 if status is "complete" and all success criteria checked (OR if isArchived OR isCompleting is true)
       - 🟡 if status is "in_progress" or some criteria unchecked (unless isArchived OR isCompleting is true)
       - 🔴 if status is "blocked"

    2. **Title Line**
       Format: **{emoji} {cepId}: {title}**
       Example: **🟢 CEP-016: Diagnostic Clarity**

    3. **Summary**
       - 2-3 sentences describing what was accomplished
       - Focus on the "why" and impact, not just listing changes
       - Use past tense for complete sprints

    4. **Deliverables**
       - Extract from tickets and success criteria
       - Max 5 bullet points
       - Start each with a verb (Added, Fixed, Implemented, etc.)
       - Be specific but concise

    5. **Remaining** (only if incomplete)
       - Brief note on what's left
       - Null/empty if sprint is complete OR if isArchived OR isCompleting is true
       - IGNORE any tasks related to "completion", "archiving", or "cleanup" if isCompleting is true

    6. **Formatted Message**
       - Combine all elements into a Discord-ready message
       - Use markdown formatting (**, •, etc.)
       - MUST be under 500 characters total
       - MUST be under 500 characters total

    ## Example Output

    ```
    🟢 **CEP-016: Diagnostic Clarity**

    Fixed misleading health check diagnostics. `just smoke` now accurately reports service status.

    • Fixed AI Service startup with @hono/node-server
    • Health checks distinguish local vs cloud services
    • Added Weaviate, Langfuse, Turso checks

    ```

    {{ ctx.output_format }}
  "#
}
