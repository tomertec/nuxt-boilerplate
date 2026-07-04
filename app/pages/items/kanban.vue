<script setup lang="ts">
import draggable from 'vuedraggable'
import type { Item } from '~/types'

useSeoMeta({
  title: 'Kanban — Nuxt Boilerplate',
  ogTitle: 'Kanban — Nuxt Boilerplate',
  description: 'Drag-and-drop kanban board for items.',
  ogDescription: 'Drag-and-drop kanban board for items.',
})

const { items, fetchAll, update } = useItems()
const loading = ref(true)

const activeList = ref<Item[]>([])
const archivedList = ref<Item[]>([])

watch(() => items.value, (v) => {
  activeList.value = v.filter(i => i.status === 'active')
  archivedList.value = v.filter(i => i.status === 'archived')
}, { immediate: true })

async function onDragEnd() {
  for (const item of activeList.value) {
    if (item.status !== 'active') {
      await update(item.id, { status: 'active' })
    }
  }
  for (const item of archivedList.value) {
    if (item.status !== 'archived') {
      await update(item.id, { status: 'archived' })
    }
  }
}

onMounted(async () => {
  await fetchAll()
  loading.value = false
})

const columns = [
  { key: 'active' as const, label: 'Active', items: activeList, color: 'var(--success)' },
  { key: 'archived' as const, label: 'Archived', items: archivedList, color: 'var(--text-disabled)' },
]
</script>

<template>
  <div>
    <PageHeader title="Kanban">
      <NuxtLink to="/items">
        <UButton
          label="Card View"
          icon="i-lucide-layout-grid"
          size="sm"
          variant="ghost"
        />
      </NuxtLink>
      <NuxtLink to="/items/table">
        <UButton
          label="Table View"
          icon="i-lucide-table-2"
          size="sm"
          variant="ghost"
        />
      </NuxtLink>
    </PageHeader>

    <div class="px-6 py-5">
      <div
        v-if="loading"
        class="flex gap-4"
      >
        <div
          v-for="n in 2"
          :key="n"
          class="flex-1 rounded-xl p-4 bg-card animate-pulse h-64"
        />
      </div>
      <div
        v-else
        class="flex gap-4 min-h-[400px]"
      >
        <div
          v-for="col in columns"
          :key="col.key"
          class="flex-1 rounded-xl p-4"
          style="background: var(--surface-inset);"
        >
          <div class="flex items-center gap-2 mb-3">
            <span
              class="size-2 rounded-full"
              :style="{ background: col.color }"
            />
            <span
              class="text-[13px] font-semibold"
              style="color: var(--text-primary);"
            >{{ col.label }}</span>
            <span
              class="text-[11px] font-mono"
              style="color: var(--text-disabled);"
            >{{ col.items.value.length }}</span>
          </div>
          <draggable
            v-model="col.items.value"
            group="items"
            item-key="id"
            class="space-y-2 min-h-[100px]"
            ghost-class="opacity-40"
            @end="onDragEnd"
          >
            <template #item="{ element }">
              <NuxtLink
                :to="`/items/${element.id}`"
                class="block rounded-lg p-3 bg-card hover-card cursor-grab active:cursor-grabbing"
              >
                <div
                  class="text-[13px] font-medium"
                  style="color: var(--text-primary);"
                >{{ element.title }}</div>
                <div
                  v-if="element.description"
                  class="text-[11px] mt-1 truncate"
                  style="color: var(--text-tertiary);"
                >
                  {{ element.description }}
                </div>
              </NuxtLink>
            </template>
          </draggable>
        </div>
      </div>
    </div>
  </div>
</template>
