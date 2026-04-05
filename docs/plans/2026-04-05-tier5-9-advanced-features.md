# Tiers 5–9 Advanced Features Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add 14 production features: dashboard charts, kanban board, activity log, RBAC, user management, GitHub OAuth, i18n, dark mode assets, keyboard shortcuts, SQLite/Drizzle, rate limiting, health check, email/password-reset, and Playwright E2E tests.

**Architecture:** Features are grouped by dependency. SQLite (Task 14) replaces JSON files — all subsequent server features use Drizzle ORM. RBAC (Tasks 7-9) extends the existing auth system. i18n wraps existing UI. Playwright tests validate the full stack end-to-end.

**Tech Stack:** Chart.js, vuedraggable, Drizzle ORM + better-sqlite3, @nuxtjs/i18n, Playwright, Resend (email), Nitro middleware (rate limiting), GitHub OAuth.

**Execution order matters:** SQLite (Task 14) should be done before activity log, rate limiting, health check, user management, and email features since those benefit from real DB. The plan is ordered accordingly.

---

## Feature 28: Dashboard Charts

### Task 1: Install Chart.js and Create Chart Component

**Files:**
- Run: `bun add chart.js vue-chartjs`
- Create: `app/components/DashboardChart.vue`

**Step 1: Install**

```bash
bun add chart.js vue-chartjs
```

**Step 2: Create `app/components/DashboardChart.vue`**

```vue
<script setup lang="ts">
import { Line, Doughnut } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Filler,
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Filler)

const props = defineProps<{
  type: 'line' | 'doughnut'
  data: any
  options?: any
}>()

const defaultOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false }, tooltip: { enabled: true } },
  scales: props.type === 'line' ? {
    x: { display: false },
    y: { display: false },
  } : undefined,
  elements: props.type === 'line' ? {
    line: { tension: 0.4, borderWidth: 2 },
    point: { radius: 0 },
  } : undefined,
  ...props.options,
}))
</script>

<template>
  <div class="relative">
    <ClientOnly>
      <Line v-if="type === 'line'" :data="data" :options="defaultOptions" />
      <Doughnut v-else-if="type === 'doughnut'" :data="data" :options="defaultOptions" />
    </ClientOnly>
  </div>
</template>
```

**Step 3: Commit**

```bash
git add app/components/DashboardChart.vue package.json
git commit -m "feat: add DashboardChart component with Chart.js"
```

---

### Task 2: Add Charts to Dashboard

**Files:**
- Create: `server/api/stats.get.ts`
- Modify: `app/pages/index.vue`

**Step 1: Create stats endpoint** `server/api/stats.get.ts`:

```ts
import type { Item } from '~/types'
import type { Notification } from '~/types'

export default defineEventHandler(async () => {
  const items = await readDb<Item[]>('items.json')
  const notifications = await readDb<Notification[]>('notifications.json')

  const active = items.filter(i => i.status === 'active').length
  const archived = items.filter(i => i.status === 'archived').length

  // Items created per day (last 7 days)
  const now = new Date()
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now)
    d.setDate(d.getDate() - (6 - i))
    return d.toISOString().split('T')[0]
  })
  const itemsByDay = last7.map(day => items.filter(i => i.createdAt.startsWith(day)).length)

  const unreadNotifications = notifications.filter(n => !n.read).length

  return {
    items: { total: items.length, active, archived },
    notifications: { total: notifications.length, unread: unreadNotifications },
    itemsByDay: { labels: last7.map(d => d.slice(5)), data: itemsByDay },
  }
})
```

**Step 2: Update dashboard page**

In `app/pages/index.vue`, add a charts section after the stat cards. Add a new `stats` ref fetched from `/api/stats`, and render two chart cards: a line sparkline for "Items this week" and a doughnut for "Item status" (active vs archived). Use the existing `bg-card` and `text-section-title` CSS classes. Wrap charts in a 2-column grid.

The stat cards section should also be updated to show: Items count, Active count, Notifications count, and Unread count (using data from the stats endpoint instead of just `items.length`).

**Step 3: Commit**

```bash
git add server/api/stats.get.ts app/pages/index.vue
git commit -m "feat: add dashboard charts with sparkline and doughnut"
```

---

## Feature 29: Kanban Board

### Task 3: Create Kanban Page

**Files:**
- Run: `bun add vuedraggable@next`
- Create: `app/pages/items/kanban.vue`
- Modify: `app/pages/items/index.vue` (add Kanban View button)

**Step 1: Install**

```bash
bun add vuedraggable@next
```

**Step 2: Create `app/pages/items/kanban.vue`**

A kanban board with two columns (Active / Archived). Items can be dragged between columns, which triggers a status update via the existing `PUT /api/items/:id` endpoint. Each column has a header with a count badge. Cards show title and description preview. Use `vuedraggable` for drag-and-drop.

```vue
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
const toast = useToast()
const loading = ref(true)

const activeItems = computed(() => items.value.filter(i => i.status === 'active'))
const archivedItems = computed(() => items.value.filter(i => i.status === 'archived'))

// Local mutable copies for draggable
const activeList = ref<Item[]>([])
const archivedList = ref<Item[]>([])

watch(activeItems, (v) => { activeList.value = [...v] }, { immediate: true })
watch(archivedItems, (v) => { archivedList.value = [...v] }, { immediate: true })

async function onDragEnd() {
  // Diff: find items that changed column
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
        <UButton label="Card View" icon="i-lucide-layout-grid" size="sm" variant="ghost" />
      </NuxtLink>
      <NuxtLink to="/items/table">
        <UButton label="Table View" icon="i-lucide-table-2" size="sm" variant="ghost" />
      </NuxtLink>
    </PageHeader>

    <div class="px-6 py-5">
      <div v-if="loading" class="flex gap-4">
        <div v-for="n in 2" :key="n" class="flex-1 rounded-xl p-4 bg-card animate-pulse h-64" />
      </div>
      <div v-else class="flex gap-4 min-h-[400px]">
        <div
          v-for="col in columns"
          :key="col.key"
          class="flex-1 rounded-xl p-4"
          style="background: var(--surface-inset);"
        >
          <div class="flex items-center gap-2 mb-3">
            <span class="size-2 rounded-full" :style="{ background: col.color }" />
            <span class="text-[13px] font-semibold" style="color: var(--text-primary);">{{ col.label }}</span>
            <span class="text-[11px] font-mono" style="color: var(--text-disabled);">{{ col.items.value.length }}</span>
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
                <div class="text-[13px] font-medium" style="color: var(--text-primary);">{{ element.title }}</div>
                <div v-if="element.description" class="text-[11px] mt-1 truncate" style="color: var(--text-tertiary);">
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
```

