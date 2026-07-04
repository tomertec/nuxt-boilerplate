<script setup lang="ts">
defineProps<{
  lines?: number
}>()
</script>

<template>
  <div class="rounded-xl p-4 bg-card animate-pulse">
    <div class="flex items-start justify-between gap-3 mb-3">
      <div
        class="h-4 rounded-md skeleton-shine"
        style="width: 60%;"
      />
      <div class="h-4 w-14 rounded-full skeleton-shine" />
    </div>
    <div
      v-for="n in (lines || 2)"
      :key="n"
      class="h-3 rounded-md skeleton-shine mb-2"
      :style="{ width: n === (lines || 2) ? '40%' : '90%' }"
    />
    <div class="flex items-center justify-between mt-3">
      <div class="h-3 w-20 rounded-md skeleton-shine" />
    </div>
  </div>
</template>
