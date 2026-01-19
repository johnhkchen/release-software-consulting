/**
 * Cart Store
 *
 * Manages shopping cart state using nanostores.
 * Syncs with Vendure's order system for persistence.
 */

import { atom, computed } from 'nanostores';
import { createCartClient, type Order, type OrderLine } from '../lib/vendure';

// Re-export types for use in components
export type { Order, OrderLine } from '../lib/vendure';

// ============================================================================
// State
// ============================================================================

/** The current cart/order from Vendure */
export const $cart = atom<Order | null>(null);

/** Loading state for cart operations */
export const $isLoading = atom(false);

/** Error message from last operation */
export const $error = atom<string | null>(null);

/** Whether the cart drawer is open */
export const $isCartOpen = atom(false);

// ============================================================================
// Derived State
// ============================================================================

/** Total number of items in cart */
export const $cartCount = computed($cart, (cart) =>
  cart?.lines.reduce((sum, line) => sum + line.quantity, 0) ?? 0
);

/** Cart total with tax */
export const $cartTotal = computed($cart, (cart) => cart?.totalWithTax ?? 0);

/** Cart subtotal with tax */
export const $cartSubtotal = computed($cart, (cart) => cart?.subTotalWithTax ?? 0);

/** Whether cart is empty */
export const $isCartEmpty = computed($cartCount, (count) => count === 0);

/** Cart items for display */
export const $cartItems = computed($cart, (cart) => cart?.lines ?? []);

// ============================================================================
// Actions
// ============================================================================

/** Current channel token (set via setChannel) */
let currentChannel: string | undefined = undefined;

/** Map of channel-scoped cart clients */
const cartClients = new Map<string, ReturnType<typeof createCartClient>>();

/** Get or create the cart client for the current channel (client-side only) */
function getClient() {
  if (typeof window === 'undefined') return null;

  const cacheKey = currentChannel || '__default__';

  if (!cartClients.has(cacheKey)) {
    cartClients.set(cacheKey, createCartClient(currentChannel));
  }

  return cartClients.get(cacheKey)!;
}

/** Set the current channel for cart operations */
export function setChannel(channelToken: string | undefined) {
  if (currentChannel !== channelToken) {
    currentChannel = channelToken;
    // Reset cart state when switching channels
    $cart.set(null);
    $error.set(null);
  }
}

/** Get the current channel token */
export function getChannel(): string | undefined {
  return currentChannel;
}

/**
 * Auto-detect channel from URL path (client-side only)
 * Extracts store ID from paths like /stores/{storeId} or /stores/{storeId}/products/{slug}
 */
export function detectChannelFromUrl(): string | undefined {
  if (typeof window === 'undefined') return undefined;

  const path = window.location.pathname;
  const match = path.match(/^\/stores\/([^/]+)/);
  return match ? match[1] : undefined;
}

/**
 * Initialize cart with auto-detected channel from URL
 * Use this when you don't have explicit channel info
 */
export async function initCartFromUrl() {
  const detectedChannel = detectChannelFromUrl();
  if (detectedChannel) {
    setChannel(detectedChannel);
  }
  return initCart();
}

/** Initialize cart state from Vendure */
export async function initCart() {
  const client = getClient();
  if (!client) return;

  $isLoading.set(true);
  $error.set(null);

  try {
    const order = await client.getActiveOrder();
    $cart.set(order);
  } catch (err) {
    console.error('Failed to load cart:', err);
    $error.set('Failed to load cart');
  } finally {
    $isLoading.set(false);
  }
}

/** Add an item to the cart */
export async function addToCart(variantId: string, quantity: number = 1) {
  const client = getClient();
  if (!client) return;

  $isLoading.set(true);
  $error.set(null);

  try {
    const result = await client.addToCart(variantId, quantity);
    if (result.order) {
      $cart.set(result.order);
      $isCartOpen.set(true); // Open cart drawer on add
    } else if (result.errorCode) {
      $error.set(result.message ?? 'Failed to add item');
    }
  } catch (err) {
    console.error('Failed to add to cart:', err);
    $error.set('Failed to add item to cart');
  } finally {
    $isLoading.set(false);
  }
}

