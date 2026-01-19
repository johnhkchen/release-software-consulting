#!/usr/bin/env npx tsx
/**
 * AI Function Evaluation Runner
 *
 * Runs evaluation datasets against live AI functions and uploads
 * results to Langfuse for tracking.
 *
 * Usage:
 *   npx tsx evals/run-evals.ts
 *   npx tsx evals/run-evals.ts --dry-run
 *   npx tsx evals/run-evals.ts --dataset=product-qa
 *   npx tsx evals/run-evals.ts --api-url=http://localhost:3000
 *
 * Environment:
 *   LANGFUSE_PUBLIC_KEY - Langfuse public key
 *   LANGFUSE_SECRET_KEY - Langfuse secret key
 *   AI_SERVICE_URL      - AI service base URL (default: http://localhost:3000)
 */

import { parseArgs } from "node:util";
import { readFile, readdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { Langfuse } from "langfuse";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Types
interface EvalCase {
  id: string;
  name: string;
  category: string;
  input: {
    question?: string;
    query?: string;
    conversation?: Array<{ role: string; content: string }>;
  };
  expected: {
    answer_contains?: string[];
    answer_contains_any?: string[];
    answer_not_contains?: string[];
    query_contains?: string[];
    query_contains_any?: string[];
    query_not_contains?: string[];
    confidence?: string[];
    has_sources?: boolean;
    min_sources?: number;
    has_follow_up?: boolean;
    filters?: {
      category?: string;
      minPrice?: number;
      maxPrice?: number;
      inStock?: boolean;
    } | null;
    sort_by?: string;
  };
}

interface EvalDataset {
  name: string;
  description: string;
  function: string;
  version: string;
  cases: EvalCase[];
  metadata?: {
    created?: string;
    author?: string;
    tags?: string[];
  };
}

interface EvalResult {
  caseId: string;
  caseName: string;
  category: string;
  passed: boolean;
  assertions: Array<{
    name: string;
    passed: boolean;
    expected: unknown;
    actual: unknown;
  }>;
  error?: string;
  duration: number;
}

interface DatasetResult {
  dataset: string;
  function: string;
  passed: number;
  failed: number;
  total: number;
  passRate: number;
  results: EvalResult[];
  duration: number;
}

// Assertion functions
function assertContainsAll(text: string, required: string[]): boolean {
  const lower = text.toLowerCase();
  return required.every((r) => lower.includes(r.toLowerCase()));
}

function assertContainsAny(text: string, options: string[]): boolean {
  const lower = text.toLowerCase();
  return options.some((o) => lower.includes(o.toLowerCase()));
}

function assertNotContains(text: string, forbidden: string[]): boolean {
  const lower = text.toLowerCase();
  return !forbidden.some((f) => lower.includes(f.toLowerCase()));
}

// Run a single eval case
async function runCase(
  evalCase: EvalCase,
  functionName: string,
  apiUrl: string
): Promise<EvalResult> {
  const start = Date.now();
  const assertions: EvalResult["assertions"] = [];

  try {
    // Make API request based on function type
    let response: Response;
    let data: Record<string, unknown>;

    if (functionName === "ProductQA") {
      response = await fetch(`${apiUrl}/qa`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: evalCase.input.question,
          conversation: evalCase.input.conversation,
        }),
      });
      data = await response.json();
    } else if (functionName === "ProductSearch") {
      response = await fetch(`${apiUrl}/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: evalCase.input.query,
        }),
      });
      data = await response.json();
    } else {
      throw new Error(`Unknown function: ${functionName}`);
    }

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${JSON.stringify(data)}`);
    }

    // Run assertions based on expected values
    const expected = evalCase.expected;

    // Text assertions for QA
    if (expected.answer_contains && data.answer) {
      const passed = assertContainsAll(
        data.answer as string,
        expected.answer_contains
      );
      assertions.push({
        name: "answer_contains",
        passed,
        expected: expected.answer_contains,
        actual: data.answer,
      });
    }

    if (expected.answer_contains_any && data.answer) {
      const passed = assertContainsAny(
        data.answer as string,
        expected.answer_contains_any
      );
      assertions.push({
        name: "answer_contains_any",
        passed,
        expected: expected.answer_contains_any,
        actual: data.answer,
      });
    }

    if (expected.answer_not_contains && data.answer) {
      const passed = assertNotContains(
        data.answer as string,
        expected.answer_not_contains
      );
      assertions.push({
        name: "answer_not_contains",
        passed,
        expected: expected.answer_not_contains,
        actual: data.answer,
      });
    }

    // Text assertions for Search
    if (expected.query_contains && data.query) {
      const passed = assertContainsAll(
        data.query as string,
        expected.query_contains
      );
      assertions.push({
        name: "query_contains",
        passed,
        expected: expected.query_contains,
        actual: data.query,
      });
    }

    if (expected.query_contains_any && data.query) {
      const passed = assertContainsAny(
        data.query as string,
        expected.query_contains_any
      );
      assertions.push({
        name: "query_contains_any",
        passed,
        expected: expected.query_contains_any,
        actual: data.query,
      });
    }

    if (expected.query_not_contains && data.query) {
      const passed = assertNotContains(
        data.query as string,
        expected.query_not_contains
      );
      assertions.push({
        name: "query_not_contains",
        passed,
        expected: expected.query_not_contains,
        actual: data.query,
      });
    }

    // Confidence assertion
    if (expected.confidence && data.confidence) {
      const passed = expected.confidence.includes(data.confidence as string);
      assertions.push({
        name: "confidence",
        passed,
        expected: expected.confidence,
        actual: data.confidence,
      });
    }

    // Sources assertions
    if (expected.has_sources !== undefined) {
      const sources = data.sources as unknown[] | undefined;
      const hasSources = Array.isArray(sources) && sources.length > 0;
      assertions.push({
        name: "has_sources",
        passed: hasSources === expected.has_sources,
        expected: expected.has_sources,
        actual: hasSources,
      });
    }

    if (expected.min_sources !== undefined) {
      const sources = data.sources as unknown[] | undefined;
      const count = Array.isArray(sources) ? sources.length : 0;
      assertions.push({
        name: "min_sources",
        passed: count >= expected.min_sources,
        expected: expected.min_sources,
        actual: count,
      });
    }

    // Follow-up assertion
    if (expected.has_follow_up !== undefined) {
      const hasFollowUp = !!data.followUp;
      assertions.push({
        name: "has_follow_up",
        passed: hasFollowUp === expected.has_follow_up,
        expected: expected.has_follow_up,
        actual: hasFollowUp,
      });
    }

    // Filter assertions
    if (expected.filters !== undefined) {
      const filters = data.filters as Record<string, unknown> | null | undefined;

      if (expected.filters === null) {
        assertions.push({
          name: "filters",
          passed: !filters || Object.keys(filters).length === 0,
          expected: null,
          actual: filters,
        });
      } else {
        if (expected.filters.category !== undefined) {
          assertions.push({
            name: "filters.category",
            passed: filters?.category === expected.filters.category,
            expected: expected.filters.category,
            actual: filters?.category,
          });
        }
        if (expected.filters.minPrice !== undefined) {
          assertions.push({
            name: "filters.minPrice",
            passed: filters?.minPrice === expected.filters.minPrice,
            expected: expected.filters.minPrice,
            actual: filters?.minPrice,
          });
        }
        if (expected.filters.maxPrice !== undefined) {
          assertions.push({
            name: "filters.maxPrice",
            passed: filters?.maxPrice === expected.filters.maxPrice,
            expected: expected.filters.maxPrice,
            actual: filters?.maxPrice,
          });
        }
        if (expected.filters.inStock !== undefined) {
          assertions.push({
            name: "filters.inStock",
            passed: filters?.inStock === expected.filters.inStock,
            expected: expected.filters.inStock,
            actual: filters?.inStock,
          });
        }
      }
    }

    // Sort assertion
    if (expected.sort_by !== undefined) {
      assertions.push({
        name: "sort_by",
        passed: data.sortBy === expected.sort_by,
        expected: expected.sort_by,
        actual: data.sortBy,
      });
    }

    const allPassed = assertions.every((a) => a.passed);

    return {
      caseId: evalCase.id,
      caseName: evalCase.name,
      category: evalCase.category,
      passed: allPassed,
      assertions,
      duration: Date.now() - start,
    };
  } catch (error) {
    return {
      caseId: evalCase.id,
      caseName: evalCase.name,
      category: evalCase.category,
      passed: false,
      assertions,
      error: error instanceof Error ? error.message : String(error),
      duration: Date.now() - start,
    };
  }
}

