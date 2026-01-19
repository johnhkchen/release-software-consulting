<script lang="ts">
  import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
  } from '@/components/ui/dialog';
  import Button from '@/components/ui/button/button.svelte';

  type ImageStyle = 'Realistic' | 'ThreeDRender' | 'FlatArt' | 'Watercolor';

  /**
   * Flexible product interface for the modal.
   * Accepts both Vendure GridProduct (image) and MockProduct (featuredAsset) formats.
   */
  interface ProductInput {
    id?: string;
    name: string;
    slug?: string;
    description: string;
    price: number;
    facets?: string[];
    image?: string;
    featuredAsset?: string;
  }

  interface Props {
    product: ProductInput | null;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    onGenerated?: (url: string, product: ProductInput) => void;
    apiBaseUrl?: string;
    storeId?: string;
  }

  let {
    product,
    open = $bindable(false),
    onOpenChange,
    onGenerated,
    apiBaseUrl = '/api',
    storeId,
  }: Props = $props();

  let style: ImageStyle = $state('Realistic');
  let generatedUrl: string | null = $state(null);
  let generating = $state(false);
  let error: string | null = $state(null);

  // Streaming states
  let streamingPrompt = $state('');
  let generationPhase: 'idle' | 'prompt' | 'image' | 'done' = $state('idle');
  let imageProgress = $state(0);
  let estimatedDuration = $state(750); // Default 750ms (5% of previous 15s)

  const styles: { value: ImageStyle; label: string; description: string }[] = [
    { value: 'Realistic', label: 'Realistic', description: 'Photorealistic product photography' },
    { value: 'ThreeDRender', label: '3D Render', description: 'Clean 3D visualization' },
    { value: 'FlatArt', label: 'Flat Art', description: 'Vector-style illustration' },
    { value: 'Watercolor', label: 'Watercolor', description: 'Artistic hand-painted feel' },
  ];

  function resetState() {
    generatedUrl = null;
    generating = false;
    error = null;
    style = 'Realistic';
    streamingPrompt = '';
    generationPhase = 'idle';
    imageProgress = 0;
    estimatedDuration = 750;
  }

  function handleOpenChange(newOpen: boolean) {
    if (!newOpen) {
      resetState();
    }
    open = newOpen;
    onOpenChange?.(newOpen);
  }

  async function generateImage() {
    if (!product) return;

    generating = true;
    error = null;
    generationPhase = 'prompt';
    streamingPrompt = '';

    try {
      const response = await fetch(`${apiBaseUrl}/image/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
        },
        body: JSON.stringify({
          productName: product.name,
          productDescription: product.description,
          category: product.facets?.[0] ?? 'general',
          style,
          persist: storeId && product.id ? {
            storeId,
            productId: product.id,
          } : undefined,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      // Handle streaming response
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let progressInterval: number | undefined;

      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const chunk of lines) {
          const chunkLines = chunk.split('\n');
          let eventType = '';
          let eventData = '';

          for (const line of chunkLines) {
            if (line.startsWith('event: ')) {
              eventType = line.slice(7).trim();
            } else if (line.startsWith('data: ')) {
              eventData = line.slice(6).trim();
            }
          }

          if (!eventType || !eventData) continue;

          const data = JSON.parse(eventData);
          console.log(`[SSE] Received event: ${eventType}`, data);

          if (eventType === 'prompt-chunk') {
            // Update prompt as chunks stream in
            streamingPrompt = data.prompt || '';
          } else if (eventType === 'prompt-complete') {
            streamingPrompt = data.prompt;
            console.log('[SSE] Prompt complete:', streamingPrompt.substring(0, 100) + '...');
            generationPhase = 'image';

            // Start progress bar animation
            imageProgress = 0;
            const startTime = Date.now();
            // Use real duration if available, otherwise estimate
            // Set to 5% of previous (1x multiplier instead of 20x)
            estimatedDuration = data.duration ? data.duration * 1 : 750;

            progressInterval = setInterval(() => {
              const elapsed = Date.now() - startTime;
              const progress = Math.min(98, (elapsed / estimatedDuration) * 100);
              imageProgress = progress;
            }, 50) as unknown as number; // Update more frequently for smoother animation
          } else if (eventType === 'image-complete') {
            // Keep progress bar going, just update to a higher percentage
            imageProgress = Math.max(imageProgress, 85);
            generatedUrl = data.url;
            // Don't change phase yet - let Cloudinary finish
          } else if (eventType === 'persist-start') {
            // Keep progress bar going during Cloudinary upload
            imageProgress = Math.max(imageProgress, 90);
          } else if (eventType === 'persist-complete') {
            console.log('Image persisted to Cloudinary:', data.cloudinaryUrl);
            imageProgress = Math.max(imageProgress, 95);
          } else if (eventType === 'vendure-complete') {
            console.log('Image synced to Vendure, asset ID:', data.assetId);
          } else if (eventType === 'done') {
            // Only clear interval and complete when everything is done
            if (progressInterval) clearInterval(progressInterval);
            imageProgress = 100;
            generationPhase = 'done';
          } else if (eventType === 'error') {
            if (progressInterval) clearInterval(progressInterval);
            throw new Error(data.error);
          }
        }
      }
    } catch (e) {
      error = e instanceof Error ? e.message : 'Failed to generate image';
      console.error('Image generation error:', e);
      generationPhase = 'idle';
    } finally {
      generating = false;
    }
  }

  function handleSave() {
    if (!generatedUrl || !product) return;
    onGenerated?.(generatedUrl, product);
    handleOpenChange(false);
  }

  function tryAgain() {
    generatedUrl = null;
    error = null;
  }
</script>

<Dialog bind:open onOpenChange={handleOpenChange}>
  <DialogContent class="sm:max-w-[500px]">
    <DialogHeader>
      <DialogTitle>Generate Image</DialogTitle>
      <DialogDescription>
        {#if product}
          Create an AI-generated image for <strong>{product.name}</strong>
        {:else}
          Select a product to generate an image
        {/if}
      </DialogDescription>
    </DialogHeader>

    <div class="grid gap-4 py-4">
      <!-- Style Selector -->
      {#if !generatedUrl}
        <div class="space-y-3">
          <span class="text-sm font-medium" id="style-label">Select Style</span>
          <div class="grid grid-cols-2 gap-2" role="radiogroup" aria-labelledby="style-label">
            {#each styles as option}
              <button
                type="button"
                role="radio"
                aria-checked={style === option.value}
                onclick={() => style = option.value}
                class="flex flex-col items-start p-3 rounded-lg border-2 transition-colors text-left {style === option.value ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-gray-300'}"
              >
                <span class="font-medium text-sm">{option.label}</span>
                <span class="text-xs text-muted-foreground">{option.description}</span>
              </button>
            {/each}
          </div>
        </div>
      {/if}

      <!-- Image Preview Area -->
      <div class="relative aspect-square w-full bg-gray-100 rounded-lg overflow-hidden">
        {#if generating}
          <div class="absolute inset-0 flex flex-col gap-4 p-6 overflow-y-auto">
            <!-- Status Indicators -->
            <div class="flex-shrink-0">
              {#if generationPhase === 'prompt'}
                <!-- Prompt Generation Phase - show streaming prompt -->
                <div class="w-full space-y-2">
                  <div class="flex items-center gap-2 text-sm font-medium text-primary">
                    <div class="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                    Crafting prompt...
                  </div>
                  {#if streamingPrompt}
                    <div class="w-full text-xs text-gray-700 bg-white/80 p-3 rounded border border-gray-300 font-mono leading-relaxed shadow-sm">
                      {streamingPrompt}<span class="animate-pulse">▊</span>
                    </div>
                  {/if}
                </div>
              {:else if generationPhase === 'image'}
                <!-- Image Generation Phase with Progress Bar -->
                <div class="w-full space-y-4">
                  <!-- Show the generated prompt above the progress bar -->
                  {#if streamingPrompt}
                    <div class="w-full space-y-2">
                      <div class="text-xs font-semibold text-gray-600 uppercase tracking-wide">Generated Prompt</div>
                      <div class="w-full text-xs text-gray-700 bg-white/80 p-3 rounded border border-gray-300 font-mono leading-relaxed shadow-sm">
                        {streamingPrompt}
                      </div>
                    </div>
                  {/if}

                  <!-- Caption-free progress bar -->
                  <div class="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                    <div
                      class="h-full bg-primary transition-all duration-100 ease-out rounded-full"
                      style="width: {imageProgress}%"
                    ></div>
                  </div>
                </div>
              {/if}
            </div>
          </div>
        {:else if generatedUrl}
          <img src={generatedUrl} alt="Generated" class="w-full h-full object-cover" />
        {:else}
          <div class="absolute inset-0 flex flex-col items-center justify-center gap-2 text-gray-400">
            <!-- Sparkles Icon -->
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
              <path d="M5 3v4"/>
              <path d="M19 17v4"/>
              <path d="M3 5h4"/>
              <path d="M17 19h4"/>
            </svg>
            <p class="text-sm">Select a style and generate</p>
          </div>
        {/if}
      </div>

      <!-- Error Message -->
      {#if error}
        <div class="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
          {error}
        </div>
      {/if}
    </div>

    <DialogFooter>
      {#if generatedUrl}
        <Button variant="outline" onclick={tryAgain} disabled={generating}>
          Try Again
        </Button>
        <Button onclick={handleSave} disabled={generating}>
          Save
        </Button>
      {:else}
        <Button variant="outline" onclick={() => handleOpenChange(false)}>
          Cancel
        </Button>
        <Button onclick={generateImage} disabled={generating || !product}>
          {#if generating}
            Generating...
          {:else}
            Generate Image
          {/if}
        </Button>
      {/if}
    </DialogFooter>
  </DialogContent>
</Dialog>
