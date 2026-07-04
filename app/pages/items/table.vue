<script setup lang="ts">
import type { Item } from '~/types'

useSeoMeta({
  title: 'Items Table — Nuxt Boilerplate',
  ogTitle: 'Items Table — Nuxt Boilerplate',
  description: 'Paginated data table with sorting and search.',
  ogDescription: 'Paginated data table with sorting and search.',
})

interface PaginatedResponse {
  data: Item[]
  total: number
  page: number
  perPage: number
  totalPages: number
}

const search = ref('')
const page = ref(1)
const perPage = ref(10)
const sortBy = ref('createdAt')
const sortOrder = ref<'asc' | 'desc'>('desc')
const loading = ref(true)
const result = ref<PaginatedResponse>({ data: [], total: 0, page: 1, perPage: 10, totalPages: 0 })

async function fetchPage() {
  loading.value = true
  try {
    result.value = await $fetch<PaginatedResponse>('/api/items/list', {
      query: {
        page: page.value,
        perPage: perPage.value,
        sortBy: sortBy.value,
        sortOrder: sortOrder.value,
        search: search.value || undefined,
      },
    })
  }
  finally {
    loading.value = false
  }
}

function handleSort(column: string) {
  if (sortBy.value === column) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  }
  else {
    sortBy.value = column
    sortOrder.value = 'asc'
  }
  page.value = 1
  fetchPage()
}

function sortIcon(column: string) {
  if (sortBy.value !== column) return 'i-lucide-arrows-up-down'
  return sortOrder.value === 'asc' ? 'i-lucide-arrow-up' : 'i-lucide-arrow-down'
}

// Debounced search
let searchTimeout: ReturnType<typeof setTimeout>
watch(search, () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    page.value = 1
    fetchPage()
  }, 300)
})

watch(page, () => fetchPage())

onMounted(() => fetchPage())

const columns = [
  { key: 'title', label: 'Title', sortable: true },
  { key: 'description', label: 'Description', sortable: false },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'createdAt', label: 'Created', sortable: true },
]
</script>

<template>
  <div>
    <PageHeader title="Items Table">
      <NuxtLink to="/items">
        <UButton
          label="Card View"
          icon="i-lucide-layout-grid"
          size="sm"
          variant="ghost"
        />
      </NuxtLink>
    </PageHeader>

    <div class="px-6 py-5 space-y-4">
      <!-- Search -->
      <input
        v-model="search"
        class="field-search"
        placeholder="Search items..."
      >

      <!-- Table -->
      <div
        class="rounded-xl overflow-hidden"
        style="border: 1px solid var(--border-subtle);"
      >
        <table class="w-full text-[13px]">
          <thead>
            <tr style="background: var(--surface-raised); border-bottom: 1px solid var(--border-subtle);">
              <th
                v-for="col in columns"
                :key="col.key"
                class="px-4 py-3 text-left font-medium"
                :class="{ 'cursor-pointer select-none': col.sortable }"
                style="color: var(--text-secondary);"
                @click="col.sortable && handleSort(col.key)"
              >
                <div class="flex items-center gap-1.5">
                  {{ col.label }}
                  <UIcon
                    v-if="col.sortable"
                    :name="sortIcon(col.key)"
                    class="size-3.5"
                    style="color: var(--text-disabled);"
                  />
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td
                :colspan="columns.length"
                class="px-4 py-12 text-center"
              >
                <UIcon
                  name="i-lucide-loader-2"
                  class="size-5 animate-spin"
                  style="color: var(--text-disabled);"
                />
              </td>
            </tr>
            <tr v-else-if="!result.data.length">
              <td
                :colspan="columns.length"
                class="px-4 py-12 text-center text-[12px]"
                style="color: var(--text-disabled);"
              >
                No items found
              </td>
            </tr>
            <template v-else>
              <tr
                v-for="item in result.data"
                :key="item.id"
                class="transition-colors"
                style="border-bottom: 1px solid var(--border-subtle);"
                @mouseenter="($event.currentTarget as HTMLElement).style.background = 'var(--surface-hover)'"
                @mouseleave="($event.currentTarget as HTMLElement).style.background = 'transparent'"
              >
                <td class="px-4 py-3">
                  <NuxtLink
                    :to="`/items/${item.id}`"
                    class="font-medium"
                    style="color: var(--accent);"
                  >
                    {{ item.title }}
                  </NuxtLink>
                </td>
                <td
                  class="px-4 py-3 truncate max-w-xs"
                  style="color: var(--text-secondary);"
                >
                  {{ item.description || '—' }}
                </td>
                <td class="px-4 py-3">
                  <span
                    class="text-[11px] font-medium px-2 py-0.5 rounded-full"
                    :style="{
                      background: item.status === 'active' ? 'var(--success-muted, rgba(34,197,94,0.1))' : 'var(--surface-inset)',
                      color: item.status === 'active' ? 'var(--success)' : 'var(--text-disabled)',
                    }"
                  >
                    {{ item.status }}
                  </span>
                </td>
                <td
                  class="px-4 py-3 text-[12px] font-mono"
                  style="color: var(--text-tertiary);"
                >
                  {{ new Date(item.createdAt).toLocaleDateString() }}
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div
        v-if="result.totalPages > 1"
        class="flex items-center justify-between"
      >
        <span
          class="text-[12px]"
          style="color: var(--text-tertiary);"
        >
          {{ (result.page - 1) * result.perPage + 1 }}–{{ Math.min(result.page * result.perPage, result.total) }}
          of {{ result.total }}
        </span>
        <div class="flex gap-1">
          <UButton
            icon="i-lucide-chevron-left"
            size="xs"
            variant="ghost"
            :disabled="page <= 1"
            @click="() => { page-- }"
          />
          <template
            v-for="p in result.totalPages"
            :key="p"
          >
            <UButton
              v-if="p === 1 || p === result.totalPages || Math.abs(p - page) <= 1"
              :label="String(p)"
              size="xs"
              :variant="p === page ? 'solid' : 'ghost'"
              @click="() => { page = p }"
            />
            <span
              v-else-if="p === 2 || p === result.totalPages - 1"
              class="px-1 text-[11px]"
              style="color: var(--text-disabled);"
            >…</span>
          </template>
          <UButton
            icon="i-lucide-chevron-right"
            size="xs"
            variant="ghost"
            :disabled="page >= result.totalPages"
            @click="() => { page++ }"
          />
        </div>
      </div>
    </div>
  </div>
</template>
