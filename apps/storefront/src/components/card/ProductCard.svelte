<script lang="ts">
  /**
   * ProductData: Flexible product interface for product cards.
   * Accepts both Vendure-style (image) and mock data (featuredAsset) formats.
   */
  interface ProductData {
    id?: string;
    name: string;
    slug?: string;
    description: string;
    price: number;
    facets?: string[];
    image?: string;        // Vendure format
    featuredAsset?: string; // Mock/Storybook format
  }

  interface Props {
    product: ProductData;
    storeId?: string;
    allowGeneration?: boolean;
    onGenerateClick?: (product: ProductData) => void;
  }

  let { product, storeId, allowGeneration = false, onGenerateClick }: Props = $props();

  let showGenerateOverlay = $state(false);

  // Get image URL from either format
  const imageUrl = $derived(product.image ?? product.featuredAsset);

  // Check if product has a real image (not just a filename placeholder)
  const hasImage = $derived(
    imageUrl &&
    (imageUrl.startsWith('http') || imageUrl.startsWith('data:'))
  );

  // Get slug, deriving from id if not provided (e.g., "tea-emporium/jasmine-pearl" -> "jasmine-pearl")
  const productSlug = $derived(
    product.slug ??
    (product.id ? product.id.split('/').pop() : null) ??
    product.name.toLowerCase().replace(/\s+/g, '-')
  );

  function handleMouseEnter() {
    if (!hasImage && allowGeneration) {
      showGenerateOverlay = true;
    }
  }

  function handleMouseLeave() {
    showGenerateOverlay = false;
  }

  function handleGenerateClick(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    onGenerateClick?.(product);
  }
</script>

<div
  class="group relative bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
  onmouseenter={handleMouseEnter}
  onmouseleave={handleMouseLeave}
  role="article"
>
  <div class="aspect-w-1 aspect-h-1 w-full overflow-hidden rounded-md bg-gray-200 lg:aspect-none group-hover:opacity-75 lg:h-80 relative">
    {#if hasImage}
      <img
        src={imageUrl}
        alt={product.name}
        class="h-full w-full object-cover object-center lg:h-full lg:w-full"
      />
    {:else}
      <div class="h-full w-full bg-gray-100 flex items-center justify-center text-gray-400 relative">
        {#if showGenerateOverlay && allowGeneration}
          <!-- Generate Overlay - z-10 ensures it sits above the stretched link -->
          <div class="absolute inset-0 z-10 bg-black/50 flex items-center justify-center animate-in fade-in duration-200">
            <button
              onclick={handleGenerateClick}
              class="relative z-20 flex items-center gap-2 px-4 py-2 bg-white text-gray-900 rounded-lg shadow-lg hover:bg-gray-50 transition-colors font-medium"
            >
              <!-- Wand Icon -->
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M15 4V2"/>
                <path d="M15 16v-2"/>
                <path d="M8 9h2"/>
                <path d="M20 9h2"/>
                <path d="M17.8 11.8 19 13"/>
                <path d="M15 9h.01"/>
                <path d="M17.8 6.2 19 5"/>
                <path d="m3 21 9-9"/>
                <path d="M12.2 6.2 11 5"/>
              </svg>
              Generate Image
            </button>
          </div>
        {:else}
          <!-- Placeholder Icon -->
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="text-gray-300">
            <rect width="18" height="18" x="3" y="3" rx="2" ry="2"/>
            <circle cx="9" cy="9" r="2"/>
            <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>
          </svg>
        {/if}
      </div>
    {/if}
  </div>
  <div class="mt-4 flex justify-between p-4">
    <div>
      <h3 class="text-sm text-gray-700">
        <a href={storeId ? `/stores/${storeId}/products/${productSlug}` : `/products/${productSlug}`}>
          <span aria-hidden="true" class="absolute inset-0" class:pointer-events-none={showGenerateOverlay}></span>
          {product.name}
        </a>
      </h3>
      {#if product.facets && product.facets.length > 0}
        <p class="mt-1 text-sm text-gray-500">{product.facets.join(', ')}</p>
      {/if}
    </div>
    <p class="text-sm font-medium text-gray-900">${(product.price / 100).toFixed(2)}</p>
  </div>
</div>
