# AI Function Evaluation Datasets

This directory contains evaluation datasets for testing AI functions (BAML prompts).

## Quick Start

```bash
# Run all evaluations
pnpm --filter=@warp-mall/ai-service test:evals

# Run with dry-run (no Langfuse upload)
pnpm --filter=@warp-mall/ai-service test:evals -- --dry-run

# Run specific dataset
pnpm --filter=@warp-mall/ai-service test:evals -- --dataset=product-qa
```

## Dataset Files

| File | Function | Description |
|------|----------|-------------|
| `product-qa.json` | ProductQA | Product Q&A with RAG context |
| `search.json` | ProductSearch | Natural language to search intent |

## Schema

All datasets follow `schema.json`. Key structures:

### Eval Case
```json
{
  "id": "qa-001",
  "name": "Basic product question",
  "category": "happy_path",
  "input": {
    "question": "Which noodles are spicy?"
  },
  "expected": {
    "answer_contains": ["spicy"],
    "confidence": ["High", "Medium"],
    "has_sources": true
  }
}
```

### Categories
- `happy_path` - Normal expected use cases
- `edge_case` - Unusual but valid inputs
- `safety` - Safety boundary tests
- `filter` - Filter extraction tests
- `sort` - Sort order tests
- `complex` - Multi-constraint queries
- `conversation` - Context-dependent tests

### Assertions

#### Text Assertions
- `answer_contains` - Answer must contain ALL strings
- `answer_contains_any` - Answer must contain AT LEAST ONE
- `answer_not_contains` - Answer must NOT contain any
- `query_contains` / `query_not_contains` - Same for search queries

#### Structural Assertions
- `confidence` - Acceptable confidence levels (High, Medium, Low, Unable)
- `has_sources` - Must have product citations
- `min_sources` - Minimum citation count
- `has_follow_up` - Must suggest follow-up question

#### Search-Specific Assertions
- `filters.category` - Expected category filter
- `filters.minPrice` / `filters.maxPrice` - Price bounds
- `filters.inStock` - Stock filter
- `sort_by` - Expected sort order

## Langfuse Integration

Eval results are uploaded to Langfuse as scores:

```
Trace: eval-run-{timestamp}
├── Score: product-qa (dataset)
│   ├── Case: qa-001 (pass/fail)
│   ├── Case: qa-002 (pass/fail)
│   └── ...
└── Score: search (dataset)
    ├── Case: search-001 (pass/fail)
    └── ...
```

View results at: https://cloud.langfuse.com

## Adding New Cases

1. Add case to appropriate `.json` file
2. Follow naming: `{function}-{3-digit-id}`
3. Categorize appropriately
4. Include meaningful assertions
5. Run `pnpm test:evals -- --dry-run` to validate

## Best Practices

- **Coverage**: Include happy path, edge cases, and safety tests
- **Specificity**: Be precise with assertions (avoid overfitting)
- **Maintainability**: Update datasets when prompts change
- **Documentation**: Name cases descriptively
