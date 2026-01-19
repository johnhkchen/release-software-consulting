<script lang="ts">
  import { Skeleton } from "../ui/skeleton";
</script>

<div class="group">
  <div class="relative">
    <!-- Image skeleton -->
    <Skeleton class="aspect-square w-full rounded-lg" />
  </div>

  <div class="mt-4 space-y-2">
    <!-- Title skeleton -->
    <Skeleton class="h-4 w-3/4" />

    <!-- Price skeleton -->
    <Skeleton class="h-4 w-1/4" />

    <!-- Category badges skeleton -->
    <div class="flex gap-1">
      <Skeleton class="h-5 w-16 rounded-full" />
      <Skeleton class="h-5 w-12 rounded-full" />
    </div>
  </div>
</div>
