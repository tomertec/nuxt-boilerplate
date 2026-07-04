<script setup lang="ts">
definePageMeta({ requiredRole: 'admin' })

useSeoMeta({
  title: 'User Management — Nuxt Boilerplate',
  ogTitle: 'User Management — Nuxt Boilerplate',
  description: 'Manage users and roles.',
  ogDescription: 'Manage users and roles.',
})

interface AdminUser {
  id: string
  name: string
  email: string
  role: string
}

const toast = useToast()
const users = ref<AdminUser[]>([])
const loading = ref(true)
const showDelete = ref(false)
const deleteTarget = ref<AdminUser | null>(null)
const deleting = ref(false)

async function fetchUsers() {
  users.value = await $fetch<AdminUser[]>('/api/admin/users')
}

async function updateRole(user: AdminUser, role: string) {
  await $fetch(`/api/admin/users/${user.id}`, { method: 'PUT', body: { role } })
  user.role = role
  toast.add({ title: `${user.name} is now ${role}`, color: 'success' })
}

async function confirmDelete(user: AdminUser) {
  deleteTarget.value = user
  showDelete.value = true
}

async function handleDelete() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await $fetch(`/api/admin/users/${deleteTarget.value.id}`, { method: 'DELETE' })
    users.value = users.value.filter(u => u.id !== deleteTarget.value!.id)
    showDelete.value = false
    toast.add({ title: 'User deleted', color: 'success' })
  }
  catch (e: any) {
    toast.add({ title: e.data?.message || 'Failed to delete', color: 'error' })
  }
  finally {
    deleting.value = false
  }
}

onMounted(async () => {
  await fetchUsers()
  loading.value = false
})

const roles = ['viewer', 'editor', 'admin']
</script>

<template>
  <div>
    <PageHeader title="User Management" />
    <div class="px-6 py-5 max-w-3xl">
      <div
        v-if="loading"
        class="space-y-3"
      >
        <div
          v-for="n in 3"
          :key="n"
          class="h-14 rounded-xl bg-card animate-pulse"
        />
      </div>

      <div
        v-else
        class="space-y-2"
      >
        <div
          v-for="u in users"
          :key="u.id"
          class="flex items-center gap-4 px-4 py-3 rounded-xl bg-card"
        >
          <div
            class="size-8 rounded-full flex items-center justify-center shrink-0 text-[11px] font-bold text-white"
            style="background: var(--accent);"
          >
            {{ u.name.charAt(0).toUpperCase() }}
          </div>
          <div class="flex-1 min-w-0">
            <div
              class="text-[13px] font-medium"
              style="color: var(--text-primary);"
            >
              {{ u.name }}
            </div>
            <div
              class="text-[11px]"
              style="color: var(--text-tertiary);"
            >
              {{ u.email }}
            </div>
          </div>
          <select
            :value="u.role"
            class="field-select text-[12px] w-24"
            @change="updateRole(u, ($event.target as HTMLSelectElement).value)"
          >
            <option
              v-for="r in roles"
              :key="r"
              :value="r"
            >
              {{ r }}
            </option>
          </select>
          <UButton
            icon="i-lucide-trash-2"
            size="xs"
            variant="ghost"
            color="error"
            @click="confirmDelete(u)"
          />
        </div>
      </div>
    </div>

    <UModal v-model:open="showDelete">
      <template #content>
        <div class="p-6 space-y-4">
          <h2 class="text-section-title">
            Delete User
          </h2>
          <p class="text-[13px] text-body">
            Are you sure you want to delete <strong>{{ deleteTarget?.name }}</strong>? This cannot be undone.
          </p>
          <div class="flex justify-end gap-2">
            <UButton
              label="Cancel"
              variant="ghost"
              @click="() => { showDelete = false }"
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
