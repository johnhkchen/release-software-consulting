/**
 * E2E test mock data fixtures.
 *
 * Uses factory functions from src/test/fixtures for consistency.
 */
import {
  createMockSearchResponse,
  createEmptySearchResponse,
  testStoreContext,
  noodleShopContext,
} from '../../src/test/fixtures/factory';

// Generic test mock data
export const mockSearchResponse = createMockSearchResponse(testStoreContext, 'test');
export const emptySearchResponse = createEmptySearchResponse('nonexistent');

// Noodle shop specific mock data (for demo-specific tests)
export const noodleSearchResponse = createMockSearchResponse(noodleShopContext, 'spicy', 2);

// Re-export contexts for test customization
export { testStoreContext, noodleShopContext };
export { createMockSearchResponse, createEmptySearchResponse };
