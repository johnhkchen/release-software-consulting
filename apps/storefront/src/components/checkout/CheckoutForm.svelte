<script lang="ts">
  import { onMount } from 'svelte';
  import {
    $cart as cartStore,
    $cartTotal as cartTotalStore,
    $cartItems as cartItemsStore,
    $isLoading as isLoadingStore,
    $error as errorStore,
    $isCartEmpty as isCartEmptyStore,
    initCart,
    setCustomerEmail,
    prepareForPayment,
    addPayment,
    clearCart,
    formatPrice,
    type Order,
    type OrderLine,
  } from '../../stores/cart';

  // State from stores
  let cart: Order | null = null;
  let total = 0;
  let items: OrderLine[] = [];
  let isLoading = false;
  let error: string | null = null;
  let isEmpty = true;

  let email = '';
  let isProcessing = false;
  let checkoutError = '';
  let checkoutStep: 'cart' | 'payment' | 'complete' = 'cart';
  let completedOrderCode = '';

  // Subscribe to stores
  onMount(() => {
    initCart();

    const unsubCart = cartStore.subscribe((v) => { cart = v; });
    const unsubTotal = cartTotalStore.subscribe((v) => { total = v; });
    const unsubItems = cartItemsStore.subscribe((v) => { items = v; });
    const unsubLoading = isLoadingStore.subscribe((v) => { isLoading = v; });
    const unsubError = errorStore.subscribe((v) => { error = v; });
    const unsubEmpty = isCartEmptyStore.subscribe((v) => { isEmpty = v; });

    return () => {
      unsubCart();
      unsubTotal();
      unsubItems();
      unsubLoading();
      unsubError();
      unsubEmpty();
    };
  });

  async function handleSubmitEmail() {
    if (!email || !email.includes('@')) {
      checkoutError = 'Please enter a valid email address';
      return;
    }

    isProcessing = true;
    checkoutError = '';

    try {
      await setCustomerEmail(email);
      checkoutStep = 'payment';
    } catch (err) {
      checkoutError = 'Failed to set email. Please try again.';
    } finally {
      isProcessing = false;
    }
  }

  async function handlePayment() {
    isProcessing = true;
    checkoutError = '';

    try {
      // Transition to ArrangingPayment state
      const prepareResult = await prepareForPayment();
      if (!prepareResult) {
        checkoutError = error || 'Failed to prepare order for payment';
        isProcessing = false;
        return;
      }

      // Use dummy payment method for now (Stripe integration comes with configured keys)
      // The payment method name depends on what's configured in Vendure
      const order = await addPayment('standard-payment', {});

      if (order) {
        completedOrderCode = order.code;
        checkoutStep = 'complete';
        clearCart();
      } else {
        checkoutError = error || 'Payment failed. Please try again.';
      }
    } catch (err) {
      console.error('Payment error:', err);
      checkoutError = 'Payment failed. Please try again.';
    } finally {
      isProcessing = false;
    }
  }
</script>