**Step 3: Add Kanban View button** to `app/pages/items/index.vue` in `<PageHeader>` slot, before the Table View button:

```vue
<NuxtLink to="/items/kanban">
  <UButton label="Kanban" icon="i-lucide-columns-3" size="sm" variant="ghost" />
</NuxtLink>
```

**Step 4: Commit**

```bash
git add app/pages/items/kanban.vue app/pages/items/index.vue package.json
git commit -m "feat: add kanban board with drag-and-drop status changes"
```

---

## Feature 30: Activity Log

### Task 4: Activity Log Server Utils and Endpoint

**Files:**
- Modify: `app/types/index.ts` (add ActivityEvent interface)
- Create: `server/utils/activity.ts`
- Create: `server/api/activity.get.ts`

**Step 1: Add type** to `app/types/index.ts`:

```ts
export interface ActivityEvent {
  id: string
  action: 'item.created' | 'item.updated' | 'item.deleted' | 'user.login' | 'user.register'
  subject: string
  detail?: string
  userId?: string
  userName?: string
  createdAt: string
}
```

**Step 2: Create `server/utils/activity.ts`**:

```ts
import type { ActivityEvent } from '~/types'

export async function logActivity(event: Omit<ActivityEvent, 'id' | 'createdAt'>) {
  const events = await readDb<ActivityEvent[]>('activity.json')
  events.push({
    ...event,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  })
  // Keep last 200 events
  if (events.length > 200) events.splice(0, events.length - 200)
  await writeDb('activity.json', events)
}
```

**Step 3: Create `server/api/activity.get.ts`**:

```ts
import type { ActivityEvent } from '~/types'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const limit = Math.min(100, Number(query.limit) || 50)
  const events = await readDb<ActivityEvent[]>('activity.json')
  return events.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit)
})
```

**Step 4: Create `data/activity.json`** with content: `[]`

**Step 5: Wire activity logging into existing endpoints**

Add `logActivity()` calls at the end of:
- `server/api/items/index.post.ts`: `await logActivity({ action: 'item.created', subject: item.title })`
- `server/api/items/[id].put.ts`: `await logActivity({ action: 'item.updated', subject: items[index]!.title })`
- `server/api/items/[id].delete.ts`: `await logActivity({ action: 'item.deleted', subject: 'Item removed' })`
- `server/api/auth/login.post.ts`: `await logActivity({ action: 'user.login', subject: user.name, userId: user.id, userName: user.name })`
- `server/api/auth/register.post.ts`: `await logActivity({ action: 'user.register', subject: user.name, userId: user.id, userName: user.name })`

**Step 6: Commit**

```bash
git add app/types/index.ts server/utils/activity.ts server/api/activity.get.ts data/activity.json server/api/items/ server/api/auth/login.post.ts server/api/auth/register.post.ts
git commit -m "feat: add activity log with server-side event tracking"
```

---

### Task 5: Activity Timeline Page

**Files:**
- Create: `app/pages/activity.vue`
- Modify: `app/app.vue` (add nav link)

**Step 1: Create `app/pages/activity.vue`**

A timeline page that fetches from `/api/activity` and renders events as a vertical timeline. Each event shows: icon (based on action type), action description, timestamp (relative). Use the design system CSS variables.

Action icons:
- `item.created` → `i-lucide-plus-circle` / success color
- `item.updated` → `i-lucide-edit` / accent color
- `item.deleted` → `i-lucide-trash-2` / error color
- `user.login` → `i-lucide-log-in` / accent color
- `user.register` → `i-lucide-user-plus` / success color

**Step 2: Add nav link** to `app/app.vue` navLinks array:

```ts
{ label: 'Activity', icon: 'i-lucide-activity', to: '/activity' },
```

Add it after 'Items' and before 'Graph'.

**Step 3: Commit**

```bash
git add app/pages/activity.vue app/app.vue
git commit -m "feat: add activity timeline page"
```

---

## Feature 31: Role-Based Access Control

### Task 6: Add Role to User System

**Files:**
- Modify: `app/types/index.ts` (add UserRole type)
- Modify: `server/api/auth/register.post.ts` (add default role)
- Modify: `server/api/auth/me.get.ts` (return role)
- Modify: `server/api/auth/login.post.ts` (store role in session)
- Modify: `app/composables/useAuth.ts` (add role to AuthUser)

**Step 1: Add to `app/types/index.ts`**:

```ts
export type UserRole = 'admin' | 'editor' | 'viewer'
```

**Step 2: Update register endpoint** — add `role: 'editor'` as default when creating a user. The first registered user gets `role: 'admin'` (check `users.length === 0`).

**Step 3: Update login endpoint** — include `role` in session update: `await session.update({ userId: user.id, name: user.name, email: user.email, role: user.role })`

**Step 4: Update me endpoint** — return `role: session.data.role` in the user object.

**Step 5: Update `AuthUser` interface** in `app/composables/useAuth.ts`:

```ts
interface AuthUser {
  id: string
  name: string
  email: string
  role: 'admin' | 'editor' | 'viewer'
}
```

**Step 6: Commit**

```bash
git add app/types/index.ts server/api/auth/ app/composables/useAuth.ts
git commit -m "feat: add role field to user system"
```

---

### Task 7: RBAC Composable and Middleware

**Files:**
- Create: `app/composables/useRBAC.ts`
- Modify: `app/middleware/auth.ts` (add role checking)

**Step 1: Create `app/composables/useRBAC.ts`**:

```ts
import type { UserRole } from '~/types'

export function useRBAC() {
  const { user } = useAuth()

  function hasRole(role: UserRole): boolean {
    if (!user.value) return false
    const hierarchy: UserRole[] = ['viewer', 'editor', 'admin']
    return hierarchy.indexOf(user.value.role) >= hierarchy.indexOf(role)
  }

  function isAdmin(): boolean {
    return user.value?.role === 'admin'
  }

  function canEdit(): boolean {
    return hasRole('editor')
  }

  return { hasRole, isAdmin, canEdit }
}
```

