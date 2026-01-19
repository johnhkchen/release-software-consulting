import type { StoreContext } from '../types/store-context.js';
import { noodleShopContext } from './noodle-shop.js';
import { teaEmporiumContext } from './tea-emporium.js';
import { massageTherapistContext } from './massage-therapist.js';
import { autoBodyShopContext } from './auto-body-shop.js';
import { yogaStudioContext } from './yoga-studio.js';
import { petGroomingContext } from './pet-grooming.js';
import { lawnCareContext } from './lawn-care.js';
import { carWashContext } from './car-wash.js';

/**
 * All available store configurations.
 */
export const stores = {
  'noodle-shop': noodleShopContext,
  'tea-emporium': teaEmporiumContext,
  'massage-therapist': massageTherapistContext,
  'auto-body-shop': autoBodyShopContext,
  'yoga-studio': yogaStudioContext,
  'pet-grooming': petGroomingContext,
  'lawn-care': lawnCareContext,
  'car-wash': carWashContext,
} as const;

export type StoreName = keyof typeof stores;

/**
 * The active store configuration.
 *
 * Reads from STORE_CONFIG env var, defaults to noodle-shop.
 * For multi-tenant deployment, this would be loaded dynamically
 * based on domain or tenant ID.
 */
export const activeStore: StoreContext = getStoreConfig(
  process.env.STORE_CONFIG || 'noodle-shop'
);

// Re-export individual configs for direct access
export {
  noodleShopContext,
  teaEmporiumContext,
  massageTherapistContext,
  autoBodyShopContext,
  yogaStudioContext,
  petGroomingContext,
  lawnCareContext,
  carWashContext,
};

/**
 * Type-safe config loader.
 *
 * @example
 * ```
 * const store = getStoreConfig(process.env.STORE_CONFIG || 'noodle-shop');
 * ```
 */
export function getStoreConfig(storeId: string): StoreContext {
  const config = stores[storeId as StoreName];
  if (!config) {
    throw new Error(`Unknown store: ${storeId}. Available: ${Object.keys(stores).join(', ')}`);
  }
  return config;
}
