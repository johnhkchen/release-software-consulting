/**
 * Vendure Shop API Client
 *
 * Provides typed GraphQL queries to fetch products from Vendure.
 * Used by store pages to display products from the commerce backend.
 */

import { GraphQLClient, gql } from 'graphql-request';

// Shop API endpoint (read-only, no auth needed for public data)
const VENDURE_SHOP_API = import.meta.env.PUBLIC_VENDURE_SHOP_API || 'http://localhost:3000/shop-api';

const client = new GraphQLClient(VENDURE_SHOP_API);

/**
 * Create a GraphQL client scoped to a specific channel
 * @param channelToken - The channel token (same as channel code)
 */
function getChannelClient(channelToken: string): GraphQLClient {
  return new GraphQLClient(VENDURE_SHOP_API, {
    headers: {
      'vendure-token': channelToken,
    },
  });
}

// ============================================================================
// Types
// ============================================================================

export interface VendureProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  featuredAsset?: {
    preview: string;
  } | null;
  variants: Array<{
    id: string;
    price: number;
    priceWithTax: number;
    sku: string;
    stockLevel: string;
  }>;
  facetValues: Array<{
    id: string;
    name: string;
    facet: {
      name: string;
    };
  }>;
}

export interface VendureProductList {
  items: VendureProduct[];
  totalItems: number;
}

/**
 * Product format expected by SearchableProductGrid
 */
export interface GridProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  facets?: string[];
  image?: string;
}

// ============================================================================
// Queries
// ============================================================================

const GET_PRODUCTS = gql`
  query GetProducts($take: Int, $skip: Int) {
    products(options: { take: $take, skip: $skip }) {
      items {
        id
        name
        slug
        description
        featuredAsset {
          preview
        }
        variants {
          id
          price
          priceWithTax
          sku
          stockLevel
        }
        facetValues {
          id
          name
          facet {
            name
          }
        }
      }
      totalItems
    }
  }
`;

const GET_PRODUCT_BY_SLUG = gql`
  query GetProductBySlug($slug: String!) {
    product(slug: $slug) {
      id
      name
      slug
      description
      featuredAsset {
        preview
      }
      variants {
        id
        price
        priceWithTax
        sku
        stockLevel
      }
      facetValues {
        id
        name
        facet {
          name
        }
      }
    }
  }
`;

// ============================================================================
// API Functions
// ============================================================================

/**
 * Fetch all products from Vendure
 * @param take - Number of products to fetch (default: 100)
 * @param skip - Number of products to skip (default: 0)
 */
export async function getProducts(take = 100, skip = 0): Promise<VendureProductList> {
  try {
    const data = await client.request<{ products: VendureProductList }>(GET_PRODUCTS, {
      take,
      skip,
    });
    return data.products;
  } catch (error) {
    console.error('Failed to fetch products from Vendure:', error);
    return { items: [], totalItems: 0 };
  }
}

/**
 * Fetch products from a specific Vendure channel
 * @param channelToken - The channel token (usually same as store ID)
 * @param take - Number of products to fetch (default: 100)
 * @param skip - Number of products to skip (default: 0)
 */
export async function getProductsForChannel(channelToken: string, take = 100, skip = 0): Promise<VendureProductList> {
  try {
    const channelClient = getChannelClient(channelToken);
    const data = await channelClient.request<{ products: VendureProductList }>(GET_PRODUCTS, {
      take,
      skip,
    });
    return data.products;
  } catch (error) {
    console.error(`Failed to fetch products from Vendure channel "${channelToken}":`, error);
    return { items: [], totalItems: 0 };
  }
}

/**
 * Fetch a single product by slug
 * @param slug - Product slug
 */
export async function getProductBySlug(slug: string): Promise<VendureProduct | null> {
  try {
    const data = await client.request<{ product: VendureProduct | null }>(GET_PRODUCT_BY_SLUG, {
      slug,
    });
    return data.product;
  } catch (error) {
    console.error(`Failed to fetch product "${slug}" from Vendure:`, error);
    return null;
  }
}

// ============================================================================
// Transform Functions
// ============================================================================

/**
 * Transform a Vendure product to the format expected by SearchableProductGrid
 */
export function toGridProduct(product: VendureProduct): GridProduct {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    price: product.variants[0]?.price ?? 0,
    facets: product.facetValues.map((fv) => fv.name),
    image: product.featuredAsset?.preview,
  };
}