// Run all cases in a dataset
async function runDataset(
  dataset: EvalDataset,
  apiUrl: string
): Promise<DatasetResult> {
  const start = Date.now();
  const results: EvalResult[] = [];

  for (const evalCase of dataset.cases) {
    const result = await runCase(evalCase, dataset.function, apiUrl);
    results.push(result);

    // Progress indicator
    const icon = result.passed ? "✓" : "✗";
    console.log(`  ${icon} ${evalCase.id}: ${evalCase.name}`);
  }

  const passed = results.filter((r) => r.passed).length;
  const failed = results.filter((r) => !r.passed).length;

  return {
    dataset: dataset.name,
    function: dataset.function,
    passed,
    failed,
    total: results.length,
    passRate: passed / results.length,
    results,
    duration: Date.now() - start,
  };
}

// Upload results to Langfuse
async function uploadToLangfuse(
  datasetResults: DatasetResult[],
  langfuse: Langfuse
): Promise<void> {
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const runId = `eval-run-${timestamp}`;

  const trace = langfuse.trace({
    id: runId,
    name: "ai-function-evals",
    metadata: {
      datasets: datasetResults.map((d) => d.dataset),
      totalCases: datasetResults.reduce((sum, d) => sum + d.total, 0),
      totalPassed: datasetResults.reduce((sum, d) => sum + d.passed, 0),
      totalFailed: datasetResults.reduce((sum, d) => sum + d.failed, 0),
    },
  });

  for (const datasetResult of datasetResults) {
    // Create a span for each dataset
    const datasetSpan = trace.span({
      name: datasetResult.dataset,
      metadata: {
        function: datasetResult.function,
        passRate: datasetResult.passRate,
        duration: datasetResult.duration,
      },
    });

    // Score each case
    for (const result of datasetResult.results) {
      trace.score({
        name: datasetResult.function,
        value: result.passed ? 1 : 0,
        comment: `${result.caseId}: ${result.caseName}`,
        dataType: "BOOLEAN" as const,
      });
    }

    datasetSpan.end();
  }

  await langfuse.flushAsync();
}

