# Tier 4 — Production Features Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add four production-readiness features: data table with server-side pagination/sorting, cookie-based session auth, Zod schema validation (shared client+server), and Docker containerization.

**Architecture:** Data table uses a new `/api/items/list` endpoint with query params for page/sort/filter, rendered with Nuxt UI's `UTable`. Auth replaces the in-memory stub with Nitro's `useSession()` cookie sessions and a `users.json` store. Zod schemas are shared between client forms and server endpoints via a `shared/` directory. Docker uses a multi-stage build with Bun.

**Tech Stack:** Nuxt UI v3 (`UTable`, `UPagination`), Nitro `useSession()`, Zod, Docker + multi-stage Bun build.

---

## Feature 14: Data Table with Sorting & Pagination

### Task 1: Server-Side Paginated List Endpoint

**Files:**
- Create: `server/api/items/list.get.ts`

**Step 1: Create the paginated endpoint**

```ts
import type { Item } from '~/types'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const page = Math.max(1, Number(query.page) || 1)
  const perPage = Math.min(100, Math.max(1, Number(query.perPage) || 10))
  const sortBy = (query.sortBy as string) || 'createdAt'
  const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc'
  const search = ((query.search as string) || '').toLowerCase()

  let items = await readDb<Item[]>('items.json')

  // Search filter
  if (search) {
    items = items.filter(i =>
      i.title.toLowerCase().includes(search) || i.description.toLowerCase().includes(search)
    )
  }

  // Sort
  items.sort((a, b) => {
    const aVal = a[sortBy as keyof Item] || ''
    const bVal = b[sortBy as keyof Item] || ''
    const cmp = String(aVal).localeCompare(String(bVal))
    return sortOrder === 'asc' ? cmp : -cmp
  })

  // Paginate
  const total = items.length
  const totalPages = Math.ceil(total / perPage)
  const start = (page - 1) * perPage
  const data = items.slice(start, start + perPage)

  return { data, total, page, perPage, totalPages }
})
```

**Step 2: Commit**

```bash
git add server/api/items/list.get.ts
git commit -m "feat: add paginated items list endpoint with sort and search"
```

---

### Task 2: Data Table Page

**Files:**
- Create: `app/pages/items/table.vue`

**Step 1: Create the table page**

```vue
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
  } finally {
    loading.value = false
  }
}

function handleSort(column: string) {
  if (sortBy.value === column) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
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
        <UButton label="Card View" icon="i-lucide-layout-grid" size="sm" variant="ghost" />
      </NuxtLink>
    </PageHeader>

    <div class="px-6 py-5 space-y-4">
      <!-- Search -->
      <input
        v-model="search"
        class="field-search"
        placeholder="Search items..."
      />

      <!-- Table -->
      <div class="rounded-xl overflow-hidden" style="border: 1px solid var(--border-subtle);">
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
                  <UIcon v-if="col.sortable" :name="sortIcon(col.key)" class="size-3.5" style="color: var(--text-disabled);" />
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td :colspan="columns.length" class="px-4 py-12 text-center">
                <UIcon name="i-lucide-loader-2" class="size-5 animate-spin" style="color: var(--text-disabled);" />
              </td>
            </tr>
            <tr v-else-if="!result.data.length">
              <td :colspan="columns.length" class="px-4 py-12 text-center text-[12px]" style="color: var(--text-disabled);">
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
                  <NuxtLink :to="`/items/${item.id}`" class="font-medium" style="color: var(--accent);">
                    {{ item.title }}
                  </NuxtLink>
                </td>
                <td class="px-4 py-3 truncate max-w-xs" style="color: var(--text-secondary);">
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
                <td class="px-4 py-3 text-[12px] font-mono" style="color: var(--text-tertiary);">
                  {{ new Date(item.createdAt).toLocaleDateString() }}
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div v-if="result.totalPages > 1" class="flex items-center justify-between">
        <span class="text-[12px]" style="color: var(--text-tertiary);">
          {{ (result.page - 1) * result.perPage + 1 }}–{{ Math.min(result.page * result.perPage, result.total) }}
          of {{ result.total }}
        </span>
        <div class="flex gap-1">
          <UButton
            icon="i-lucide-chevron-left"
            size="xs"
            variant="ghost"
            :disabled="page <= 1"
            @click="page--"
          />
          <template v-for="p in result.totalPages" :key="p">
            <UButton
              v-if="p === 1 || p === result.totalPages || Math.abs(p - page) <= 1"
              :label="String(p)"
              size="xs"
              :variant="p === page ? 'solid' : 'ghost'"
              @click="page = p"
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
            @click="page++"
          />
        </div>
      </div>
    </div>
  </div>
</template>
```

