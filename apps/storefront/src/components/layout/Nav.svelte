<script lang="ts">
  import { slide } from 'svelte/transition';

  export let storeName: string;
  export let theme: "warm" | "cool" | "neutral" = "neutral";
  export let cartCount: number = 0;
  export let onCartClick: (() => void) | undefined = undefined;

  let isMobileMenuOpen = false;

  const themeClasses = {
    warm: "border-orange-200 bg-orange-50",
    cool: "border-blue-200 bg-blue-50",
    neutral: "border-gray-200 bg-white"
  };

  const linkClasses = {
    warm: "text-orange-900 hover:text-orange-700",
    cool: "text-blue-900 hover:text-blue-700",
    neutral: "text-gray-900 hover:text-gray-700"
  };

  const mobileMenuBg = {
    warm: "bg-orange-50",
    cool: "bg-blue-50",
    neutral: "bg-white"
  };

  function toggleMobileMenu() {
    isMobileMenuOpen = !isMobileMenuOpen;
  }

  function handleCartClick() {
    if (onCartClick) {
      onCartClick();
    }
  }
</script>

<nav class="border-b shadow-sm {themeClasses[theme]}">
  <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <div class="flex h-16 justify-between items-center">
      <div class="flex items-center">
        <!-- Logo / Brand -->
        <a href="/" class="text-xl font-bold tracking-tight {linkClasses[theme]} hover:opacity-80 transition-opacity">
          {storeName}
        </a>
      </div>

      <!-- Desktop Navigation -->
      <div class="hidden md:flex space-x-8">
        <a href="/" class="text-sm font-medium {linkClasses[theme]} transition-colors">Home</a>
        <a href="/products" class="text-sm font-medium {linkClasses[theme]} transition-colors">Shop</a>
        <a href="/about" class="text-sm font-medium {linkClasses[theme]} transition-colors">About</a>
      </div>

      <div class="flex items-center space-x-4">
        <!-- Cart Button -->
        <button
          on:click={handleCartClick}
          class="relative text-sm font-medium {linkClasses[theme]} p-2 rounded-lg hover:bg-black/5 transition-colors"
          aria-label="Open shopping cart"
        >
          <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          {#if cartCount > 0}
            <span class="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
              {cartCount > 99 ? '99+' : cartCount}
            </span>
          {/if}
        </button>

        <!-- User Icon (Desktop) -->
        <button class="hidden md:block p-2 rounded-full hover:bg-black/5 transition-colors">
           <span class="sr-only">Account</span>
           <svg class="h-6 w-6 {linkClasses[theme]}" fill="none" viewBox="0 0 24 24" stroke="currentColor">
             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
           </svg>
        </button>

        <!-- Mobile Menu Button -->
        <button
          on:click={toggleMobileMenu}
          class="md:hidden p-2 rounded-lg hover:bg-black/5 transition-colors"
          aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMobileMenuOpen}
        >
          {#if isMobileMenuOpen}
            <svg class="h-6 w-6 {linkClasses[theme]}" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          {:else}
            <svg class="h-6 w-6 {linkClasses[theme]}" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          {/if}
        </button>
      </div>
    </div>
  </div>

  <!-- Mobile Menu -->
  {#if isMobileMenuOpen}
    <div
      transition:slide={{ duration: 200 }}
      class="md:hidden border-t {mobileMenuBg[theme]}"
    >
      <div class="px-4 py-3 space-y-1">
        <a
          href="/"
          class="block px-3 py-2 rounded-lg text-base font-medium {linkClasses[theme]} hover:bg-black/5 transition-colors"
          on:click={() => isMobileMenuOpen = false}
        >
          Home
        </a>
        <a
          href="/products"
          class="block px-3 py-2 rounded-lg text-base font-medium {linkClasses[theme]} hover:bg-black/5 transition-colors"
          on:click={() => isMobileMenuOpen = false}
        >
          Shop
        </a>
        <a
          href="/about"
          class="block px-3 py-2 rounded-lg text-base font-medium {linkClasses[theme]} hover:bg-black/5 transition-colors"
          on:click={() => isMobileMenuOpen = false}
        >
          About
        </a>
      </div>
    </div>
  {/if}
</nav>