<div class="grid gap-8 lg:grid-cols-2">
  <!-- Order Summary -->
  <div class="lg:order-2">
    <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-6">
      <h2 class="text-lg font-semibold mb-4">Order Summary</h2>

      {#if isLoading && !cart}
        <div class="flex items-center justify-center h-32">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      {:else if isEmpty}
        <div class="text-center py-8">
          <p class="text-muted-foreground mb-4">Your cart is empty</p>
          <a
            href="/"
            class="text-primary hover:underline"
          >
            Continue Shopping
          </a>
        </div>
      {:else}
        <ul class="divide-y">
          {#each items as line (line.id)}
            <li class="py-4 flex gap-4">
              <div class="w-16 h-16 bg-gray-200 dark:bg-gray-800 rounded-md flex-shrink-0 overflow-hidden">
                {#if line.productVariant.product.featuredAsset?.preview}
                  <img
                    src={line.productVariant.product.featuredAsset.preview}
                    alt={line.productVariant.name}
                    class="w-full h-full object-cover"
                  />
                {:else}
                  <div class="w-full h-full flex items-center justify-center">📦</div>
                {/if}
              </div>
              <div class="flex-1 min-w-0">
                <p class="font-medium text-sm truncate">{line.productVariant.name}</p>
                <p class="text-sm text-muted-foreground">Qty: {line.quantity}</p>
              </div>
              <div class="text-right">
                <p class="font-medium">{formatPrice(line.linePriceWithTax)}</p>
              </div>
            </li>
          {/each}
        </ul>

        <div class="border-t mt-4 pt-4 space-y-2">
          <div class="flex justify-between text-sm">
            <span class="text-muted-foreground">Subtotal</span>
            <span>{formatPrice(cart?.subTotalWithTax ?? 0)}</span>
          </div>
          <div class="flex justify-between text-sm">
            <span class="text-muted-foreground">Shipping</span>
            <span>{formatPrice(cart?.shippingWithTax ?? 0)}</span>
          </div>
          <div class="flex justify-between text-lg font-semibold pt-2 border-t">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
        </div>
      {/if}
    </div>
  </div>

  <!-- Checkout Form -->
  <div class="lg:order-1">
    {#if checkoutStep === 'complete'}
      <!-- Order Complete -->
      <div class="text-center py-12">
        <div class="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 class="text-2xl font-bold mb-2">Order Confirmed!</h2>
        <p class="text-muted-foreground mb-4">
          Thank you for your order. Your order code is:
        </p>
        <p class="text-xl font-mono font-bold text-primary mb-8">{completedOrderCode}</p>
        <a
          href="/"
          class="inline-flex items-center justify-center rounded-md text-sm font-medium bg-primary text-primary-foreground shadow hover:bg-primary/90 h-10 px-8"
        >
          Continue Shopping
        </a>
      </div>
    {:else if isEmpty}
      <!-- Empty Cart Message -->
      <div class="text-center py-12">
        <p class="text-muted-foreground mb-4">
          Add some items to your cart to checkout
        </p>
        <a
          href="/"
          class="inline-flex items-center justify-center rounded-md text-sm font-medium bg-primary text-primary-foreground shadow hover:bg-primary/90 h-10 px-8"
        >
          Browse Products
        </a>
      </div>
    {:else if checkoutStep === 'cart'}
      <!-- Email Collection -->
      <div class="space-y-6">
        <div>
          <h2 class="text-xl font-semibold mb-1">Contact Information</h2>
          <p class="text-sm text-muted-foreground">We'll send your order confirmation to this email</p>
        </div>

        {#if checkoutError}
          <div class="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm rounded-md">
            {checkoutError}
          </div>
        {/if}

        <form on:submit|preventDefault={handleSubmitEmail} class="space-y-4">
          <div>
            <label for="email" class="block text-sm font-medium mb-2">Email Address</label>
            <input
              type="email"
              id="email"
              bind:value={email}
              placeholder="you@example.com"
              required
              class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <button
            type="submit"
            disabled={isProcessing || !email}
            class="w-full inline-flex items-center justify-center rounded-md text-sm font-medium bg-primary text-primary-foreground shadow hover:bg-primary/90 h-11 px-8 disabled:opacity-50 disabled:pointer-events-none"
          >
            {#if isProcessing}
              <svg class="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Processing...
            {:else}
              Continue to Payment
            {/if}
          </button>
        </form>
      </div>
    {:else if checkoutStep === 'payment'}
      <!-- Payment Step -->
      <div class="space-y-6">
        <div>
          <h2 class="text-xl font-semibold mb-1">Payment</h2>
          <p class="text-sm text-muted-foreground">Complete your purchase</p>
        </div>

        {#if checkoutError}
          <div class="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm rounded-md">
            {checkoutError}
          </div>
        {/if}

        <div class="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-md">
          <p class="text-sm text-blue-700 dark:text-blue-300">
            <strong>Demo Mode:</strong> This checkout uses a test payment method. No real payment will be processed.
          </p>
        </div>

        <div class="space-y-4">
          <div class="p-4 border rounded-md">
            <div class="flex items-center gap-3">
              <div class="w-10 h-6 bg-gray-200 dark:bg-gray-700 rounded flex items-center justify-center text-xs">
                💳
              </div>
              <div>
                <p class="font-medium">Test Payment</p>
                <p class="text-sm text-muted-foreground">Demo payment method</p>
              </div>
            </div>
          </div>

          <button
            on:click={handlePayment}
            disabled={isProcessing}
            class="w-full inline-flex items-center justify-center rounded-md text-sm font-medium bg-primary text-primary-foreground shadow hover:bg-primary/90 h-11 px-8 disabled:opacity-50 disabled:pointer-events-none"
          >
            {#if isProcessing}
              <svg class="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Processing Payment...
            {:else}
              Pay {formatPrice(total)}
            {/if}
          </button>

          <button
            on:click={() => checkoutStep = 'cart'}
            disabled={isProcessing}
            class="w-full text-sm text-muted-foreground hover:text-foreground"
          >
            ← Back to contact info
          </button>
        </div>
      </div>
    {/if}
  </div>
</div>
