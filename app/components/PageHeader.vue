<script setup lang="ts">
defineProps<{
  title: string
}>()
</script>

<template>
  <div
    class="h-14 flex items-center gap-3 px-6 shrink-0"
    style="border-bottom: 1px solid var(--border-subtle);"
  >
    <h1 class="text-page-title flex-1">{{ title }}</h1>
    <slot />
  </div>
</template>
