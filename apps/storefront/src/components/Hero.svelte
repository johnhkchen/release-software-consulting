<script lang="ts">
  export let title: string;
  export let subtitle: string;
  export let ctaText: string;
  export let ctaLink: string;
  export let backgroundImage: string;
  export let theme: "warm" | "cool" | "neutral" = "neutral";

  // Simple theme map for demonstration
  const themeClasses = {
    warm: "bg-orange-50 text-orange-900",
    cool: "bg-blue-50 text-blue-900",
    neutral: "bg-gray-50 text-gray-900"
  };

  const buttonClasses = {
    warm: "bg-orange-600 hover:bg-orange-700 text-white",
    cool: "bg-blue-600 hover:bg-blue-700 text-white",
    neutral: "bg-gray-900 hover:bg-gray-800 text-white"
  };
</script>

<div class="relative py-24 px-6 overflow-hidden {themeClasses[theme]}">
  <!-- Background Image Overlay (Mock) -->
  <div class="absolute inset-0 opacity-10 pointer-events-none">
     <img src={backgroundImage} alt="" class="w-full h-full object-cover" />
  </div>

  <div class="relative z-10 max-w-4xl mx-auto text-center">
    <h1 class="text-5xl font-bold mb-6 tracking-tight">{title}</h1>
    <p class="text-xl mb-10 opacity-90 max-w-2xl mx-auto">{subtitle}</p>
    
    <a 
      href={ctaLink}
      class="inline-block px-8 py-4 rounded-full font-semibold transition-all transform hover:scale-105 shadow-lg {buttonClasses[theme]}"
    >
      {ctaText}
    </a>
  </div>
</div>