**Step 2: Add a "Table View" button to the existing items page**

In `app/pages/items/index.vue`, inside `<PageHeader>` slot, add before the "New Item" button:

```vue
<NuxtLink to="/items/table">
  <UButton label="Table View" icon="i-lucide-table-2" size="sm" variant="ghost" />
</NuxtLink>
```

**Step 3: Verify**

Run: `bun run dev`, navigate to `/items/table`.
Expected: Table with sortable column headers, search, pagination controls. Click column header to sort.

**Step 4: Commit**

```bash
git add app/pages/items/table.vue app/pages/items/index.vue
git commit -m "feat: add data table page with pagination and column sorting"
```

---

## Feature 17: Cookie-Based Session Auth

### Task 3: Auth Server Endpoints

**Files:**
- Create: `server/api/auth/login.post.ts`
- Create: `server/api/auth/register.post.ts`
- Create: `server/api/auth/logout.post.ts`
- Create: `server/api/auth/me.get.ts`
- Modify: `nuxt.config.ts` (add session secret)

**Step 1: Add session secret to nuxt.config.ts**

Add inside the existing `nitro` config:

```ts
nitro: {
  experimental: {
    websocket: true,
  },
  runtimeConfig: {
    session: {
      password: process.env.NUXT_SESSION_PASSWORD || 'at-least-32-characters-long-secret-for-dev-only!!',
    },
  },
},
```

**Step 2: Create login endpoint** `server/api/auth/login.post.ts`:

```ts
interface User {
  id: string
  name: string
  email: string
  password: string
}

export default defineEventHandler(async (event) => {
  const { email, password } = await readBody<{ email: string; password: string }>(event)

  if (!email || !password) {
    throw createError({ statusCode: 400, statusMessage: 'Email and password are required' })
  }

  const users = await readDb<User[]>('users.json')
  const user = users.find(u => u.email === email && u.password === password)

  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid credentials' })
  }

  const session = await useSession(event, { password: useRuntimeConfig().session.password })
  await session.update({ userId: user.id, name: user.name, email: user.email })

  return { user: { id: user.id, name: user.name, email: user.email } }
})
```

**Step 3: Create register endpoint** `server/api/auth/register.post.ts`:

```ts
interface User {
  id: string
  name: string
  email: string
  password: string
}

export default defineEventHandler(async (event) => {
  const { name, email, password } = await readBody<{ name: string; email: string; password: string }>(event)

  if (!name || !email || !password) {
    throw createError({ statusCode: 400, statusMessage: 'All fields are required' })
  }

  const users = await readDb<User[]>('users.json')

  if (users.find(u => u.email === email)) {
    throw createError({ statusCode: 409, statusMessage: 'Email already registered' })
  }

  const user: User = {
    id: crypto.randomUUID(),
    name,
    email,
    password,
  }

  users.push(user)
  await writeDb('users.json', users)

  const session = await useSession(event, { password: useRuntimeConfig().session.password })
  await session.update({ userId: user.id, name: user.name, email: user.email })

  return { user: { id: user.id, name: user.name, email: user.email } }
})
```

**Step 4: Create logout endpoint** `server/api/auth/logout.post.ts`:

```ts
export default defineEventHandler(async (event) => {
  const session = await useSession(event, { password: useRuntimeConfig().session.password })
  await session.clear()
  return { ok: true }
})
```

**Step 5: Create me endpoint** `server/api/auth/me.get.ts`:

```ts
export default defineEventHandler(async (event) => {
  const session = await useSession(event, { password: useRuntimeConfig().session.password })
  if (!session.data?.userId) {
    return { user: null }
  }
  return {
    user: {
      id: session.data.userId,
      name: session.data.name,
      email: session.data.email,
    },
  }
})
```

**Step 6: Seed users data**

Create `data/users.json`:

```json
[]
```

**Step 7: Commit**

```bash
git add server/api/auth/ nuxt.config.ts data/users.json
git commit -m "feat: add cookie-based session auth endpoints"
```

---

