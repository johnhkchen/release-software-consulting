<script lang="ts">
  import { onMount } from 'svelte';
  import { $isLoading as isLoadingStore, addToCart } from '../../stores/cart';

  export let variantId: string;
  export let quantity: number = 1;
  export let label: string = 'Add to Cart';
  export let className: string = '';

  let isLoading = false;
  let isAdded = false;

  onMount(() => {
    const unsub = isLoadingStore.subscribe((v) => { isLoading = v; });
    return unsub;
  });

  async function handleClick() {
    await addToCart(variantId, quantity);
    isAdded = true;
    // Reset "Added" state after animation
    setTimeout(() => {
      isAdded = false;
    }, 2000);
  }
</script>

<button
  on:click={handleClick}
  disabled={isLoading}
  class="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2 {className}"
>
  {#if isLoading}
    <svg class="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
    Adding...
  {:else if isAdded}
    <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
    </svg>
    Added!
  {:else}
    <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
    </svg>
    {label}
  {/if}
</button>
