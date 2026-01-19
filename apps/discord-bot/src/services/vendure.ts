import { config } from '../config.js';

// GraphQL helper for Vendure APIs
async function graphqlRequest<T>(
    endpoint: 'shop' | 'admin',
    query: string,
    variables?: Record<string, unknown>,
    authToken?: string
): Promise<T> {
    const url = endpoint === 'shop' ? config.vendureShopApi : config.vendureAdminApi;

    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
    };

    if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
    }

    const response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify({ query, variables }),
    });

    const json = await response.json();

    if (json.errors) {
        throw new Error(json.errors[0]?.message || 'GraphQL error');
    }

    return json.data;
}

// Admin API authentication
let adminToken: string | null = null;

async function getAdminToken(): Promise<string> {
    if (adminToken) return adminToken;

    const query = `
        mutation Login($username: String!, $password: String!) {
            login(username: $username, password: $password) {
                ... on CurrentUser {
                    id
                }
                ... on InvalidCredentialsError {
                    message
                }
            }
        }
    `;

    // For admin operations, we need to use the configured credentials
    const response = await fetch(config.vendureAdminApi, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            query,
            variables: {
                username: config.vendureAdminUsername,
                password: config.vendureAdminPassword,
            },
        }),
    });

    const json = await response.json();

    // Extract auth token from response headers/cookies
    // Vendure uses session-based auth by default
    const setCookie = response.headers.get('set-cookie');
    if (setCookie) {
        const sessionMatch = setCookie.match(/session=([^;]+)/);
        if (sessionMatch) {
            adminToken = sessionMatch[1];
            return adminToken;
        }
    }

    throw new Error('Failed to authenticate with Vendure admin');
}

