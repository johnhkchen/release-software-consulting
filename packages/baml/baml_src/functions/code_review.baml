// CodeReview: AI-native code review for pull requests
// Used by Dagger CI pipeline to review diffs and post PR comments

class ReviewResult {
  summary string @description("Brief summary of the review findings")
  issues Issue[] @description("List of issues found in the code")
  suggestions Suggestion[] @description("Improvement suggestions")
  approve bool @description("Whether the PR should be approved")
}

class Issue {
  severity IssueSeverity
  file string @description("File path where the issue was found")
  line int? @description("Line number if applicable")
  message string @description("Description of the issue")
}

enum IssueSeverity {
  Critical @description("Must be fixed before merge - security, data loss, breaking changes")
  Warning @description("Should be addressed - bugs, performance, maintainability")
  Info @description("Nice to have - style, documentation, minor improvements")
}

class Suggestion {
  file string @description("File path for the suggestion")
  line int? @description("Line number if applicable")
  current string? @description("Current code snippet")
  proposed string @description("Suggested improvement")
  rationale string @description("Why this change is recommended")
}

function CodeReview(diff: string, context: string) -> ReviewResult {
  client GeminiPro

  prompt #"
    You are an expert code reviewer.

    Review the following code diff and provide structured feedback.

    ## Repository Context
    {{ context }}

    ## Code Diff
    ```diff
    {{ diff }}
    ```

    ## Review Guidelines

    ### Critical Issues (must block merge)
    - Security vulnerabilities (XSS, SQL injection, command injection, secrets in code)
    - Data integrity issues (race conditions, data loss potential)
    - Breaking changes without migration path
    - Missing error handling for critical paths

    ### Warnings (should address)
    - Performance issues (N+1 queries, unnecessary re-renders)
    - Missing tests for new functionality
    - Type safety issues
    - Incorrect error handling

    ### Info (nice to have)
    - Code style inconsistencies
    - Missing documentation for complex logic
    - Opportunities for refactoring

    ### Approval Criteria
    - Approve if: No critical issues and warnings are minor
    - Request changes if: Any critical issues or significant warnings

    Be concise but thorough. Focus on substantive issues, not nitpicks.
    For each issue, provide the file and line number when possible.

    {{ ctx.output_format }}
  "#
}