**Step 2: Update auth middleware** to support route-level role requirements. Use `definePageMeta({ requiredRole: 'admin' })` pattern. In `app/middleware/auth.ts`:

```ts
export default defineNuxtRouteMiddleware((to) => {
  const { isAuthenticated, user } = useAuth()

  if (to.path.startsWith('/auth')) return

  if (!isAuthenticated.value) return navigateTo('/auth/login')

  // Check route-level role requirement
  const requiredRole = to.meta.requiredRole as string | undefined
  if (requiredRole && user.value) {
    const hierarchy = ['viewer', 'editor', 'admin']
    if (hierarchy.indexOf(user.value.role) < hierarchy.indexOf(requiredRole)) {
      return navigateTo('/')
    }
  }
})
```

**Step 3: Commit**

```bash
git add app/composables/useRBAC.ts app/middleware/auth.ts
git commit -m "feat: add RBAC composable and role-based route middleware"
```

---

### Task 8: Apply RBAC to UI

**Files:**
- Modify: `app/pages/items/index.vue` (hide create/import for viewers)
- Modify: `app/pages/items/[id].vue` (hide edit/delete for viewers)
- Modify: `app/app.vue` (show admin badge, conditionally show admin nav)

**Step 1:** In items pages, use `const { canEdit } = useRBAC()` and wrap the New Item button, import button, delete button, and save button with `v-if="canEdit()"`.

**Step 2:** In app.vue, add an "Admin" nav link (to `/admin/users`) that only shows if `isAdmin()`. Show a small role badge under the user name in the sidebar.

**Step 3: Commit**

```bash
git add app/pages/items/index.vue app/pages/items/[id].vue app/app.vue
git commit -m "feat: apply RBAC to items UI and sidebar"
```

---

## Feature 32: User Management Page

### Task 9: User Management API and Page

**Files:**
- Create: `server/api/admin/users.get.ts`
- Create: `server/api/admin/users/[id].put.ts`
- Create: `server/api/admin/users/[id].delete.ts`
- Create: `server/utils/auth.ts` (shared session helper)
- Create: `app/pages/admin/users.vue`

**Step 1: Create shared auth helper** `server/utils/auth.ts`:

```ts
import type { UserRole } from '~/types'

export async function requireRole(event: any, role: UserRole) {
  const session = await useSession(event, { password: (useRuntimeConfig() as any).session.password })
  if (!session.data?.userId) {
    throw createError({ statusCode: 401, statusMessage: 'Not authenticated' })
  }
  const hierarchy: UserRole[] = ['viewer', 'editor', 'admin']
  if (hierarchy.indexOf(session.data.role as UserRole) < hierarchy.indexOf(role)) {
    throw createError({ statusCode: 403, statusMessage: 'Insufficient permissions' })
  }
  return session.data
}
```

**Step 2: Create list endpoint** `server/api/admin/users.get.ts`:

```ts
interface User { id: string; name: string; email: string; password: string; role: string }

export default defineEventHandler(async (event) => {
  await requireRole(event, 'admin')
  const users = await readDb<User[]>('users.json')
  return users.map(({ password, ...u }) => u)
})
```

**Step 3: Create update endpoint** `server/api/admin/users/[id].put.ts` — admin-only, allows changing `role` and `name`.

**Step 4: Create delete endpoint** `server/api/admin/users/[id].delete.ts` — admin-only, prevents self-deletion.

**Step 5: Create `app/pages/admin/users.vue`** — admin-only page (`definePageMeta({ requiredRole: 'admin' })`). Table listing all users with name, email, role. Dropdown to change role. Delete button with confirmation modal.

**Step 6: Commit**

```bash
git add server/utils/auth.ts server/api/admin/ app/pages/admin/users.vue
git commit -m "feat: add admin user management page with role editing"
```

---

## Feature 33: GitHub OAuth

### Task 10: GitHub OAuth Server Routes

**Files:**
- Create: `server/api/auth/github.get.ts` (redirect to GitHub)
- Create: `server/api/auth/github/callback.get.ts` (handle callback)
- Modify: `nuxt.config.ts` (add GitHub OAuth runtimeConfig)

**Step 1: Add runtimeConfig** to `nuxt.config.ts`:

```ts
runtimeConfig: {
  session: { ... },
  github: {
    clientId: process.env.GITHUB_CLIENT_ID || '',
    clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
  },
},
```

**Step 2: Create `server/api/auth/github.get.ts`** — redirects to `https://github.com/login/oauth/authorize?client_id=...&redirect_uri=.../api/auth/github/callback&scope=user:email`

**Step 3: Create `server/api/auth/github/callback.get.ts`** — exchanges code for access token, fetches GitHub user profile, creates or finds user in `users.json`, sets session, redirects to `/`.

**Step 4: Add "Sign in with GitHub" button** to `app/pages/auth/login.vue`:

```vue
<div class="relative my-4">
  <div class="absolute inset-0 flex items-center"><div class="w-full" style="border-top: 1px solid var(--border-subtle);"></div></div>
  <div class="relative flex justify-center"><span class="px-2 text-[11px]" style="background: var(--surface-base); color: var(--text-disabled);">or</span></div>
</div>
<UButton
  label="Continue with GitHub"
  icon="i-lucide-github"
  variant="soft"
  block
  @click="navigateTo('/api/auth/github', { external: true })"
/>
```

**Step 5: Commit**

```bash
git add server/api/auth/github.get.ts server/api/auth/github/ nuxt.config.ts app/pages/auth/login.vue
git commit -m "feat: add GitHub OAuth login"
```

---

### Task 10b: Google OAuth Server Routes

**Files:**
- Create: `server/api/auth/google.get.ts` (redirect to Google)
- Create: `server/api/auth/google/callback.get.ts` (handle callback)
- Modify: `nuxt.config.ts` (add Google OAuth runtimeConfig)
- Modify: `app/pages/auth/login.vue` (add Google button)

**Step 1: Add runtimeConfig** to `nuxt.config.ts` (alongside github):

```ts
runtimeConfig: {
  session: { ... },
  github: { ... },
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
  },
},
```

**Step 2: Create `server/api/auth/google.get.ts`**

