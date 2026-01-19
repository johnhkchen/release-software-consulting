<script lang="ts">
  import ProductCard from '../card/ProductCard.svelte';
  import type { MockProduct } from '../../../.storybook/data/products';

  export let products: MockProduct[] = [];
  export let title: string = "All Products";
  export let description: string = "Explore our latest collection.";
</script>

<div class="bg-white">
  <div class="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-24 lg:max-w-7xl lg:px-8">
    <div class="md:flex md:items-center md:justify-between">
      <h2 class="text-2xl font-bold tracking-tight text-gray-900">{title}</h2>
      <p class="mt-2 text-sm text-gray-500 md:mt-0">{description}</p>
    </div>

    <div class="mt-6 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 xl:gap-x-8">
      {#each products as product}
        <ProductCard {product} />
      {/each}
    </div>
  </div>
</div>