/** Update quantity of an item */
export async function updateQuantity(lineId: string, quantity: number) {
  const client = getClient();
  if (!client) return;

  $isLoading.set(true);
  $error.set(null);

  try {
    const result = await client.adjustOrderLine(lineId, quantity);
    if (result.order) {
      $cart.set(result.order);
    } else if (result.errorCode) {
      $error.set(result.message ?? 'Failed to update quantity');
    }
  } catch (err) {
    console.error('Failed to update quantity:', err);
    $error.set('Failed to update quantity');
  } finally {
    $isLoading.set(false);
  }
}

/** Remove an item from the cart */
export async function removeFromCart(lineId: string) {
  const client = getClient();
  if (!client) return;

  $isLoading.set(true);
  $error.set(null);

  try {
    const result = await client.removeOrderLine(lineId);
    if (result.order) {
      $cart.set(result.order);
    } else if (result.errorCode) {
      $error.set(result.message ?? 'Failed to remove item');
    }
  } catch (err) {
    console.error('Failed to remove from cart:', err);
    $error.set('Failed to remove item');
  } finally {
    $isLoading.set(false);
  }
}

/** Set customer email for checkout */
export async function setCustomerEmail(email: string) {
  const client = getClient();
  if (!client) return;

  $isLoading.set(true);
  $error.set(null);

  try {
    const result = await client.setCustomer(email);
    if (result.order) {
      $cart.set(result.order);
    } else if (result.errorCode) {
      $error.set(result.message ?? 'Failed to set customer');
    }
  } catch (err) {
    console.error('Failed to set customer:', err);
    $error.set('Failed to set customer email');
  } finally {
    $isLoading.set(false);
  }
}

/** Transition order to ArrangingPayment state */
export async function prepareForPayment() {
  const client = getClient();
  if (!client) return false;

  $isLoading.set(true);
  $error.set(null);

  try {
    const result = await client.transitionToArrangingPayment();
    if (result.order) {
      $cart.set(result.order);
      return true;
    } else if (result.errorCode) {
      $error.set(result.message ?? 'Failed to prepare for payment');
      return false;
    }
    return false;
  } catch (err) {
    console.error('Failed to prepare for payment:', err);
    $error.set('Failed to prepare for payment');
    return false;
  } finally {
    $isLoading.set(false);
  }
}

/** Add payment to complete order */
export async function addPayment(method: string, metadata: Record<string, string>) {
  const client = getClient();
  if (!client) return null;

  $isLoading.set(true);
  $error.set(null);

  try {
    const result = await client.addPayment(method, metadata);
    if (result.order) {
      $cart.set(result.order);
      return result.order;
    } else if (result.errorCode) {
      $error.set(result.message ?? 'Payment failed');
      return null;
    }
    return null;
  } catch (err) {
    console.error('Failed to add payment:', err);
    $error.set('Payment failed');
    return null;
  } finally {
    $isLoading.set(false);
  }
}

/** Clear cart after successful checkout */
export function clearCart() {
  const client = getClient();
  if (client) {
    client.clearSession();
  }
  $cart.set(null);
  $isCartOpen.set(false);
}

/** Toggle cart drawer */
export function toggleCart() {
  $isCartOpen.set(!$isCartOpen.get());
}

/** Open cart drawer */
export function openCart() {
  $isCartOpen.set(true);
}

/** Close cart drawer */
export function closeCart() {
  $isCartOpen.set(false);
}

// ============================================================================
// Helpers
// ============================================================================

/** Format price in cents to currency string */
export function formatPrice(cents: number): string {
  return (cents / 100).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
  });
}
