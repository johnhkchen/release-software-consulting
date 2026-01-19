<script lang="ts">
  import { onMount } from 'svelte';
  import { fly, fade } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';
  import {
    $cart as cartStore,
    $isCartOpen as isCartOpenStore,
    $cartCount as cartCountStore,
    $cartTotal as cartTotalStore,
    $isLoading as isLoadingStore,
    $error as errorStore,
    initCart,
    initCartFromUrl,
    removeFromCart,
    updateQuantity,
    closeCart,
    formatPrice,
    setChannel,
    type Order,
  } from '../../stores/cart';

  // Props
  export let channelToken: string | undefined = undefined;

  // State
  let cart: Order | null = null;
  let isOpen = false;
  let itemCount = 0;
  let total = 0;
  let isLoading = false;
  let error: string | null = null;

  // Subscribe to stores
  onMount(() => {
    // Set channel before initializing cart (use URL detection if no explicit channel)
    if (channelToken) {
      setChannel(channelToken);
      initCart();
    } else {
      initCartFromUrl();
    }

    const unsubCart = cartStore.subscribe((v) => { cart = v; });
    const unsubOpen = isCartOpenStore.subscribe((v) => { isOpen = v; });
    const unsubCount = cartCountStore.subscribe((v) => { itemCount = v; });
    const unsubTotal = cartTotalStore.subscribe((v) => { total = v; });
    const unsubLoading = isLoadingStore.subscribe((v) => { isLoading = v; });
    const unsubError = errorStore.subscribe((v) => { error = v; });

    return () => {
      unsubCart();
      unsubOpen();
      unsubCount();
      unsubTotal();
      unsubLoading();
      unsubError();
    };
  });

  function handleClose() {
    closeCart();
  }

  function handleBackdropClick(e: MouseEvent) {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  }

  function handleQuantityChange(lineId: string, newQuantity: number) {
    if (newQuantity < 1) {
      removeFromCart(lineId);
    } else {
      updateQuantity(lineId, newQuantity);
    }
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      handleClose();
    }
  }
</script>

<svelte:window on:keydown={handleKeydown} />

{#if isOpen}
  <!-- Backdrop -->
  <div
    transition:fade={{ duration: 200 }}
    class="fixed inset-0 bg-black/50 z-40"
    on:click={handleBackdropClick}
    role="button"
    tabindex="-1"
    aria-label="Close cart"
  ></div>

  <!-- Drawer -->
  <div
    transition:fly={{ x: 400, duration: 300, easing: cubicOut }}
    class="fixed inset-y-0 right-0 w-full max-w-md bg-background shadow-xl z-50 flex flex-col"
    role="dialog"
    aria-modal="true"
    aria-labelledby="cart-title"
  >
    <!-- Header -->
    <div class="flex items-center justify-between p-4 border-b">
      <h2 id="cart-title" class="text-lg font-semibold">
        Shopping Cart ({itemCount})
      </h2>
      <button
        on:click={handleClose}
        class="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
        aria-label="Close cart"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <!-- Error message -->
    {#if error}
      <div class="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm">
        {error}
      </div>
    {/if}

    <!-- Cart contents -->
    <div class="flex-1 overflow-y-auto p-4">
      {#if isLoading && !cart}
        <div class="flex items-center justify-center h-32">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      {:else if !cart || cart.lines.length === 0}
        <div class="text-center py-12">
          <svg class="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          <p class="text-muted-foreground">Your cart is empty</p>
          <button
            on:click={handleClose}
            class="mt-4 text-primary hover:underline"
          >
            Continue Shopping
          </button>
        </div>
      {:else}
        <ul class="space-y-4">
          {#each cart.lines as line (line.id)}
            <li class="flex gap-4 pb-4 border-b last:border-0">
              <!-- Product image -->
              <div class="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-md flex-shrink-0 overflow-hidden">
                {#if line.productVariant.product.featuredAsset?.preview}
                  <img
                    src={line.productVariant.product.featuredAsset.preview}
                    alt={line.productVariant.name}
                    class="w-full h-full object-cover"
                  />
                {:else}
                  <div class="w-full h-full flex items-center justify-center text-2xl">
                    📦
                  </div>
                {/if}
              </div>

              <!-- Product info -->
              <div class="flex-1 min-w-0">
                <h3 class="font-medium text-sm truncate">{line.productVariant.name}</h3>
                <p class="text-sm text-muted-foreground">
                  {formatPrice(line.productVariant.priceWithTax)} each
                </p>

                <!-- Quantity controls -->
                <div class="flex items-center gap-2 mt-2">
                  <button
                    on:click={() => handleQuantityChange(line.id, line.quantity - 1)}
                    disabled={isLoading}
                    class="w-8 h-8 rounded border flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50"
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span class="w-8 text-center text-sm">{line.quantity}</span>
                  <button
                    on:click={() => handleQuantityChange(line.id, line.quantity + 1)}
                    disabled={isLoading}
                    class="w-8 h-8 rounded border flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>

                  <button
                    on:click={() => removeFromCart(line.id)}
                    disabled={isLoading}
                    class="ml-auto text-red-500 hover:text-red-700 text-sm disabled:opacity-50"
                  >
                    Remove
                  </button>
                </div>
              </div>

              <!-- Line total -->
              <div class="text-right">
                <p class="font-medium">{formatPrice(line.linePriceWithTax)}</p>
              </div>
            </li>
          {/each}
        </ul>
      {/if}
    </div>

    <!-- Footer with total and checkout -->
    {#if cart && cart.lines.length > 0}
      <div class="border-t p-4 space-y-4">
        <div class="flex justify-between text-lg font-semibold">
          <span>Total</span>
          <span>{formatPrice(total)}</span>
        </div>

        <a
          href="/checkout"
          class="block w-full py-3 px-4 bg-primary text-primary-foreground text-center rounded-md font-medium hover:bg-primary/90 transition-colors"
        >
          Checkout
        </a>

        <button
          on:click={handleClose}
          class="block w-full py-2 text-center text-muted-foreground hover:text-foreground transition-colors"
        >
          Continue Shopping
        </button>
      </div>
    {/if}
  </div>
{/if}