export async function createRandomOrder(itemsCount: number = 3) {
    // 1. Fetch products from Shop API
    const productsQuery = `
        query GetProducts($take: Int) {
            products(options: { take: $take }) {
                items {
                    id
                    name
                    variants {
                        id
                        sku
                        name
                        priceWithTax
                    }
                }
            }
        }
    `;

    const productsData = await graphqlRequest<{
        products: {
            items: Array<{
                id: string;
                name: string;
                variants: Array<{
                    id: string;
                    sku: string;
                    name: string;
                    priceWithTax: number;
                }>;
            }>;
        };
    }>('shop', productsQuery, { take: 20 });

    const products = productsData.products.items;

    if (!products || products.length === 0) {
        throw new Error('No products found in Vendure');
    }

    // Get all variants
    const variants = products.flatMap(p => p.variants);

    if (variants.length === 0) {
        throw new Error('No product variants found');
    }

    // 2. Create order by adding items
    // Vendure creates an order automatically when adding the first item
    let orderToken: string | undefined;
    let orderId: string | undefined;

    for (let i = 0; i < itemsCount; i++) {
        const randomVariant = variants[Math.floor(Math.random() * variants.length)];
        if (!randomVariant?.id) continue;

        const addItemMutation = `
            mutation AddItemToOrder($variantId: ID!, $quantity: Int!) {
                addItemToOrder(productVariantId: $variantId, quantity: $quantity) {
                    ... on Order {
                        id
                        code
                        totalWithTax
                        currencyCode
                        lines {
                            id
                            quantity
                        }
                    }
                    ... on ErrorResult {
                        errorCode
                        message
                    }
                }
            }
        `;

        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (orderToken) {
            headers['vendure-token'] = orderToken;
        }

        const response = await fetch(config.vendureShopApi, {
            method: 'POST',
            headers,
            body: JSON.stringify({
                query: addItemMutation,
                variables: { variantId: randomVariant.id, quantity: 1 },
            }),
        });

        // Capture order token for subsequent requests
        const newToken = response.headers.get('vendure-token');
        if (newToken) {
            orderToken = newToken;
        }

        const json = await response.json();
        if (json.data?.addItemToOrder?.id) {
            orderId = json.data.addItemToOrder.id;
        }
    }

    if (!orderId) {
        throw new Error('Failed to create order');
    }

    // 3. Set customer info
    const setCustomerMutation = `
        mutation SetCustomerForOrder($input: CreateCustomerInput!) {
            setCustomerForOrder(input: $input) {
                ... on Order {
                    id
                }
                ... on ErrorResult {
                    message
                }
            }
        }
    `;

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (orderToken) {
        headers['vendure-token'] = orderToken;
    }

    await fetch(config.vendureShopApi, {
        method: 'POST',
        headers,
        body: JSON.stringify({
            query: setCustomerMutation,
            variables: {
                input: {
                    emailAddress: `bot-${Date.now()}@warpmall.com`,
                    firstName: 'Bot',
                    lastName: 'Marionette',
                },
            },
        }),
    });

    // 4. Set shipping address
    const setShippingMutation = `
        mutation SetShippingAddress($input: CreateAddressInput!) {
            setOrderShippingAddress(input: $input) {
                ... on Order {
                    id
                }
                ... on ErrorResult {
                    message
                }
            }
        }
    `;

    await fetch(config.vendureShopApi, {
        method: 'POST',
        headers,
        body: JSON.stringify({
            query: setShippingMutation,
            variables: {
                input: {
                    fullName: 'Bot Marionette',
                    streetLine1: '123 Bot Lane',
                    city: 'Silicon Valley',
                    countryCode: 'US',
                    postalCode: '94000',
                    phoneNumber: '5555555555',
                },
            },
        }),
    });

    // 5. Get shipping methods and set one
    const shippingMethodsQuery = `
        query GetShippingMethods {
            eligibleShippingMethods {
                id
                name
                price
            }
        }
    `;

    const shippingResponse = await fetch(config.vendureShopApi, {
        method: 'POST',
        headers,
        body: JSON.stringify({ query: shippingMethodsQuery }),
    });

    const shippingJson = await shippingResponse.json();
    const shippingMethods = shippingJson.data?.eligibleShippingMethods || [];

    if (shippingMethods.length > 0) {
        const setShippingMethodMutation = `
            mutation SetShippingMethod($id: [ID!]!) {
                setOrderShippingMethod(shippingMethodId: $id) {
                    ... on Order {
                        id
                    }
                    ... on ErrorResult {
                        message
                    }
                }
            }
        `;

        await fetch(config.vendureShopApi, {
            method: 'POST',
            headers,
            body: JSON.stringify({
                query: setShippingMethodMutation,
                variables: { id: [shippingMethods[0].id] },
            }),
        });
    }

    // 6. Transition to ArrangingPayment
    const transitionMutation = `
        mutation TransitionOrder($state: String!) {
            transitionOrderToState(state: $state) {
                ... on Order {
                    id
                    state
                }
                ... on ErrorResult {
                    message
                }
            }
        }
    `;

    await fetch(config.vendureShopApi, {
        method: 'POST',
        headers,
        body: JSON.stringify({
            query: transitionMutation,
            variables: { state: 'ArrangingPayment' },
        }),
    });

    // 7. Add payment (assuming manual payment method exists)
    const paymentMethodsQuery = `
        query GetPaymentMethods {
            eligiblePaymentMethods {
                id
                code
                name
            }
        }
    `;

    const paymentResponse = await fetch(config.vendureShopApi, {
        method: 'POST',
        headers,
        body: JSON.stringify({ query: paymentMethodsQuery }),
    });

    const paymentJson = await paymentResponse.json();
    const paymentMethods = paymentJson.data?.eligiblePaymentMethods || [];

    if (paymentMethods.length > 0) {
        const addPaymentMutation = `
            mutation AddPayment($input: PaymentInput!) {
                addPaymentToOrder(input: $input) {
                    ... on Order {
                        id
                        code
                        state
                        totalWithTax
                        currencyCode
                        lines {
                            id
                            quantity
                            productVariant {
                                name
                            }
                        }
                    }
                    ... on ErrorResult {
                        message
                    }
                }
            }
        `;

        const orderResponse = await fetch(config.vendureShopApi, {
            method: 'POST',
            headers,
            body: JSON.stringify({
                query: addPaymentMutation,
                variables: {
                    input: {
                        method: paymentMethods[0].code,
                        metadata: {},
                    },
                },
            }),
        });

        const orderJson = await orderResponse.json();
        const order = orderJson.data?.addPaymentToOrder;

        if (order?.id) {
            return {
                id: order.id,
                display_id: order.code,
                total: order.totalWithTax,
                currency_code: order.currencyCode?.toLowerCase() || 'usd',
                items: order.lines || [],
            };
        }
    }

    // Fallback: fetch the order directly
    const orderQuery = `
        query GetActiveOrder {
            activeOrder {
                id
                code
                state
                totalWithTax
                currencyCode
                lines {
                    id
                    quantity
                }
            }
        }
    `;

    const activeOrderResponse = await fetch(config.vendureShopApi, {
        method: 'POST',
        headers,
        body: JSON.stringify({ query: orderQuery }),
    });

    const activeOrderJson = await activeOrderResponse.json();
    const activeOrder = activeOrderJson.data?.activeOrder;

    if (activeOrder) {
        return {
            id: activeOrder.id,
            display_id: activeOrder.code,
            total: activeOrder.totalWithTax,
            currency_code: activeOrder.currencyCode?.toLowerCase() || 'usd',
            items: activeOrder.lines || [],
        };
    }

    throw new Error('Failed to complete order');
}

