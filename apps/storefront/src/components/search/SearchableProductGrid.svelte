<script lang="ts">
  import ProductCard from '../card/ProductCard.svelte';
  import ImageGenerationModal from '../generation/ImageGenerationModal.svelte';
  import type { GridProduct } from '../../lib/vendure';

  export let products: GridProduct[] = [];
  export let storeId: string;
  export let productNounPlural: string = "Products";
  export let allowGeneration: boolean = false;
  export let apiBaseUrl: string = '';

  // Modal state
  let selectedProduct: GridProduct | null = null;
  let modalOpen: boolean = false;

  // Reactive state
  let searchQuery = "";
  let selectedFacets: Set<string> = new Set();

  // Extract unique facets from all products (reactive)
  $: allFacets = (() => {
    const facetSet = new Set<string>();
    for (const product of products) {
      if (product.facets) {
        for (const facet of product.facets) {
          facetSet.add(facet);
        }
      }
    }
    return Array.from(facetSet).sort();
  })();

  // Filtered products based on search and facets (reactive)
  $: filteredProducts = (() => {
    let result = products;

    // Text search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query)
      );
    }

    // Facet filter (product must have ALL selected facets)
    if (selectedFacets.size > 0) {
      result = result.filter((p) => {
        if (!p.facets) return false;
        for (const facet of selectedFacets) {
          if (!p.facets.includes(facet)) return false;
        }
        return true;
      });
    }

    return result;
  })();

  // Check if any filters are active (reactive)
  $: hasActiveFilters = searchQuery.trim() !== "" || selectedFacets.size > 0;

  // Toggle facet selection - reassign to trigger reactivity
  function toggleFacet(facet: string) {
    if (selectedFacets.has(facet)) {
      selectedFacets.delete(facet);
    } else {
      selectedFacets.add(facet);
    }
    selectedFacets = selectedFacets; // Trigger reactivity
  }

  // Clear all filters
  function clearFilters() {
    searchQuery = "";
    selectedFacets = new Set();
  }

  // Handle generate click from ProductCard
  function handleGenerateClick(product: GridProduct) {
    selectedProduct = product;
    modalOpen = true;
  }

  // Handle when image generation completes
  function handleGenerated(url: string, _product: unknown) {
    if (selectedProduct) {
      // Update local products array with new image
      products = products.map(p =>
        p.id === selectedProduct!.id ? { ...p, image: url } : p
      );
    }
    modalOpen = false;
    selectedProduct = null;
  }
</script>

<div class="space-y-6">
  <!-- Search and Filter Controls -->
  <div class="space-y-4">
    <!-- Search Input -->
    <div class="relative">
      <input
        type="search"
        placeholder="Search {productNounPlural.toLowerCase()}..."
        bind:value={searchQuery}
        class="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring md:text-sm"
      />
    </div>

    <!-- Facet Filters -->
    {#if allFacets.length > 0}
      <div class="flex flex-wrap gap-2">
        {#each allFacets as facet}
          <button
            on:click={() => toggleFacet(facet)}
            class="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors cursor-pointer {selectedFacets.has(facet) ? 'border-transparent bg-primary text-primary-foreground shadow hover:bg-primary/80' : 'text-foreground border-input hover:bg-accent'}"
          >
            {facet}
          </button>
        {/each}
      </div>
    {/if}

    <!-- Active Filters & Clear Button -->
    {#if hasActiveFilters}
      <div class="flex items-center justify-between">
        <span class="text-sm text-muted-foreground">
          Showing {filteredProducts.length} of {products.length} {productNounPlural.toLowerCase()}
        </span>
        <button
          on:click={clearFilters}
          class="text-sm text-muted-foreground hover:text-foreground underline"
        >
          Clear filters
        </button>
      </div>
    {/if}
  </div>

  <!-- Product Grid -->
  {#if filteredProducts.length > 0}
    <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {#each filteredProducts as product}
        <ProductCard
          {product}
          {storeId}
          {allowGeneration}
          onGenerateClick={handleGenerateClick}
        />
      {/each}
    </div>
  {:else}
    <div class="text-center py-12">
      <p class="text-muted-foreground">
        No {productNounPlural.toLowerCase()} found matching your criteria.
      </p>
      {#if hasActiveFilters}
        <button
          on:click={clearFilters}
          class="mt-2 text-primary underline hover:text-primary/80"
        >
          Clear filters
        </button>
      {/if}
    </div>
  {/if}
</div>

<!-- Image Generation Modal -->
{#if allowGeneration}
  <ImageGenerationModal
    product={selectedProduct}
    bind:open={modalOpen}
    onGenerated={handleGenerated}
    {apiBaseUrl}
    {storeId}
  />
{/if}
