<script setup lang="ts">
defineProps<{
  title: string
}>()
</script>

<template>
  <div
    class="flex flex-col gap-1 px-6 pt-4 pb-3 shrink-0"
    style="border-bottom: 1px solid var(--border-subtle);"
  >
    <AppBreadcrumbs />
    <div class="flex items-center gap-3">
      <h1 class="text-page-title flex-1">
        {{ title }}
      </h1>
      <slot />
    </div>
  </div>
</template>
