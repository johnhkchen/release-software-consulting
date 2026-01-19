// CEPAnalysis: Analyze CEP execution traces for self-improvement
// Used by scripts/analyze-cep-trace.ts to generate retrospectives

class CEPAnalysisResult {
  estimation_analysis string @description("Analysis of whether the ticket count was appropriate")
  granularity_analysis string @description("Assessment of whether tickets were too big or too small")
  blocker_patterns string @description("Patterns identified in blockers that caused delays")
  velocity_assessment string @description("Analysis of tickets/day rate and agent efficiency")
  learnings string[] @description("Key lessons learned during implementation")
  prompt_improvements string[] @description("Suggested improvements to CLAUDE.md or process")
  recommendations string[] @description("Actionable recommendations for future CEPs")
}

function CEPAnalysis(trace_json: string, cep_id: string, cep_title: string) -> CEPAnalysisResult {
  client GeminiPro

  prompt #"
    You are an expert software project analyst reviewing the execution trace of a CEP (Change Enhancement Proposal) implementation.

    ## CEP Details
    - ID: {{ cep_id }}
    - Title: {{ cep_title }}

    ## Trace Data
    ```json
    {{ trace_json }}
    ```

    ## Analysis Requirements

    Analyze this CEP execution trace and answer the following questions:

    ### 1. Estimation Accuracy
    Was the ticket count appropriate for the scope of work? Consider:
    - Did any tickets get cancelled?
    - Were there scope changes mid-sprint?
    - Did the actual work match the planned work?

    ### 2. Granularity Assessment
    Were tickets sized appropriately? Consider:
    - Average tasks per ticket (aim for 3-8 tasks per ticket)
    - Were any tickets too large and could have been split?
    - Were any tickets too small and could have been combined?

    ### 3. Blocker Patterns
    What patterns caused delays? Consider:
    - Technology incompatibilities
    - Missing documentation or context
    - Unclear requirements
    - Dependency issues

    ### 4. Velocity Assessment
    What was the efficiency of execution? Consider:
    - Agent sessions per ticket (ideal: 1-2 per ticket)
    - Completed vs cancelled tickets
    - Total tasks completed

    ### 5. Learnings
    Extract 3-5 key lessons learned that should be documented.

    ### 6. Prompt Improvements
    Suggest 2-4 specific improvements to CLAUDE.md that would help future implementations:
    - Be specific and actionable
    - Focus on what would have prevented blockers
    - Consider documentation gaps discovered during implementation

    ### 7. Recommendations
    Provide 2-4 actionable recommendations for future CEP planning and execution.

    {{ ctx.output_format }}
  "#
}