export async function shipOrder(orderCode: string) {
    // Use Admin API to fulfill and ship order
    // Note: This requires admin authentication

    // 1. Find order by code
    const findOrderQuery = `
        query FindOrder($code: String!) {
            orderByCode(code: $code) {
                id
                code
                state
                lines {
                    id
                    quantity
                    fulfillmentLines {
                        fulfillmentId
                        quantity
                    }
                }
            }
        }
    `;

    // Try admin API first (for order management)
    const adminResponse = await fetch(config.vendureAdminApi, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            query: `
                query FindOrders($code: String) {
                    orders(options: { filter: { code: { eq: $code } } }) {
                        items {
                            id
                            code
                            state
                            lines {
                                id
                                quantity
                            }
                        }
                    }
                }
            `,
            variables: { code: orderCode },
        }),
    });

    const adminJson = await adminResponse.json();
    const orders = adminJson.data?.orders?.items || [];

    if (orders.length === 0) {
        throw new Error(`Order ${orderCode} not found`);
    }

    const order = orders[0];

    if (order.state === 'Shipped' || order.state === 'Delivered') {
        throw new Error(`Order ${orderCode} is already shipped`);
    }

    // 2. Create fulfillment
    const createFulfillmentMutation = `
        mutation CreateFulfillment($input: FulfillOrderInput!) {
            fulfillOrder(input: $input) {
                ... on Fulfillment {
                    id
                    state
                    trackingCode
                }
                ... on ErrorResult {
                    errorCode
                    message
                }
            }
        }
    `;

    const linesToFulfill = order.lines.map((line: { id: string; quantity: number }) => ({
        orderLineId: line.id,
        quantity: line.quantity,
    }));

    const fulfillResponse = await fetch(config.vendureAdminApi, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            query: createFulfillmentMutation,
            variables: {
                input: {
                    lines: linesToFulfill,
                    handler: {
                        code: 'manual-fulfillment',
                        arguments: [
                            { name: 'method', value: 'Standard Shipping' },
                            { name: 'trackingCode', value: `TRACK-${Date.now()}` },
                        ],
                    },
                },
            },
        }),
    });

    const fulfillJson = await fulfillResponse.json();

    if (fulfillJson.errors) {
        throw new Error(fulfillJson.errors[0]?.message || 'Failed to create fulfillment');
    }

    const fulfillment = fulfillJson.data?.fulfillOrder;

    if (fulfillment?.id) {
        // 3. Transition fulfillment to Shipped
        const transitionFulfillmentMutation = `
            mutation TransitionFulfillment($id: ID!, $state: String!) {
                transitionFulfillmentToState(id: $id, state: $state) {
                    ... on Fulfillment {
                        id
                        state
                        trackingCode
                    }
                    ... on ErrorResult {
                        message
                    }
                }
            }
        `;

        await fetch(config.vendureAdminApi, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                query: transitionFulfillmentMutation,
                variables: {
                    id: fulfillment.id,
                    state: 'Shipped',
                },
            }),
        });

        return {
            id: order.id,
            code: order.code,
            fulfillment_id: fulfillment.id,
            tracking_code: fulfillment.trackingCode || `TRACK-${Date.now()}`,
        };
    }

    throw new Error('Failed to ship order');
}