Redirects to Google OAuth2 authorization endpoint:

```ts
export default defineEventHandler((event) => {
  const config = (useRuntimeConfig() as any).google
  const redirectUri = getRequestURL(event).origin + '/api/auth/google/callback'
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    prompt: 'select_account',
  })
  return sendRedirect(event, `https://accounts.google.com/o/oauth2/v2/auth?${params}`)
})
```

**Step 3: Create `server/api/auth/google/callback.get.ts`**

Exchanges authorization code for tokens, fetches user profile from Google's userinfo endpoint, creates or finds user in DB (with `password: 'oauth:google'` marker), sets session, redirects to `/`.

```ts
export default defineEventHandler(async (event) => {
  const { code } = getQuery(event)
  if (!code) throw createError({ statusCode: 400, statusMessage: 'Missing code' })

  const config = (useRuntimeConfig() as any).google
  const redirectUri = getRequestURL(event).origin + '/api/auth/google/callback'

  // Exchange code for tokens
  const tokenRes = await $fetch<any>('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: {
      code,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    },
  })

  // Fetch user profile
  const profile = await $fetch<any>('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: { Authorization: `Bearer ${tokenRes.access_token}` },
  })

  // Find or create user
  const users = await readDb<any[]>('users.json')
  let user = users.find(u => u.email === profile.email)
  if (!user) {
    user = {
      id: crypto.randomUUID(),
      name: profile.name || profile.email.split('@')[0],
      email: profile.email,
      password: 'oauth:google',
      role: users.length === 0 ? 'admin' : 'editor',
    }
    users.push(user)
    await writeDb('users.json', users)
  }

  const session = await useSession(event, { password: (useRuntimeConfig() as any).session.password })
  await session.update({ userId: user.id, name: user.name, email: user.email, role: user.role })

  return sendRedirect(event, '/')
})
```

**Step 4: Add "Continue with Google" button** to `app/pages/auth/login.vue` (after the GitHub button):

```vue
<UButton
  label="Continue with Google"
  icon="i-lucide-chrome"
  variant="soft"
  block
  class="mt-2"
  @click="navigateTo('/api/auth/google', { external: true })"
/>
```

**Step 5: Commit**

```bash
git add server/api/auth/google.get.ts server/api/auth/google/ nuxt.config.ts app/pages/auth/login.vue
git commit -m "feat: add Google OAuth login"
```

---

### Task 10c: Microsoft OAuth Server Routes

**Files:**
- Create: `server/api/auth/microsoft.get.ts` (redirect to Microsoft)
- Create: `server/api/auth/microsoft/callback.get.ts` (handle callback)
- Modify: `nuxt.config.ts` (add Microsoft OAuth runtimeConfig)
- Modify: `app/pages/auth/login.vue` (add Microsoft button)

**Step 1: Add runtimeConfig** to `nuxt.config.ts` (alongside github/google):

```ts
runtimeConfig: {
  session: { ... },
  github: { ... },
  google: { ... },
  microsoft: {
    clientId: process.env.MICROSOFT_CLIENT_ID || '',
    clientSecret: process.env.MICROSOFT_CLIENT_SECRET || '',
    tenantId: process.env.MICROSOFT_TENANT_ID || 'common',
  },
},
```

**Step 2: Create `server/api/auth/microsoft.get.ts`**

Redirects to Microsoft identity platform authorization endpoint:

```ts
export default defineEventHandler((event) => {
  const config = (useRuntimeConfig() as any).microsoft
  const tenant = config.tenantId || 'common'
  const redirectUri = getRequestURL(event).origin + '/api/auth/microsoft/callback'
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile User.Read',
    response_mode: 'query',
  })
  return sendRedirect(event, `https://login.microsoftonline.com/${tenant}/oauth2/v2.0/authorize?${params}`)
})
```

**Step 3: Create `server/api/auth/microsoft/callback.get.ts`**

Exchanges code for tokens via Microsoft's token endpoint, fetches user profile from Microsoft Graph API (`https://graph.microsoft.com/v1.0/me`), creates or finds user in DB (with `password: 'oauth:microsoft'` marker), sets session, redirects to `/`.

```ts
export default defineEventHandler(async (event) => {
  const { code } = getQuery(event)
  if (!code) throw createError({ statusCode: 400, statusMessage: 'Missing code' })

  const config = (useRuntimeConfig() as any).microsoft
  const tenant = config.tenantId || 'common'
  const redirectUri = getRequestURL(event).origin + '/api/auth/microsoft/callback'

  // Exchange code for tokens
  const tokenRes = await $fetch<any>(`https://login.microsoftonline.com/${tenant}/oauth2/v2.0/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code: code as string,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
      scope: 'openid email profile User.Read',
    }).toString(),
  })

  // Fetch user profile from Microsoft Graph
  const profile = await $fetch<any>('https://graph.microsoft.com/v1.0/me', {
    headers: { Authorization: `Bearer ${tokenRes.access_token}` },
  })

  const email = profile.mail || profile.userPrincipalName
  const name = profile.displayName || email.split('@')[0]

  // Find or create user
  const users = await readDb<any[]>('users.json')
  let user = users.find(u => u.email === email)
  if (!user) {
    user = {
      id: crypto.randomUUID(),
      name,
      email,
      password: 'oauth:microsoft',
      role: users.length === 0 ? 'admin' : 'editor',
    }
    users.push(user)
    await writeDb('users.json', users)
  }

  const session = await useSession(event, { password: (useRuntimeConfig() as any).session.password })
  await session.update({ userId: user.id, name: user.name, email: user.email, role: user.role })

  return sendRedirect(event, '/')
})
```

**Step 4: Add "Continue with Microsoft" button** to `app/pages/auth/login.vue` (after the Google button):

```vue
<UButton
  label="Continue with Microsoft"
  icon="i-lucide-building-2"
  variant="soft"
  block
  class="mt-2"
  @click="navigateTo('/api/auth/microsoft', { external: true })"
/>
```

**Step 5: Update `docker-compose.yml`** — add the new OAuth env vars as placeholders:

```yaml
environment:
  - NODE_ENV=production
  - NUXT_SESSION_PASSWORD=change-this-to-a-secure-32-char-secret!!
  - GITHUB_CLIENT_ID=
  - GITHUB_CLIENT_SECRET=
  - GOOGLE_CLIENT_ID=
  - GOOGLE_CLIENT_SECRET=
  - MICROSOFT_CLIENT_ID=
  - MICROSOFT_CLIENT_SECRET=
  - MICROSOFT_TENANT_ID=common
