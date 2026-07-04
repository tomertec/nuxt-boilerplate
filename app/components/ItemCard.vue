<script setup lang="ts">
import type { Item } from '~/types'

defineProps<{
  item: Item
}>()
</script>

<template>
  <NuxtLink
    :to="`/items/${item.id}`"
    class="block rounded-xl p-4 focus-ring hover-card bg-card group stagger-item"
  >
    <div class="flex items-start justify-between gap-3 mb-2">
      <h3
        class="text-[14px] font-medium truncate"
        style="color: var(--text-primary);"
      >
        {{ item.title }}
      </h3>
      <span
        class="badge shrink-0"
        :class="item.status === 'active' ? 'badge-success' : 'badge-subtle'"
      >
        {{ item.status }}
      </span>
    </div>
    <p
      v-if="item.description"
      class="text-[12px] text-body line-clamp-2 mb-3"
    >
      {{ item.description }}
    </p>
    <div class="flex items-center justify-between">
      <span class="text-[10px] font-mono text-meta">
        {{ new Date(item.createdAt).toLocaleDateString() }}
      </span>
      <UIcon
        name="i-lucide-arrow-right"
        class="size-3.5 text-meta opacity-0 group-hover:opacity-100 transition-all duration-200 group-hover:translate-x-0.5"
      />
    </div>
  </NuxtLink>
</template>
