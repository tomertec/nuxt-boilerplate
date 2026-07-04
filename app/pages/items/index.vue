<script setup lang="ts">
import { createItemSchema } from '~~/shared/schemas/item'

useSeoMeta({
  title: 'Items — Nuxt Boilerplate',
  ogTitle: 'Items — Nuxt Boilerplate',
  description: 'Browse, create, and manage items with search and import/export.',
  ogDescription: 'Browse, create, and manage items with search and import/export.',
})

const { canEdit } = useRBAC()
const { items, fetchAll, create } = useItems()
const toast = useToast()

const search = ref('')
const showCreate = ref(false)
const newItem = ref({ title: '', description: '' })
const creating = ref(false)
const loading = ref(true)
const createErrors = ref<Record<string, string>>({})

function exportItems(format: 'json' | 'csv') {
  window.open(`/api/items/export?format=${format}`, '_blank')
}

const fileInput = ref<HTMLInputElement | null>(null)

async function importItems(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  try {
    const text = await file.text()
    const data = JSON.parse(text)
    const result = await $fetch<{ added: number }>('/api/items/import', { method: 'POST', body: data })
    await fetchAll()
    toast.add({ title: `${result.added} items imported`, color: 'success' })
  }
  catch {
    toast.add({ title: 'Import failed', description: 'Invalid JSON file', color: 'error' })
  }
  if (fileInput.value) fileInput.value.value = ''
}

const filteredItems = computed(() => {
  if (!search.value) return items.value
  const q = search.value.toLowerCase()
  return items.value.filter(i =>
    i.title.toLowerCase().includes(q) || i.description.toLowerCase().includes(q),
  )
})

onMounted(async () => {
  await fetchAll()
  loading.value = false
})

async function handleCreate() {
  const result = createItemSchema.safeParse(newItem.value)
  if (!result.success) {
    createErrors.value = {}
    for (const issue of result.error.issues) {
      const key = issue.path[0] as string
      if (!createErrors.value[key]) createErrors.value[key] = issue.message
    }
    return
  }
  createErrors.value = {}
  creating.value = true
  try {
    await create(newItem.value)
    showCreate.value = false
    newItem.value = { title: '', description: '' }
    toast.add({ title: 'Item created', color: 'success' })
  }
  finally {
    creating.value = false
  }
}
</script>

<template>
  <div>
    <PageHeader title="Items">
      <span class="font-mono text-[11px] text-meta">{{ items.length }}</span>
      <NuxtLink to="/items/kanban">
        <UButton
          label="Kanban"
          icon="i-lucide-columns-3"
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
      <UButton
        label="Export JSON"
        icon="i-lucide-download"
        size="sm"
        variant="ghost"
        @click="exportItems('json')"
      />
      <UButton
        label="Export CSV"
        icon="i-lucide-file-spreadsheet"
        size="sm"
        variant="ghost"
        @click="exportItems('csv')"
      />
      <UButton
        v-if="canEdit()"
        label="Import"
        icon="i-lucide-upload"
        size="sm"
        variant="ghost"
        @click="fileInput?.click()"
      />
      <input
        v-if="canEdit()"
        ref="fileInput"
        type="file"
        accept=".json"
        class="hidden"
        @change="importItems"
      >
      <UButton
        v-if="canEdit()"
        label="New Item"
        icon="i-lucide-plus"
        size="sm"
        @click="() => { showCreate = true }"
      />
    </PageHeader>

    <div class="px-6 py-5 space-y-4">
      <!-- Search -->
      <input
        v-model="search"
        class="field-search"
        placeholder="Search items..."
      >

      <!-- Loading skeletons -->
      <div
        v-if="loading"
        class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3"
      >
        <SkeletonCard
          v-for="n in 6"
          :key="n"
        />
      </div>

      <template v-else>
        <!-- Grid -->
        <div
          v-if="filteredItems.length"
          class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3"
        >
          <ItemCard
            v-for="item in filteredItems"
            :key="item.id"
            :item="item"
          />
        </div>

        <!-- Empty state -->
        <div
          v-else
          class="flex flex-col items-center justify-center py-16"
        >
          <div class="empty-illustration empty-float mb-4">
            <div
              class="size-16 rounded-2xl flex items-center justify-center"
              style="background: var(--accent-muted); border: 1px solid var(--accent-glow);"
            >
              <UIcon
                name="i-lucide-box"
                class="size-7"
                style="color: var(--accent);"
              />
            </div>
          </div>
          <h3
            class="text-[14px] font-medium mb-1"
            style="color: var(--text-primary);"
          >
            No items yet
          </h3>
          <p class="text-[12px] text-label mb-4">
            Create your first item to get started.
          </p>
          <UButton
            label="Create Item"
            icon="i-lucide-plus"
            size="sm"
            @click="() => { showCreate = true }"
          />
        </div>
      </template>
    </div>

    <!-- Create Modal -->
    <UModal v-model:open="showCreate">
      <template #content>
        <div class="p-6 space-y-4">
          <h2 class="text-section-title">
            New Item
          </h2>
          <div class="field-group">
            <label class="field-label">Title</label>
            <input
              v-model="newItem.title"
              class="field-input"
              placeholder="Item title..."
            >
            <span
              v-if="createErrors.title"
              class="text-[11px]"
              style="color: var(--error);"
            >{{ createErrors.title }}</span>
          </div>
          <div class="field-group">
            <label class="field-label">Description</label>
            <textarea
              v-model="newItem.description"
              class="field-textarea"
              placeholder="Optional description..."
              rows="3"
            />
            <span
              v-if="createErrors.description"
              class="text-[11px]"
              style="color: var(--error);"
            >{{ createErrors.description }}</span>
          </div>
          <div class="flex justify-end gap-2">
            <UButton
              label="Cancel"
              variant="ghost"
              @click="() => { showCreate = false }"
            />
            <UButton
              label="Create"
              :loading="creating"
              @click="handleCreate"
            />
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>
