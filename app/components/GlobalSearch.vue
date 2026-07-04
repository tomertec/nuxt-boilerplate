<script setup lang="ts">
const { items } = useItems()
const router = useRouter()

const open = defineModel<boolean>('open', { default: false })
const search = ref('')

// Register Cmd+K shortcut
if (import.meta.client) {
  const handler = (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault()
      open.value = true
    }
  }
  onMounted(() => document.addEventListener('keydown', handler))
  onUnmounted(() => document.removeEventListener('keydown', handler))
}

interface SearchResult {
  id: string
  label: string
  description?: string
  icon: string
  to: string
  category: string
}

const results = computed<SearchResult[]>(() => {
  const q = search.value.toLowerCase()
  const pages: SearchResult[] = [
    { id: 'nav-dashboard', label: 'Dashboard', description: 'Home page with stats', icon: 'i-lucide-layout-dashboard', to: '/', category: 'Pages' },
    { id: 'nav-items', label: 'Items', description: 'Manage your items', icon: 'i-lucide-box', to: '/items', category: 'Pages' },
    { id: 'nav-graph', label: 'Graph', description: 'Interactive visualization', icon: 'i-lucide-workflow', to: '/graph', category: 'Pages' },
    { id: 'nav-settings', label: 'Settings', description: 'Theme & preferences', icon: 'i-lucide-settings', to: '/settings', category: 'Pages' },
  ]
  const itemResults: SearchResult[] = items.value.map(item => ({
    id: `item-${item.id}`,
    label: item.title,
    description: item.description || item.status,
    icon: 'i-lucide-file-text',
    to: `/items/${item.id}`,
    category: 'Items',
  }))
  const all = [...pages, ...itemResults]
  if (!q) return all
  return all.filter(r =>
    r.label.toLowerCase().includes(q) || r.description?.toLowerCase().includes(q),
  )
})

const grouped = computed(() => {
  const groups: Record<string, SearchResult[]> = {}
  for (const r of results.value) {
    (groups[r.category] ??= []).push(r)
  }
  return groups
})

function select(result: SearchResult) {
  router.push(result.to)
  open.value = false
  search.value = ''
}
</script>

<template>
  <UModal v-model:open="open">
    <template #content>
      <div style="background: var(--surface-overlay);">
        <div
          class="flex items-center gap-3 px-4 py-3"
          style="border-bottom: 1px solid var(--border-subtle);"
        >
          <UIcon
            name="i-lucide-search"
            class="size-4 shrink-0"
            style="color: var(--text-disabled);"
          />
          <input
            v-model="search"
            class="flex-1 bg-transparent outline-none text-[14px]"
            style="color: var(--text-primary); font-family: var(--font-sans);"
            placeholder="Search pages, items..."
            autofocus
          >
          <kbd
            class="text-[10px] font-mono px-1.5 py-0.5 rounded"
            style="background: var(--badge-subtle-bg); color: var(--text-disabled);"
          >ESC</kbd>
        </div>
        <div class="max-h-[320px] overflow-y-auto p-2">
          <template v-if="Object.keys(grouped).length">
            <div
              v-for="(groupItems, category) in grouped"
              :key="category"
              class="mb-2"
            >
              <div class="px-2 py-1">
                <span
                  class="text-[10px] font-semibold uppercase tracking-wider"
                  style="color: var(--text-disabled);"
                >{{ category }}</span>
              </div>
              <button
                v-for="result in groupItems"
                :key="result.id"
                class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors hover-bg"
                @click="select(result)"
              >
                <UIcon
                  :name="result.icon"
                  class="size-4 shrink-0"
                  style="color: var(--text-tertiary);"
                />
                <div class="flex-1 min-w-0">
                  <div
                    class="text-[13px] font-medium truncate"
                    style="color: var(--text-primary);"
                  >
                    {{ result.label }}
                  </div>
                  <div
                    v-if="result.description"
                    class="text-[11px] truncate"
                    style="color: var(--text-disabled);"
                  >
                    {{ result.description }}
                  </div>
                </div>
                <UIcon
                  name="i-lucide-arrow-right"
                  class="size-3 shrink-0"
                  style="color: var(--text-disabled);"
                />
              </button>
            </div>
          </template>
          <div
            v-else
            class="px-3 py-8 text-center"
          >
            <span
              class="text-[12px]"
              style="color: var(--text-disabled);"
            >No results found</span>
          </div>
        </div>
      </div>
    </template>
  </UModal>
</template>