### Task 4: Replace In-Memory Auth Composable

**Files:**
- Modify: `app/composables/useAuth.ts` (rewrite)

**Step 1: Rewrite the composable to use the API**

Replace the full contents of `app/composables/useAuth.ts`:

```ts
interface AuthUser {
  id: string
  name: string
  email: string
}

const user = ref<AuthUser | null>(null)
const isAuthenticated = computed(() => !!user.value)
const loading = ref(false)

export function useAuth() {
  async function fetchUser() {
    try {
      const res = await $fetch<{ user: AuthUser | null }>('/api/auth/me')
      user.value = res.user
    } catch {
      user.value = null
    }
  }

  async function login(email: string, password: string) {
    loading.value = true
    try {
      const res = await $fetch<{ user: AuthUser }>('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      })
      user.value = res.user
      navigateTo('/')
    } finally {
      loading.value = false
    }
  }

  async function register(name: string, email: string, password: string) {
    loading.value = true
    try {
      const res = await $fetch<{ user: AuthUser }>('/api/auth/register', {
        method: 'POST',
        body: { name, email, password },
      })
      user.value = res.user
      navigateTo('/')
    } finally {
      loading.value = false
    }
  }

  async function logout() {
    await $fetch('/api/auth/logout', { method: 'POST' })
    user.value = null
    navigateTo('/auth/login')
  }

  return { user, isAuthenticated, loading, login, register, logout, fetchUser }
}
```

**Step 2: Update app.vue to fetch session on mount**

In `app/app.vue`, add `fetchUser` to the onMounted call:

```ts
const { fetchUser } = useAuth()

onMounted(async () => {
  await Promise.all([fetchItems(), loadTheme(), fetchNotifications(), fetchUser()])
})
```

**Step 3: Update login page to handle errors**

In `app/pages/auth/login.vue`, update `handleLogin`:

```ts
const toast = useToast()

async function handleLogin() {
  loading.value = true
  try {
    await login(email.value, password.value)
  } catch (e: any) {
    toast.add({ title: e.data?.message || 'Login failed', color: 'error' })
  } finally {
    loading.value = false
  }
}
```

**Step 4: Update register page to handle errors**

In `app/pages/auth/register.vue`, update `handleRegister`:

```ts
const toast = useToast()

async function handleRegister() {
  loading.value = true
  try {
    await register(name.value, email.value, password.value)
  } catch (e: any) {
    toast.add({ title: e.data?.message || 'Registration failed', color: 'error' })
  } finally {
    loading.value = false
  }
}
```

**Step 5: Enable auth middleware**

In `app/middleware/auth.ts`, uncomment the redirect line:

```ts
export default defineNuxtRouteMiddleware((to) => {
  const { isAuthenticated } = useAuth()
  if (to.path.startsWith('/auth')) return
  if (!isAuthenticated.value) return navigateTo('/auth/login')
})
```

**Step 6: Add user display + logout button to sidebar**

In `app/app.vue`, add a user section at the bottom of the sidebar (before the theme toggle):

```vue
<!-- User -->
<div v-if="authUser" :class="sidebarCollapsed ? 'px-1.5 pb-1' : 'px-2.5 pb-1'">
  <div
    class="flex items-center rounded-lg"
    :class="sidebarCollapsed ? 'justify-center px-0 py-2' : 'gap-2 px-3 py-2'"
  >
    <div
      class="size-6 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold text-white"
      style="background: var(--accent);"
    >
      {{ authUser.name.charAt(0).toUpperCase() }}
    </div>
    <template v-if="!sidebarCollapsed">
      <div class="flex-1 min-w-0">
        <div class="text-[12px] font-medium truncate" style="color: var(--text-primary);">{{ authUser.name }}</div>
        <div class="text-[10px] truncate" style="color: var(--text-disabled);">{{ authUser.email }}</div>
      </div>
      <button
        class="size-6 flex items-center justify-center rounded-md transition-colors focus-ring press-scale"
        style="color: var(--text-tertiary);"
        title="Sign out"
        @click="authLogout"
      >
        <UIcon name="i-lucide-log-out" class="size-3.5" />
      </button>
    </template>
  </div>
</div>
```

And in the `<script setup>` of `app.vue`, add:

```ts
const { user: authUser, logout: authLogout, fetchUser } = useAuth()
```

**Step 7: Verify**