```

**Step 6: Commit**

```bash
git add server/api/auth/microsoft.get.ts server/api/auth/microsoft/ nuxt.config.ts app/pages/auth/login.vue docker-compose.yml
git commit -m "feat: add Microsoft OAuth login"
```

---

## Feature 34: i18n with Language Switcher

### Task 11: Install and Configure i18n

**Files:**
- Run: `bun add @nuxtjs/i18n`
- Modify: `nuxt.config.ts` (add i18n module)
- Create: `i18n/locales/en.json`
- Create: `i18n/locales/he.json`

**Step 1: Install**

```bash
bun add @nuxtjs/i18n
```

**Step 2: Add module** to `nuxt.config.ts`:

```ts
modules: ['@nuxt/ui', '@nuxtjs/i18n'],
i18n: {
  locales: [
    { code: 'en', name: 'English', file: 'en.json', dir: 'ltr' },
    { code: 'he', name: 'עברית', file: 'he.json', dir: 'rtl' },
  ],
  defaultLocale: 'en',
  lazy: true,
  langDir: 'i18n/locales',
  strategy: 'no_prefix',
},
```

**Step 3: Create `i18n/locales/en.json`**:

```json
{
  "nav": {
    "dashboard": "Dashboard",
    "items": "Items",
    "activity": "Activity",
    "graph": "Graph",
    "demos": "Demos",
    "settings": "Settings",
    "admin": "Admin"
  },
  "auth": {
    "signIn": "Sign in",
    "signUp": "Create account",
    "email": "Email",
    "password": "Password",
    "name": "Name",
    "logout": "Sign out",
    "noAccount": "Don't have an account?",
    "hasAccount": "Already have an account?"
  },
  "common": {
    "search": "Search",
    "create": "Create",
    "save": "Save",
    "cancel": "Cancel",
    "delete": "Delete",
    "loading": "Loading...",
    "noResults": "No results found"
  },
  "dashboard": {
    "title": "Dashboard",
    "welcome": "Welcome to Nuxt Boilerplate",
    "quickActions": "Quick Actions"
  },
  "items": {
    "title": "Items",
    "newItem": "New Item",
    "noItems": "No items yet",
    "createFirst": "Create your first item to get started."
  }
}
```

**Step 4: Create `i18n/locales/he.json`** — Hebrew translations for the same keys. Set RTL direction.

**Step 5: Commit**

```bash
git add nuxt.config.ts i18n/ package.json
git commit -m "feat: add i18n with English and Hebrew locales"
```

---

### Task 12: Language Switcher and Apply Translations

**Files:**
- Create: `app/components/LanguageSwitcher.vue`
- Modify: `app/app.vue` (add switcher to sidebar, apply $t() to nav labels)

**Step 1: Create `app/components/LanguageSwitcher.vue`**:

```vue
<script setup lang="ts">
const { locale, locales, setLocale } = useI18n()

const available = computed(() =>
  (locales.value as any[]).map(l => ({
    code: l.code,
    name: l.name,
  }))
)
</script>

<template>
  <UPopover>
    <button
      class="flex items-center justify-center size-7 rounded-lg transition-all duration-150 focus-ring press-scale"
      style="color: var(--text-tertiary);"
    >
      <UIcon name="i-lucide-languages" class="size-4" />
    </button>
    <template #content>
      <div class="p-1">
        <button
          v-for="l in available"
          :key="l.code"
          class="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] text-left transition-colors"
          :style="{
            color: locale === l.code ? 'var(--accent)' : 'var(--text-primary)',
            background: locale === l.code ? 'var(--accent-muted)' : undefined,
          }"
          @click="setLocale(l.code)"
        >
          {{ l.name }}
        </button>
      </div>
    </template>
  </UPopover>
</template>
```

**Step 2: Add to sidebar** in `app/app.vue` between notifications and theme toggle. Also update `navLinks` to use `$t()`:

```ts
const { t } = useI18n()
const navLinks = computed(() => [
  { label: t('nav.dashboard'), icon: 'i-lucide-layout-dashboard', to: '/' },
  { label: t('nav.items'), icon: 'i-lucide-box', to: '/items' },
  { label: t('nav.activity'), icon: 'i-lucide-activity', to: '/activity' },
  { label: t('nav.graph'), icon: 'i-lucide-workflow', to: '/graph' },
  { label: t('nav.demos'), icon: 'i-lucide-flask-conical', to: '/demo' },
  { label: t('nav.settings'), icon: 'i-lucide-settings', to: '/settings' },
])
```

**Step 3: Commit**

```bash
git add app/components/LanguageSwitcher.vue app/app.vue
git commit -m "feat: add language switcher and apply i18n to navigation"
```

---

## Feature 35: Dark Mode Asset Swapping

### Task 13: ColorModeImage Component

**Files:**
- Create: `app/components/ColorModeImage.vue`
- Create: `public/img/logo-light.svg`
- Create: `public/img/logo-dark.svg`

**Step 1: Create `app/components/ColorModeImage.vue`**:

```vue
<script setup lang="ts">
const props = defineProps<{
  light: string
  dark: string
  alt?: string
  class?: string
}>()

const colorMode = useColorMode()
const src = computed(() => colorMode.value === 'dark' ? props.dark : props.light)
</script>

<template>
  <ClientOnly>
    <img :src="src" :alt="alt" :class="$props.class" />
    <template #fallback>
      <img :src="light" :alt="alt" :class="$props.class" />
    </template>
  </ClientOnly>
</template>
```

**Step 2: Create placeholder SVG logos** — simple SVG files with different fill colors. `logo-light.svg` uses dark text, `logo-dark.svg` uses light text.

**Step 3: Use in sidebar brand** — replace the icon in `app/app.vue` brand section with `<ColorModeImage>` (optional — can be demonstrated in a demo page instead).

**Step 4: Commit**

```bash
git add app/components/ColorModeImage.vue public/img/
git commit -m "feat: add ColorModeImage component for dark mode asset swapping"
```

---

## Feature 36: Keyboard Shortcuts Panel

### Task 14: Shortcuts Overlay

**Files:**
- Create: `app/components/KeyboardShortcuts.vue`
- Modify: `app/app.vue` (register ? key handler, add component)

**Step 1: Create `app/components/KeyboardShortcuts.vue`**:

```vue
<script setup lang="ts">
const open = defineModel<boolean>('open', { default: false })

