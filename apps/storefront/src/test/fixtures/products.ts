/**
 * Shared mock data fixtures for testing.
 *
 * Uses factory functions to generate context-appropriate test data.
 * Import from factory.ts for custom contexts.
 */
import {
  createMockProducts,
  createMockCategories,
  createMockSearchResults,
  testStoreContext,
  type MockProduct,
  type MockSearchResult,
} from './factory';

// Re-export types and factory functions
export type { MockProduct, MockSearchResult };
export {
  createMockProducts,
  createMockCategories,
  createMockSearchResults,
  testStoreContext,
};

// Legacy exports for backward compatibility
// Use factory functions for new tests

/** Default mock products using generic test context */
export const mockProducts: MockProduct[] = createMockProducts(testStoreContext);

/** Default mock search results using generic test context */
export const mockSearchResults: MockSearchResult[] = createMockSearchResults(testStoreContext);

/** Empty search results fixture */
export const emptySearchResults = { results: [] };

/** Default mock categories using generic test context */
export const mockCategories: string[] = createMockCategories(testStoreContext);