/**
 * Transform a list of Vendure products to GridProduct format
 */
export function toGridProducts(products: VendureProduct[]): GridProduct[] {
  return products.map(toGridProduct);
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Check if Vendure Shop API is reachable
 */
export async function isVendureAvailable(): Promise<boolean> {
  try {
    const response = await fetch(VENDURE_SHOP_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: '{ __typename }' }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

// ============================================================================
// Cart Types
// ============================================================================

export interface OrderLine {
  id: string;
  quantity: number;
  linePriceWithTax: number;
  productVariant: {
    id: string;
    name: string;
    price: number;
    priceWithTax: number;
    product: {
      slug: string;
      featuredAsset?: { preview: string } | null;
    };
  };
}

export interface Order {
  id: string;
  code: string;
  state: string;
  totalWithTax: number;
  subTotalWithTax: number;
  shippingWithTax: number;
  lines: OrderLine[];
  customer?: {
    emailAddress: string;
  } | null;
}

export interface OrderResult {
  order?: Order;
  errorCode?: string;
  message?: string;
}

// ============================================================================
// Cart Queries & Mutations
// ============================================================================

const GET_ACTIVE_ORDER = gql`
  query ActiveOrder {
    activeOrder {
      id
      code
      state
      totalWithTax
      subTotalWithTax
      shippingWithTax
      lines {
        id
        quantity
        linePriceWithTax
        productVariant {
          id
          name
          price
          priceWithTax
          product {
            slug
            featuredAsset {
              preview
            }
          }
        }
      }
      customer {
        emailAddress
      }
    }
  }
`;

const ADD_TO_CART = gql`
  mutation AddItemToOrder($variantId: ID!, $quantity: Int!) {
    addItemToOrder(productVariantId: $variantId, quantity: $quantity) {
      ... on Order {
        id
        code
        state
        totalWithTax
        subTotalWithTax
        shippingWithTax
        lines {
          id
          quantity
          linePriceWithTax
          productVariant {
            id
            name
            price
            priceWithTax
            product {
              slug
              featuredAsset {
                preview
              }
            }
          }
        }
      }
      ... on ErrorResult {
        errorCode
        message
      }
    }
  }
`;

const ADJUST_ORDER_LINE = gql`
  mutation AdjustOrderLine($lineId: ID!, $quantity: Int!) {
    adjustOrderLine(orderLineId: $lineId, quantity: $quantity) {
      ... on Order {
        id
        code
        state
        totalWithTax
        subTotalWithTax
        shippingWithTax
        lines {
          id
          quantity
          linePriceWithTax
          productVariant {
            id
            name
            price
            priceWithTax
            product {
              slug
              featuredAsset {
                preview
              }
            }
          }
        }
      }
      ... on ErrorResult {
        errorCode
        message
      }
    }
  }
`;

const REMOVE_ORDER_LINE = gql`
  mutation RemoveOrderLine($lineId: ID!) {
    removeOrderLine(orderLineId: $lineId) {
      ... on Order {
        id
        code
        state
        totalWithTax
        subTotalWithTax
        shippingWithTax
        lines {
          id
          quantity
          linePriceWithTax
          productVariant {
            id
            name
            price
            priceWithTax
            product {
              slug
              featuredAsset {
                preview
              }
            }
          }
        }
      }
      ... on ErrorResult {
        errorCode
        message
      }
    }
  }
`;

const SET_CUSTOMER = gql`
  mutation SetCustomerForOrder($input: CreateCustomerInput!) {
    setCustomerForOrder(input: $input) {
      ... on Order {
        id
        customer {
          emailAddress
        }
      }
      ... on ErrorResult {
        errorCode
        message
      }
    }
  }
`;

const ADD_PAYMENT = gql`
  mutation AddPaymentToOrder($input: PaymentInput!) {
    addPaymentToOrder(input: $input) {
      ... on Order {
        id
        code
        state
      }
      ... on ErrorResult {
        errorCode
        message
      }
    }
  }
`;

const TRANSITION_ORDER = gql`
  mutation TransitionOrderToState($state: String!) {
    transitionOrderToState(state: $state) {
      ... on Order {
        id
        code
        state
      }
      ... on ErrorResult {
        errorCode
        message
      }
    }
  }
`;

// ============================================================================
// Cart Client (with session persistence)
// ============================================================================

/**
 * Create a cart client that maintains session state via auth token.
 * The token is stored in localStorage to persist the cart across page loads.
 * @param channelToken - Optional channel token to scope cart operations to a specific store
 */
export function createCartClient(channelToken?: string) {
  const STORAGE_KEY = channelToken ? `vendure-auth-token-${channelToken}` : 'vendure-auth-token';

  // Get stored token (client-side only)
  const getStoredToken = (): string | null => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(STORAGE_KEY);
  };

  // Store token (client-side only)
  const setStoredToken = (token: string | null) => {
    if (typeof window === 'undefined') return;
    if (token) {
      localStorage.setItem(STORAGE_KEY, token);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  // Make request with session token handling
  async function request<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
    const token = getStoredToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    // Add channel token header if specified
    if (channelToken) {
      headers['vendure-token'] = channelToken;
    }

    const response = await fetch(VENDURE_SHOP_API, {
      method: 'POST',
      headers,
      body: JSON.stringify({ query, variables }),
    });

    // Capture and store auth token from response
    const newToken = response.headers.get('vendure-auth-token');
    if (newToken) {
      setStoredToken(newToken);
    }

    const json = await response.json();
    if (json.errors) {
      throw new Error(json.errors[0]?.message || 'GraphQL Error');
    }
    return json.data;
  }

  return {
    /**
     * Get the active order (cart)
     */
    async getActiveOrder(): Promise<Order | null> {
      const data = await request<{ activeOrder: Order | null }>(GET_ACTIVE_ORDER);
      return data.activeOrder;
    },

    /**
     * Add an item to the cart
     */
    async addToCart(variantId: string, quantity: number = 1): Promise<OrderResult> {
      const data = await request<{ addItemToOrder: Order | { errorCode: string; message: string } }>(
        ADD_TO_CART,
        { variantId, quantity }
      );
      const result = data.addItemToOrder;
      if ('errorCode' in result) {
        return { errorCode: result.errorCode, message: result.message };
      }
      return { order: result };
    },

    /**
     * Update the quantity of an order line
     */
    async adjustOrderLine(lineId: string, quantity: number): Promise<OrderResult> {
      const data = await request<{ adjustOrderLine: Order | { errorCode: string; message: string } }>(
        ADJUST_ORDER_LINE,
        { lineId, quantity }
      );
      const result = data.adjustOrderLine;
      if ('errorCode' in result) {
        return { errorCode: result.errorCode, message: result.message };
      }
      return { order: result };
    },

    /**
     * Remove an order line from the cart
     */
    async removeOrderLine(lineId: string): Promise<OrderResult> {
      const data = await request<{ removeOrderLine: Order | { errorCode: string; message: string } }>(
        REMOVE_ORDER_LINE,
        { lineId }
      );
      const result = data.removeOrderLine;
      if ('errorCode' in result) {
        return { errorCode: result.errorCode, message: result.message };
      }
      return { order: result };
    },

    /**
     * Set customer email for guest checkout
     */
    async setCustomer(email: string, firstName: string = '', lastName: string = ''): Promise<OrderResult> {
      const data = await request<{ setCustomerForOrder: Order | { errorCode: string; message: string } }>(
        SET_CUSTOMER,
        { input: { emailAddress: email, firstName, lastName } }
      );
      const result = data.setCustomerForOrder;
      if ('errorCode' in result) {
        return { errorCode: result.errorCode, message: result.message };
      }
      return { order: result };
    },

    /**
     * Transition order to ArrangingPayment state
     */
    async transitionToArrangingPayment(): Promise<OrderResult> {
      const data = await request<{ transitionOrderToState: Order | { errorCode: string; message: string } }>(
        TRANSITION_ORDER,
        { state: 'ArrangingPayment' }
      );
      const result = data.transitionOrderToState;
      if ('errorCode' in result) {
        return { errorCode: result.errorCode, message: result.message };
      }
      return { order: result };
    },

    /**
     * Add payment to order (for Stripe)
     */
    async addPayment(method: string, metadata: Record<string, string>): Promise<OrderResult> {
      const data = await request<{ addPaymentToOrder: Order | { errorCode: string; message: string } }>(
        ADD_PAYMENT,
        { input: { method, metadata } }
      );
      const result = data.addPaymentToOrder;
      if ('errorCode' in result) {
        return { errorCode: result.errorCode, message: result.message };
      }
      return { order: result };
    },

    /**
     * Clear the stored auth token (e.g., after checkout completion)
     */
    clearSession() {
      setStoredToken(null);
    },
  };
}