const shortcuts = [
  { keys: ['⌘', 'K'], description: 'Open search' },
  { keys: ['?'], description: 'Show keyboard shortcuts' },
  { keys: ['G', 'H'], description: 'Go to dashboard' },
  { keys: ['G', 'I'], description: 'Go to items' },
  { keys: ['G', 'A'], description: 'Go to activity' },
  { keys: ['G', 'S'], description: 'Go to settings' },
]
</script>

<template>
  <UModal v-model:open="open">
    <template #content>
      <div style="background: var(--surface-overlay);">
        <div class="px-4 py-3 flex items-center justify-between" style="border-bottom: 1px solid var(--border-subtle);">
          <span class="text-[14px] font-semibold" style="color: var(--text-primary);">Keyboard Shortcuts</span>
          <kbd class="text-[10px] font-mono px-1.5 py-0.5 rounded" style="background: var(--badge-subtle-bg); color: var(--text-disabled);">ESC</kbd>
        </div>
        <div class="p-2">
          <div
            v-for="shortcut in shortcuts"
            :key="shortcut.description"
            class="flex items-center justify-between px-3 py-2"
          >
            <span class="text-[13px]" style="color: var(--text-secondary);">{{ shortcut.description }}</span>
            <div class="flex gap-1">
              <kbd
                v-for="key in shortcut.keys"
                :key="key"
                class="min-w-[24px] h-6 flex items-center justify-center text-[11px] font-mono rounded px-1.5"
                style="background: var(--surface-raised); border: 1px solid var(--border-subtle); color: var(--text-primary);"
              >
                {{ key }}
              </kbd>
            </div>
          </div>
        </div>
      </div>
    </template>
  </UModal>
</template>
```

**Step 2: Register keyboard handlers** in `app/app.vue`:

Add a `showShortcuts` ref. Register a keydown handler for `?` that opens the modal and `G` followed by `H/I/A/S` for navigation. Add `<KeyboardShortcuts v-model:open="showShortcuts" />` next to `<GlobalSearch>`.

**Step 3: Commit**

```bash
git add app/components/KeyboardShortcuts.vue app/app.vue
git commit -m "feat: add keyboard shortcuts panel with ? key trigger"
```

---

## Feature 37: SQLite + Drizzle ORM

### Task 15: Install and Configure Drizzle

**Files:**
- Run: `bun add drizzle-orm better-sqlite3` and `bun add -d drizzle-kit @types/better-sqlite3`
- Create: `server/db/schema.ts`
- Create: `server/db/index.ts`
- Create: `drizzle.config.ts`
- Add script to `package.json`

**Step 1: Install**

```bash
bun add drizzle-orm better-sqlite3
bun add -d drizzle-kit @types/better-sqlite3
```

**Step 2: Create schema** `server/db/schema.ts`:

```ts
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  role: text('role', { enum: ['admin', 'editor', 'viewer'] }).notNull().default('editor'),
  createdAt: text('created_at').notNull(),
})

export const items = sqliteTable('items', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull().default(''),
  status: text('status', { enum: ['active', 'archived'] }).notNull().default('active'),
  createdAt: text('created_at').notNull(),
})

export const notifications = sqliteTable('notifications', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description'),
  type: text('type', { enum: ['info', 'success', 'warning', 'error'] }).notNull().default('info'),
  read: integer('read', { mode: 'boolean' }).notNull().default(false),
  createdAt: text('created_at').notNull(),
})

export const activityEvents = sqliteTable('activity_events', {
  id: text('id').primaryKey(),
  action: text('action').notNull(),
  subject: text('subject').notNull(),
  detail: text('detail'),
  userId: text('user_id'),
  userName: text('user_name'),
  createdAt: text('created_at').notNull(),
})
```

**Step 3: Create DB connection** `server/db/index.ts`:

```ts
import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { join } from 'path'
import { fileURLToPath } from 'url'
import * as schema from './schema'

const dbPath = join(fileURLToPath(import.meta.url), '..', '..', '..', 'data', 'sqlite.db')
const sqlite = new Database(dbPath)
sqlite.pragma('journal_mode = WAL')

