<script lang="ts">
  import { onMount } from 'svelte';
  import {
    $cartCount as cartCountStore,
    $isCartOpen as isCartOpenStore,
    initCart,
    initCartFromUrl,
    toggleCart,
    setChannel,
  } from '../../stores/cart';

  // Props
  export let channelToken: string | undefined = undefined;

  let count = 0;
  let isOpen = false;

  // Subscribe to stores
  onMount(() => {
    // Set channel before initializing cart (use URL detection if no explicit channel)
    if (channelToken) {
      setChannel(channelToken);
      initCart();
    } else {
      initCartFromUrl();
    }

    const unsubCount = cartCountStore.subscribe((v) => { count = v; });
    const unsubOpen = isCartOpenStore.subscribe((v) => { isOpen = v; });

    return () => {
      unsubCount();
      unsubOpen();
    };
  });

  function handleClick() {
    toggleCart();
  }
</script>

<button
  on:click={handleClick}
  class="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
  aria-label="Open cart"
  aria-expanded={isOpen}
>
  <svg
    class="w-6 h-6"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      stroke-linecap="round"
      stroke-linejoin="round"
      stroke-width="2"
      d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
    />
  </svg>

  {#if count > 0}
    <span
      class="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center"
    >
      {count > 99 ? '99+' : count}
    </span>
  {/if}
</button>