Run: `bun run dev`.
1. Navigate to `/auth/register`, create an account.
2. Should redirect to dashboard, user avatar in sidebar.
3. Refresh — session persists (cookie).
4. Click logout — redirects to login.

**Step 8: Commit**

```bash
git add app/composables/useAuth.ts app/app.vue app/pages/auth/login.vue app/pages/auth/register.vue app/middleware/auth.ts
git commit -m "feat: replace in-memory auth with cookie-based session auth"
```

---

## Feature 22: Zod Schema Validation

### Task 5: Install Zod and Create Shared Schemas

**Files:**
- Run: `bun add zod`
- Create: `shared/schemas/item.ts`
- Create: `shared/schemas/auth.ts`

**Step 1: Install Zod**

```bash
bun add zod
```

**Step 2: Create item schemas** `shared/schemas/item.ts`:

```ts
import { z } from 'zod'

export const createItemSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
  description: z.string().max(2000, 'Description too long').default(''),
})

export const updateItemSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title too long').optional(),
  description: z.string().max(2000, 'Description too long').optional(),
  status: z.enum(['active', 'archived']).optional(),
})

export type CreateItemInput = z.infer<typeof createItemSchema>
export type UpdateItemInput = z.infer<typeof updateItemSchema>
```

**Step 3: Create auth schemas** `shared/schemas/auth.ts`:

```ts
import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export const registerSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
```

**Step 4: Commit**

```bash
git add shared/ package.json bun.lockb
git commit -m "feat: add Zod schemas for item and auth validation"
```

---

### Task 6: Apply Zod Validation to Server Endpoints

**Files:**
- Modify: `server/api/items/index.post.ts`
- Modify: `server/api/items/[id].put.ts`
- Modify: `server/api/auth/login.post.ts`
- Modify: `server/api/auth/register.post.ts`

**Step 1: Update item create endpoint**

Replace the body parsing in `server/api/items/index.post.ts`:

```ts
import type { Item } from '~/types'
import { createItemSchema } from '~~/shared/schemas/item'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const parsed = createItemSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues.map(i => i.message).join(', '),
    })
  }

  const items = await readDb<Item[]>('items.json')

  const item: Item = {
    id: crypto.randomUUID(),
    title: parsed.data.title,
    description: parsed.data.description,
    status: 'active',
    createdAt: new Date().toISOString(),
  }

  items.push(item)
  await writeDb('items.json', items)
  return item
})
```

**Step 2: Update item update endpoint**

Replace `server/api/items/[id].put.ts`:

```ts
import type { Item } from '~/types'
import { updateItemSchema } from '~~/shared/schemas/item'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)
  const parsed = updateItemSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues.map(i => i.message).join(', '),
    })
  }

  const items = await readDb<Item[]>('items.json')
  const index = items.findIndex(i => i.id === id)

  if (index === -1) {
    throw createError({ statusCode: 404, statusMessage: 'Item not found' })
  }

  items[index] = { ...items[index], ...parsed.data, id: items[index]!.id, createdAt: items[index]!.createdAt }
  await writeDb('items.json', items)
  return items[index]
})
```

**Step 3: Update auth login endpoint**

At the top of `server/api/auth/login.post.ts`, replace the manual validation:

```ts
import { loginSchema } from '~~/shared/schemas/auth'

// Inside the handler, replace the body parsing:
const body = await readBody(event)
const parsed = loginSchema.safeParse(body)

if (!parsed.success) {
  throw createError({
    statusCode: 400,
    statusMessage: parsed.error.issues.map(i => i.message).join(', '),
  })
}

const { email, password } = parsed.data
```

**Step 4: Update auth register endpoint**

Same pattern in `server/api/auth/register.post.ts`:

```ts
import { registerSchema } from '~~/shared/schemas/auth'

// Inside the handler, replace the body parsing:
const body = await readBody(event)
const parsed = registerSchema.safeParse(body)

if (!parsed.success) {
  throw createError({
    statusCode: 400,
    statusMessage: parsed.error.issues.map(i => i.message).join(', '),
  })
}

const { name, email, password } = parsed.data
```

**Step 5: Commit**

```bash
git add server/api/items/index.post.ts server/api/items/[id].put.ts server/api/auth/login.post.ts server/api/auth/register.post.ts
git commit -m "feat: add Zod validation to item and auth server endpoints"
```

---

### Task 7: Client-Side Zod Validation on Forms

