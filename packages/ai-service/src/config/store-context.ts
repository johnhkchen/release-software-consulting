/**
 * Store context configuration for the AI service.
 *
 * Re-exports the active store from the shared package.
 */
export { activeStore as defaultStoreContext, noodleShopContext, getStoreConfig } from '@warp-mall/shared/stores';
export type { StoreContext } from '@warp-mall/shared';
