<script setup lang="ts">
import type { Item } from '~/types'
import { updateItemSchema } from '~~/shared/schemas/item'

const { canEdit } = useRBAC()
const route = useRoute()
const router = useRouter()
const { items, fetchAll, update, remove } = useItems()
const toast = useToast()

const itemId = route.params.id as string
const item = ref<Item | null>(null)

useHead({
  title: computed(() => item.value ? `${item.value.title} — Nuxt Boilerplate` : 'Item — Nuxt Boilerplate'),
})
useSeoMeta({
  ogTitle: 'Item Detail — Nuxt Boilerplate',
  description: 'View and edit item details.',
  ogDescription: 'View and edit item details.',
})

const saving = ref(false)
const deleting = ref(false)
const showDeleteConfirm = ref(false)
const saveErrors = ref<Record<string, string>>({})

onMounted(async () => {
  await fetchAll()
  const found = items.value.find(i => i.id === itemId)
  if (found) {
    item.value = { ...found }
  }
  else {
    router.push('/items')
  }
})

async function handleSave() {
  if (!item.value) return
  const result = updateItemSchema.safeParse({
    title: item.value.title,
    description: item.value.description,
    status: item.value.status,
  })
  if (!result.success) {
    saveErrors.value = {}
    for (const issue of result.error.issues) {
      const key = issue.path[0] as string
      if (!saveErrors.value[key]) saveErrors.value[key] = issue.message
    }
    return
  }
  saveErrors.value = {}
  saving.value = true
  try {
    await update(itemId, {
      title: item.value.title,
      description: item.value.description,
      status: item.value.status,
    })
    toast.add({ title: 'Item saved', color: 'success' })
  }
  finally {
    saving.value = false
  }
}

async function handleDelete() {
  deleting.value = true
  try {
    await remove(itemId)
    toast.add({ title: 'Item deleted', color: 'success' })
    router.push('/items')
  }
  finally {
    deleting.value = false
  }
}
</script>

<template>
  <div v-if="item">
    <PageHeader :title="item.title">
      <UButton
        label="Back"
        icon="i-lucide-arrow-left"
        variant="ghost"
        size="sm"
        @click="() => { router.push('/items') }"
      />
      <UButton
        v-if="canEdit()"
        label="Delete"
        icon="i-lucide-trash-2"
        variant="ghost"
        size="sm"
        color="error"
        @click="() => { showDeleteConfirm = true }"
      />
      <UButton
        v-if="canEdit()"
        label="Save"
        icon="i-lucide-check"
        size="sm"
        :loading="saving"
        @click="handleSave"
      />
    </PageHeader>

    <div class="px-6 py-5 max-w-2xl space-y-5">
      <div class="field-group">
        <label class="field-label">Title</label>
        <input
          v-model="item.title"
          class="field-input"
        >
        <span
          v-if="saveErrors.title"
          class="text-[11px]"
          style="color: var(--error);"
        >{{ saveErrors.title }}</span>
      </div>

      <div class="field-group">
        <label class="field-label">Description</label>
        <textarea
          v-model="item.description"
          class="field-textarea"
          rows="4"
        />
        <span
          v-if="saveErrors.description"
          class="text-[11px]"
          style="color: var(--error);"
        >{{ saveErrors.description }}</span>
      </div>

      <div class="field-group">
        <label class="field-label">Status</label>
        <select
          v-model="item.status"
          class="field-select"
        >
          <option value="active">
            Active
          </option>
          <option value="archived">
            Archived
          </option>
        </select>
      </div>

      <div class="text-[11px] font-mono text-meta">
        Created: {{ new Date(item.createdAt).toLocaleString() }}
      </div>
    </div>

    <!-- Delete confirmation -->
    <UModal v-model:open="showDeleteConfirm">
      <template #content>
        <div class="p-6 space-y-4">
          <h2 class="text-section-title">
            Delete Item
          </h2>
          <p class="text-[13px] text-body">
            Are you sure you want to delete "{{ item.title }}"? This cannot be undone.
          </p>
          <div class="flex justify-end gap-2">
            <UButton
              label="Cancel"
              variant="ghost"
              @click="() => { showDeleteConfirm = false }"
            />
            <UButton
              label="Delete"
              color="error"
              :loading="deleting"
              @click="handleDelete"
            />
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>