// Main
async function main() {
  const { values } = parseArgs({
    options: {
      "dry-run": { type: "boolean", default: false },
      dataset: { type: "string" },
      "api-url": { type: "string" },
    },
  });

  const dryRun = values["dry-run"] ?? false;
  const targetDataset = values.dataset;
  const apiUrl =
    values["api-url"] ??
    process.env.AI_SERVICE_URL ??
    "http://localhost:3000";

  console.log("AI Function Evaluation Runner");
  console.log(`API URL: ${apiUrl}`);
  console.log(`Dry run: ${dryRun}`);
  console.log("");

  // Load datasets
  const files = await readdir(__dirname);
  const datasetFiles = files.filter(
    (f) => f.endsWith(".json") && f !== "schema.json"
  );

  const datasets: EvalDataset[] = [];
  for (const file of datasetFiles) {
    const name = file.replace(".json", "");
    if (targetDataset && name !== targetDataset) {
      continue;
    }
    const content = await readFile(join(__dirname, file), "utf-8");
    datasets.push(JSON.parse(content));
  }

  if (datasets.length === 0) {
    console.log("No datasets found to run.");
    return;
  }

  console.log(`Running ${datasets.length} dataset(s)...`);
  console.log("");

  // Run evaluations
  const results: DatasetResult[] = [];
  for (const dataset of datasets) {
    console.log(`[${dataset.function}] ${dataset.name}`);
    const result = await runDataset(dataset, apiUrl);
    results.push(result);
    console.log(
      `  → ${result.passed}/${result.total} passed (${(result.passRate * 100).toFixed(1)}%)`
    );
    console.log("");
  }

  // Summary
  const totalCases = results.reduce((sum, r) => sum + r.total, 0);
  const totalPassed = results.reduce((sum, r) => sum + r.passed, 0);
  const totalFailed = results.reduce((sum, r) => sum + r.failed, 0);
  const overallRate = totalPassed / totalCases;

  console.log("═".repeat(50));
  console.log("Summary");
  console.log("─".repeat(50));
  console.log(`Total:  ${totalCases} cases`);
  console.log(`Passed: ${totalPassed}`);
  console.log(`Failed: ${totalFailed}`);
  console.log(`Rate:   ${(overallRate * 100).toFixed(1)}%`);
  console.log("");

  // Show failed cases
  const failedCases = results.flatMap((r) =>
    r.results.filter((c) => !c.passed)
  );
  if (failedCases.length > 0) {
    console.log("Failed Cases:");
    for (const failed of failedCases) {
      console.log(`  • ${failed.caseId}: ${failed.caseName}`);
      if (failed.error) {
        console.log(`    Error: ${failed.error}`);
      } else {
        const failedAssertions = failed.assertions.filter((a) => !a.passed);
        for (const assertion of failedAssertions) {
          console.log(`    ${assertion.name}: expected ${JSON.stringify(assertion.expected)}, got ${JSON.stringify(assertion.actual)}`);
        }
      }
    }
    console.log("");
  }

  // Upload to Langfuse
  if (!dryRun) {
    const publicKey = process.env.LANGFUSE_PUBLIC_KEY;
    const secretKey = process.env.LANGFUSE_SECRET_KEY;

    if (!publicKey || !secretKey) {
      console.log("Langfuse keys not configured - skipping upload.");
      console.log("Set LANGFUSE_PUBLIC_KEY and LANGFUSE_SECRET_KEY to enable.");
    } else {
      console.log("Uploading to Langfuse...");
      const langfuse = new Langfuse({
        publicKey,
        secretKey,
        baseUrl: process.env.LANGFUSE_BASE_URL ?? "https://cloud.langfuse.com",
      });

      await uploadToLangfuse(results, langfuse);
      await langfuse.shutdownAsync();

      console.log("Results uploaded to Langfuse.");
    }
  }

  // Exit with error code if any failed
  if (totalFailed > 0) {
    process.exit(1);
  }
}

main().catch((error) => {
  console.error("Eval failed:", error);
  process.exit(1);
});