**Files:**
- Modify: `app/pages/auth/login.vue`
- Modify: `app/pages/auth/register.vue`
- Modify: `app/pages/items/index.vue` (create modal)
- Modify: `app/pages/items/[id].vue` (edit form)

**Step 1: Add client validation to login page**

In `app/pages/auth/login.vue`, add field error display. Update the script:

```ts
import { loginSchema } from '~~/shared/schemas/auth'

const errors = ref<Record<string, string>>({})

function validate() {
  const result = loginSchema.safeParse({ email: email.value, password: password.value })
  if (!result.success) {
    errors.value = {}
    for (const issue of result.error.issues) {
      const key = issue.path[0] as string
      if (!errors.value[key]) errors.value[key] = issue.message
    }
    return false
  }
  errors.value = {}
  return true
}
```

Update `handleLogin` to call `validate()` first:

```ts
async function handleLogin() {
  if (!validate()) return
  // ... rest of login logic
}
```

Add error display below each input in the template:

```vue
<span v-if="errors.email" class="text-[11px]" style="color: var(--error);">{{ errors.email }}</span>
```

**Step 2: Same pattern for register page**

Import `registerSchema`, add errors ref, validate function, and error display spans under each field.

**Step 3: Add validation to item create modal**

In `app/pages/items/index.vue`, import `createItemSchema`, validate before calling `create()`:

```ts
import { createItemSchema } from '~~/shared/schemas/item'

const createErrors = ref<Record<string, string>>({})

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
  // ... existing create logic
}
```

Add error spans in the create modal template.

**Step 4: Add validation to item edit form**

In `app/pages/items/[id].vue`, import `updateItemSchema`, validate before calling `update()`.

**Step 5: Verify**

Run: `bun run dev`.
1. Try to create an item with empty title — should show "Title is required".
2. Try to register with a 3-char password — should show "Password must be at least 6 characters".

**Step 6: Commit**

```bash
git add app/pages/auth/login.vue app/pages/auth/register.vue app/pages/items/index.vue app/pages/items/[id].vue
git commit -m "feat: add client-side Zod validation to auth and item forms"
```

---

## Feature 27: Docker & Docker Compose

### Task 8: Dockerfile

**Files:**
- Create: `Dockerfile`
- Create: `.dockerignore`

**Step 1: Create `.dockerignore`**

```
node_modules
.nuxt
.output
dist
.git
*.log
bun.lockb
data/uploads/*
docs/
```

**Step 2: Create `Dockerfile`**

```dockerfile
# Stage 1: Install dependencies
FROM oven/bun:1 AS deps
WORKDIR /app
COPY package.json bun.lockb ./
RUN bun install --frozen-lockfile

# Stage 2: Build
FROM oven/bun:1 AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN bun run build

# Stage 3: Production
FROM node:20-slim AS production
WORKDIR /app

COPY --from=build /app/.output ./.output
COPY --from=build /app/data ./data

ENV HOST=0.0.0.0
ENV PORT=3000
ENV NODE_ENV=production

EXPOSE 3000

CMD ["node", ".output/server/index.mjs"]
```

**Step 3: Commit**

```bash
git add Dockerfile .dockerignore
git commit -m "feat: add multi-stage Dockerfile with Bun build"
```

---

### Task 9: Docker Compose

**Files:**
- Create: `docker-compose.yml`

**Step 1: Create docker-compose.yml**

```yaml
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - NUXT_SESSION_PASSWORD=change-this-to-a-secure-32-char-secret!!
    volumes:
      - app-data:/app/data
    restart: unless-stopped

volumes:
  app-data:
```

**Step 2: Commit**

```bash
git add docker-compose.yml
git commit -m "feat: add docker-compose.yml for one-command deploy"
```

---

### Task 10: Final Typecheck and Verification

**Step 1: Run typecheck**

Run: `bun run typecheck`
Expected: No new type errors beyond pre-existing ones.

**Step 2: Verify all new features**

- `/items/table` — paginated table with sort and search
- `/auth/register` → create account → session persists on refresh → logout
- Item create with empty title shows validation error
- `docker build -t nuxt-boilerplate .` builds successfully (if Docker available)

**Step 3: Final commit if any fixes needed**

```bash
git add -A
git commit -m "feat: add Tier 4 production features — data table, session auth, Zod validation, Docker"
```