export const db = drizzle(sqlite, { schema })
export { schema }
```

**Step 4: Create `drizzle.config.ts`**:

```ts
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  schema: './server/db/schema.ts',
  out: './server/db/migrations',
  dialect: 'sqlite',
  dbCredentials: {
    url: './data/sqlite.db',
  },
})
```

**Step 5: Add scripts** to `package.json`:

```json
"db:generate": "drizzle-kit generate",
"db:push": "drizzle-kit push",
"db:studio": "drizzle-kit studio"
```

**Step 6: Run push to create tables**:

```bash
bun run db:push
```

**Step 7: Commit**

```bash
git add server/db/ drizzle.config.ts package.json
git commit -m "feat: add SQLite database with Drizzle ORM schema"
```

---

### Task 16: Migrate Server Endpoints to Drizzle

**Files:**
- Modify: All `server/api/items/*.ts` endpoints
- Modify: All `server/api/notifications/*.ts` endpoints
- Modify: All `server/api/auth/*.ts` endpoints
- Modify: `server/api/activity.get.ts`
- Modify: `server/api/stats.get.ts`
- Modify: `server/utils/activity.ts`

**Step 1:** Replace all `readDb`/`writeDb` calls with Drizzle queries. For example:

Items GET: `const all = await db.select().from(schema.items)` instead of `readDb<Item[]>('items.json')`

Items POST: `await db.insert(schema.items).values({ ... })` instead of `readDb` + push + `writeDb`

Items PUT: `await db.update(schema.items).set({ ... }).where(eq(schema.items.id, id))`

Items DELETE: `await db.delete(schema.items).where(eq(schema.items.id, id))`

Auth endpoints: Same pattern with `schema.users`.

Notification endpoints: Same pattern with `schema.notifications`.

Activity: Same pattern with `schema.activityEvents`.

Stats: Use Drizzle `count()` and `sql` for aggregations.

Import `db` and `schema` from `~~/server/db` and `eq` from `drizzle-orm`.

**Step 2:** Keep `server/utils/db.ts` for backward compat (file upload list still uses it) but mark it as legacy.

**Step 3: Commit**

```bash
git add server/api/ server/utils/activity.ts
git commit -m "feat: migrate all server endpoints from JSON to Drizzle/SQLite"
```

---

## Feature 38: API Rate Limiting

### Task 17: Rate Limiter Middleware

**Files:**
- Create: `server/middleware/rateLimit.ts`

**Step 1: Create `server/middleware/rateLimit.ts`**:

```ts
const store = new Map<string, { count: number; resetAt: number }>()

const WINDOW_MS = 60_000 // 1 minute
const MAX_REQUESTS = 60 // per window
const AUTH_MAX = 10 // stricter for auth endpoints

export default defineEventHandler((event) => {
  const path = getRequestURL(event).pathname
  const ip = getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  const key = `${ip}:${path.startsWith('/api/auth') ? 'auth' : 'general'}`
  const limit = path.startsWith('/api/auth') ? AUTH_MAX : MAX_REQUESTS

  const now = Date.now()
  const entry = store.get(key)

  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + WINDOW_MS })
    return
  }

  entry.count++
  if (entry.count > limit) {
    setResponseHeader(event, 'Retry-After', String(Math.ceil((entry.resetAt - now) / 1000)))
    throw createError({ statusCode: 429, statusMessage: 'Too many requests' })
  }
})
```

**Step 2: Commit**

```bash
git add server/middleware/rateLimit.ts
git commit -m "feat: add API rate limiting middleware"
```

---

## Feature 39: Health Check Endpoint

### Task 18: Health Check

**Files:**
- Create: `server/api/health.get.ts`

**Step 1: Create `server/api/health.get.ts`**:

```ts
import { db } from '~~/server/db'
import { sql } from 'drizzle-orm'

const startedAt = new Date().toISOString()

export default defineEventHandler(async () => {
  let dbOk = false
  try {
    db.run(sql`SELECT 1`)
    dbOk = true
  } catch {}

  return {
    status: dbOk ? 'healthy' : 'degraded',
    uptime: Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000),
    startedAt,
    database: dbOk ? 'connected' : 'error',
    version: '1.0.0',
  }
})
```

**Step 2: Update `Dockerfile`** — add healthcheck:

```dockerfile
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD node -e "fetch('http://localhost:3000/api/health').then(r => r.ok ? process.exit(0) : process.exit(1)).catch(() => process.exit(1))"
```

**Step 3: Commit**

```bash
git add server/api/health.get.ts Dockerfile
git commit -m "feat: add health check endpoint with DB status"
```

---

## Feature 40: Playwright E2E Tests

### Task 19: Install and Configure Playwright

**Files:**
- Run: `bun add -d @playwright/test`
- Create: `playwright.config.ts`
- Create: `e2e/auth.spec.ts`
- Create: `e2e/items.spec.ts`
- Create: `e2e/navigation.spec.ts`
- Add scripts to `package.json`

**Step 1: Install**

```bash
bun add -d @playwright/test
bunx playwright install chromium
```

**Step 2: Create `playwright.config.ts`**:

```ts
import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  retries: 0,
  use: {
    baseURL: 'http://localhost:3000',
    headless: true,
  },
  webServer: {
    command: 'bun run dev',
    port: 3000,
    reuseExistingServer: true,
    timeout: 60_000,
  },
})
```

**Step 3: Create `e2e/auth.spec.ts`**:

```ts
import { test, expect } from '@playwright/test'

test.describe('Auth', () => {
  const email = `test-${Date.now()}@example.com`

  test('register new account', async ({ page }) => {
    await page.goto('/auth/register')
    await page.fill('input[type="text"]', 'Test User')
    await page.fill('input[type="email"]', email)
    await page.fill('input[type="password"]', 'password123')
    await page.click('button[type="submit"]')
    await expect(page).toHaveURL('/')
  })

  test('logout and login', async ({ page }) => {
    // Login with the registered account
    await page.goto('/auth/login')
    await page.fill('input[type="email"]', email)
    await page.fill('input[type="password"]', 'password123')
    await page.click('button[type="submit"]')
    await expect(page).toHaveURL('/')
  })

  test('invalid login shows error', async ({ page }) => {
    await page.goto('/auth/login')
    await page.fill('input[type="email"]', 'wrong@example.com')
    await page.fill('input[type="password"]', 'wrongpass')
    await page.click('button[type="submit"]')
    await expect(page.locator('[role="status"]')).toBeVisible()
  })
})
```

**Step 4: Create `e2e/items.spec.ts`**:

```ts
import { test, expect } from '@playwright/test'

test.describe('Items', () => {
  test.beforeEach(async ({ page }) => {
    // Register/login first
    await page.goto('/auth/register')
    await page.fill('input[type="text"]', 'E2E User')
    await page.fill('input[type="email"]', `e2e-${Date.now()}@test.com`)
    await page.fill('input[type="password"]', 'password123')
    await page.click('button[type="submit"]')
    await page.waitForURL('/')
  })

  test('create an item', async ({ page }) => {
    await page.goto('/items')
    await page.click('text=New Item')
    await page.fill('input[placeholder="Item title..."]', 'Test Item')
    await page.fill('textarea', 'Test description')
    await page.click('button:has-text("Create")')
    await expect(page.locator('text=Test Item')).toBeVisible()
  })
})
```

**Step 5: Create `e2e/navigation.spec.ts`**:

```ts
import { test, expect } from '@playwright/test'

test.describe('Navigation', () => {
  test('sidebar links work', async ({ page }) => {
    // Register first
    await page.goto('/auth/register')
    await page.fill('input[type="text"]', 'Nav User')
    await page.fill('input[type="email"]', `nav-${Date.now()}@test.com`)
    await page.fill('input[type="password"]', 'password123')
    await page.click('button[type="submit"]')
    await page.waitForURL('/')

    await page.click('text=Items')
    await expect(page).toHaveURL('/items')

    await page.click('text=Settings')
    await expect(page).toHaveURL('/settings')

    await page.click('text=Dashboard')
    await expect(page).toHaveURL('/')
  })
})
```

**Step 6: Add scripts** to `package.json`:

```json
"test:e2e": "playwright test",
"test:e2e:ui": "playwright test --ui"
```

**Step 7: Add to `.gitignore`**: `test-results/`, `playwright-report/`

**Step 8: Commit**

```bash
git add playwright.config.ts e2e/ package.json .gitignore
git commit -m "feat: add Playwright E2E tests for auth, items, and navigation"
```

---

## Feature 42: Email with Password Reset

### Task 20: Install Resend and Create Email Utility

**Files:**
- Run: `bun add resend`
- Modify: `nuxt.config.ts` (add resend API key to runtimeConfig)
- Create: `server/utils/email.ts`

**Step 1: Install**

```bash
bun add resend
```

**Step 2: Add runtimeConfig**:

```ts
runtimeConfig: {
  session: { ... },
  github: { ... },
  resendApiKey: process.env.RESEND_API_KEY || '',
},
```

**Step 3: Create `server/utils/email.ts`**:

```ts
import { Resend } from 'resend'

let resend: Resend | null = null

function getResend() {
  if (!resend) {
    const key = (useRuntimeConfig() as any).resendApiKey
    if (!key) return null
    resend = new Resend(key)
  }
  return resend
}

export async function sendEmail(to: string, subject: string, html: string) {
  const r = getResend()
  if (!r) {
    console.warn('[email] No RESEND_API_KEY configured, skipping email')
    return null
  }
  return r.emails.send({
    from: 'Nuxt Boilerplate <noreply@example.com>',
    to,
    subject,
    html,
  })
}
```

**Step 4: Commit**

```bash
git add server/utils/email.ts nuxt.config.ts package.json
git commit -m "feat: add Resend email utility"
```

---

### Task 21: Password Reset Flow

**Files:**
- Create: `server/api/auth/forgot-password.post.ts`
- Create: `server/api/auth/reset-password.post.ts`
- Create: `app/pages/auth/forgot-password.vue`
- Create: `app/pages/auth/reset-password.vue`
- Modify: `app/pages/auth/login.vue` (add "Forgot password?" link)

**Step 1: Create `server/api/auth/forgot-password.post.ts`**:

Generates a reset token (stored in user record or separate tokens JSON/DB table), sends email with link to `/auth/reset-password?token=...`. Token expires in 1 hour.

**Step 2: Create `server/api/auth/reset-password.post.ts`**:

Validates token, updates password, clears token.

**Step 3: Create `app/pages/auth/forgot-password.vue`** — form with email field, calls the endpoint, shows success message.

**Step 4: Create `app/pages/auth/reset-password.vue`** — form with new password field, reads token from query params, calls the endpoint.

**Step 5: Add link** to login page: `<NuxtLink to="/auth/forgot-password">Forgot password?</NuxtLink>`

**Step 6: Commit**

```bash
git add server/api/auth/forgot-password.post.ts server/api/auth/reset-password.post.ts app/pages/auth/forgot-password.vue app/pages/auth/reset-password.vue app/pages/auth/login.vue
git commit -m "feat: add password reset flow with email"
```

---

## Feature 43: Server-Sent Events

### Task 22: SSE Endpoint and Composable

**Files:**
- Create: `server/api/events.get.ts`
- Create: `app/composables/useSSE.ts`
- Create: `app/pages/demo/sse.vue`
- Modify: `app/pages/demo/index.vue`

**Step 1: Create `server/api/events.get.ts`**:

```ts
export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Content-Type', 'text/event-stream')
  setResponseHeader(event, 'Cache-Control', 'no-cache')
  setResponseHeader(event, 'Connection', 'keep-alive')

  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    start(controller) {
      let count = 0
      const interval = setInterval(() => {
        count++
        const data = JSON.stringify({
          id: count,
          message: `Server event #${count}`,
          timestamp: new Date().toISOString(),
        })
        controller.enqueue(encoder.encode(`data: ${data}\n\n`))
        if (count >= 100) {
          clearInterval(interval)
          controller.close()
        }
      }, 2000)

      // Clean up on client disconnect
      event.node.req.on('close', () => {
        clearInterval(interval)
        controller.close()
      })
    },
  })

  return new Response(stream)
})
```

**Step 2: Create `app/composables/useSSE.ts`**:

```ts
interface SSEEvent {
  id: number
  message: string
  timestamp: string
}

export function useSSE(url: string) {
  const events = ref<SSEEvent[]>([])
  const connected = ref(false)
  let source: EventSource | null = null

  function connect() {
    if (import.meta.server) return
    source = new EventSource(url)
    source.onopen = () => { connected.value = true }
    source.onmessage = (e) => {
      const data = JSON.parse(e.data) as SSEEvent
      events.value.unshift(data)
      if (events.value.length > 50) events.value.pop()
    }
    source.onerror = () => { connected.value = false }
  }

  function disconnect() {
    source?.close()
    connected.value = false
  }

  return { events, connected, connect, disconnect }
}
```

**Step 3: Create `app/pages/demo/sse.vue`** — demo page showing live stream of server events with connection status indicator. Similar layout to the WebSocket demo.

**Step 4: Add to demo hub** in `app/pages/demo/index.vue`:

```ts
{ to: '/demo/sse', label: 'Server-Sent Events', description: 'Live server event stream', icon: 'i-lucide-radio-tower' },
```

**Step 5: Commit**

```bash
git add server/api/events.get.ts app/composables/useSSE.ts app/pages/demo/sse.vue app/pages/demo/index.vue
git commit -m "feat: add Server-Sent Events endpoint, composable, and demo"
```

---

### Task 23: Final Typecheck and Verification

**Step 1:** Run `bun run typecheck` — fix any new errors.

**Step 2:** Run `bun run test:e2e` — verify all E2E tests pass.

**Step 3:** Verify in browser:
- Dashboard shows charts
- `/items/kanban` has working drag-and-drop
- `/activity` shows timeline
- Admin user sees user management at `/admin/users`
- Language switcher changes UI language
- `?` key opens shortcuts panel
- `/api/health` returns healthy status
- `/demo/sse` shows live events

**Step 4: Commit any fixes**

```bash
git add -A
git commit -m "feat: complete Tiers 5-9 advanced features"
```
