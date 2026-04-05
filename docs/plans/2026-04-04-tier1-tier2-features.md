# Tier 1 & Tier 2 Features Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add 10 essential features to the Nuxt 3 boilerplate: Global Search (Cmd+K), Error Pages, Mobile Responsive Sidebar, Loading Skeletons, Toast Demo, Breadcrumbs, Auth Layout Scaffolding, Data Export/Import, Markdown Renderer, and Environment Config Page.

**Architecture:** All features are self-contained additions to the existing Nuxt 3 + Nuxt UI app. Each creates new components/pages or modifies existing ones. No new dependencies needed — Nuxt UI provides command palette, toast, breadcrumb, and modal components. Markdown rendering uses a simple composable with `marked` (add as dependency). Auth is scaffolding only (no real backend).

**Tech Stack:** Nuxt 3, Nuxt UI v3, Tailwind CSS, TypeScript, marked (for markdown)

---

### Task 1: Global Search (Cmd+K Command Palette)

**Files:**
- Create: `app/components/GlobalSearch.vue`
- Modify: `app/app.vue`

**Step 1: Create GlobalSearch component**

Create `app/components/GlobalSearch.vue` — a command palette using Nuxt UI's `UModal` component:

```vue
<script setup lang="ts">
const { items } = useItems()
const router = useRouter()

const open = ref(false)
const search = ref('')

// Register Cmd+K shortcut
if (import.meta.client) {
  const handler = (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault()
      open.value = true
    }
    if (e.key === 'Escape') {
      open.value = false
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

  // Static navigation entries
  const pages: SearchResult[] = [
    { id: 'nav-dashboard', label: 'Dashboard', description: 'Home page with stats', icon: 'i-lucide-layout-dashboard', to: '/', category: 'Pages' },
    { id: 'nav-items', label: 'Items', description: 'Manage your items', icon: 'i-lucide-box', to: '/items', category: 'Pages' },
    { id: 'nav-graph', label: 'Graph', description: 'Interactive visualization', icon: 'i-lucide-workflow', to: '/graph', category: 'Pages' },
    { id: 'nav-settings', label: 'Settings', description: 'Theme & preferences', icon: 'i-lucide-settings', to: '/settings', category: 'Pages' },
  ]

  // Dynamic item entries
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
    r.label.toLowerCase().includes(q) || r.description?.toLowerCase().includes(q)
  )
})

const grouped = computed(() => {
  const groups: Record<string, SearchResult[]> = {}
  for (const r of results.value) {
    if (!groups[r.category]) groups[r.category] = []
    groups[r.category].push(r)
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
        <!-- Search input -->
        <div class="flex items-center gap-3 px-4 py-3" style="border-bottom: 1px solid var(--border-subtle);">
          <UIcon name="i-lucide-search" class="size-4 shrink-0" style="color: var(--text-disabled);" />
          <input
            v-model="search"
            class="flex-1 bg-transparent outline-none text-[14px]"
            style="color: var(--text-primary); font-family: var(--font-sans);"
            placeholder="Search pages, items..."
            autofocus
          />
          <kbd class="text-[10px] font-mono px-1.5 py-0.5 rounded" style="background: var(--badge-subtle-bg); color: var(--text-disabled);">ESC</kbd>
        </div>

        <!-- Results -->
        <div class="max-h-[320px] overflow-y-auto p-2">
          <template v-if="Object.keys(grouped).length">
            <div v-for="(items, category) in grouped" :key="category" class="mb-2">
              <div class="px-2 py-1">
                <span class="text-[10px] font-semibold uppercase tracking-wider" style="color: var(--text-disabled);">
                  {{ category }}
                </span>
              </div>
              <button
                v-for="result in items"
                :key="result.id"
                class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors hover-bg"
                @click="select(result)"
              >
                <UIcon :name="result.icon" class="size-4 shrink-0" style="color: var(--text-tertiary);" />
                <div class="flex-1 min-w-0">
                  <div class="text-[13px] font-medium truncate" style="color: var(--text-primary);">{{ result.label }}</div>
                  <div v-if="result.description" class="text-[11px] truncate" style="color: var(--text-disabled);">{{ result.description }}</div>
                </div>
                <UIcon name="i-lucide-arrow-right" class="size-3 shrink-0" style="color: var(--text-disabled);" />
              </button>
            </div>
          </template>
          <div v-else class="px-3 py-8 text-center">
            <span class="text-[12px]" style="color: var(--text-disabled);">No results found</span>
          </div>
        </div>
      </div>
    </template>
  </UModal>
</template>
```

**Step 2: Add GlobalSearch to app.vue**

In `app/app.vue`, add `<GlobalSearch />` right before the closing `</UApp>`. Also add a search button in the sidebar (before the theme toggle):

```vue
<!-- Search shortcut (add before theme toggle div) -->
<div :class="sidebarCollapsed ? 'px-1.5 pb-1' : 'px-2.5 pb-1'">
  <button
    class="w-full flex items-center rounded-lg transition-all duration-150 focus-ring cursor-pointer press-scale"
    :class="sidebarCollapsed ? 'justify-center px-0 py-2' : 'gap-2 px-3 py-2'"
    style="color: var(--text-disabled); background: var(--input-bg); border: 1px solid var(--border-subtle);"
    :title="sidebarCollapsed ? 'Search (⌘K)' : undefined"
    @mouseenter="($event.currentTarget as HTMLElement).style.borderColor = 'var(--border-default)'"
    @mouseleave="($event.currentTarget as HTMLElement).style.borderColor = 'var(--border-subtle)'"
    @click="showSearch = true"
  >
    <UIcon name="i-lucide-search" class="size-3.5" />
    <template v-if="!sidebarCollapsed">
      <span class="text-[12px] flex-1 text-left" style="font-family: var(--font-sans);">Search</span>
      <kbd class="text-[9px] font-mono px-1.5 py-0.5 rounded" style="background: var(--badge-subtle-bg); color: var(--text-disabled);">⌘K</kbd>
    </template>
  </button>
</div>
```

Add `const showSearch = ref(false)` in script and wire `GlobalSearch` with `v-model:open="showSearch"`. The Cmd+K shortcut in GlobalSearch also opens it independently.

**Step 3: Commit**

```bash
git add app/components/GlobalSearch.vue app/app.vue
git commit -m "feat: add global search command palette (Cmd+K)"
```

---

### Task 2: Error Pages (404 & 500)

**Files:**
- Create: `app/error.vue`

**Step 1: Create error page**

Nuxt uses `app/error.vue` for all error states. Create it with a clean design for both 404 and 500:

```vue
<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{
  error: NuxtError
}>()

const is404 = computed(() => props.error.statusCode === 404)
</script>

<template>
  <div class="min-h-screen flex items-center justify-center" style="background: var(--surface-base);">
    <div class="text-center max-w-md px-6">
      <!-- Floating icon -->
      <div class="empty-illustration empty-float mb-6 inline-flex">
        <div
          class="size-20 rounded-2xl flex items-center justify-center"
          style="background: var(--accent-muted); border: 1px solid var(--accent-glow);"
        >
          <UIcon
            :name="is404 ? 'i-lucide-compass' : 'i-lucide-alert-triangle'"
            class="size-9"
            style="color: var(--accent);"
          />
        </div>
      </div>

      <!-- Status code -->
      <div class="stat-number mb-2" style="color: var(--accent);">
        {{ error.statusCode }}
      </div>

      <!-- Title -->
      <h1 class="text-page-title mb-3">
        {{ is404 ? 'Page not found' : 'Something went wrong' }}
      </h1>

      <!-- Description -->
      <p class="text-[13px] text-body leading-relaxed mb-6">
        {{ is404
          ? 'The page you\'re looking for doesn\'t exist or has been moved.'
          : error.message || 'An unexpected error occurred. Please try again.'
        }}
      </p>

      <!-- Actions -->
      <div class="flex items-center justify-center gap-3">
        <UButton
          label="Go Home"
          icon="i-lucide-home"
          size="sm"
          @click="clearError({ redirect: '/' })"
        />
        <UButton
          v-if="!is404"
          label="Try Again"
          icon="i-lucide-refresh-cw"
          variant="ghost"
          size="sm"
          @click="clearError()"
        />
      </div>
    </div>
  </div>
</template>
```

Note: `props` needs to be assigned: add `const props = defineProps<...>()`.

**Step 2: Commit**

```bash
git add app/error.vue
git commit -m "feat: add error pages (404 and 500) with clean design"
```

---

### Task 3: Mobile Responsive Sidebar

**Files:**
- Modify: `app/app.vue`

**Step 1: Add mobile sidebar overlay**

Modify `app/app.vue` to add:
1. A mobile menu button in the main content area (visible on small screens)
2. A backdrop overlay when sidebar is open on mobile
3. The sidebar should be absolutely positioned and slide in on mobile
4. `sidebarOpen` ref for mobile state (separate from `sidebarCollapsed`)

Key changes to `app/app.vue`:

In script, add:
```ts
const sidebarMobileOpen = ref(false)
```

Change the `<aside>` to be responsive:
- Add `class="max-md:fixed max-md:z-50 max-md:h-full"` and hide on mobile by default
- Show on mobile only when `sidebarMobileOpen` is true using `:class="{ 'max-md:translate-x-0': sidebarMobileOpen, 'max-md:-translate-x-full': !sidebarMobileOpen }"`
- Add a backdrop div: `<div v-if="sidebarMobileOpen" class="fixed inset-0 z-40 bg-black/50 md:hidden" @click="sidebarMobileOpen = false" />`
- On mobile, always show sidebar expanded (not collapsed)
- Force width to 200px on mobile regardless of collapsed state

Add a mobile header bar at the top of `<main>`:
```html
<div class="md:hidden flex items-center gap-3 h-12 px-4 shrink-0" style="border-bottom: 1px solid var(--border-subtle);">
  <button class="size-8 flex items-center justify-center rounded-lg focus-ring" @click="sidebarMobileOpen = true">
    <UIcon name="i-lucide-menu" class="size-5" style="color: var(--text-secondary);" />
  </button>
  <span class="text-[13px] font-semibold" style="color: var(--text-primary); font-family: var(--font-display);">
    Nuxt Boilerplate
  </span>
</div>
```

Close sidebar on route change:
```ts
watch(() => route.path, () => { sidebarMobileOpen.value = false })
```

**Step 2: Commit**

```bash
git add app/app.vue
git commit -m "feat: add mobile responsive sidebar with overlay"
```

---

### Task 4: Loading Skeletons

**Files:**
- Create: `app/components/SkeletonCard.vue`
- Modify: `app/pages/items/index.vue` (add loading state)
- Modify: `app/pages/index.vue` (add loading state)

**Step 1: Create SkeletonCard component**

```vue
<script setup lang="ts">
defineProps<{
  lines?: number
}>()
</script>

<template>
  <div class="rounded-xl p-4 bg-card animate-pulse">
    <div class="flex items-start justify-between gap-3 mb-3">
      <div class="h-4 rounded-md skeleton-shine" style="width: 60%;" />
      <div class="h-4 w-14 rounded-full skeleton-shine" />
    </div>
    <div v-for="n in (lines || 2)" :key="n" class="h-3 rounded-md skeleton-shine mb-2" :style="{ width: n === (lines || 2) ? '40%' : '90%' }" />
    <div class="flex items-center justify-between mt-3">
      <div class="h-3 w-20 rounded-md skeleton-shine" />
    </div>
  </div>
</template>
```

**Step 2: Add loading state to items list**

In `app/pages/items/index.vue`, add a `loading` ref, set it `true` before `fetchAll()`, `false` after. Show a grid of `<SkeletonCard />` (6 of them) when `loading` is true.

```ts
const loading = ref(true)
onMounted(async () => {
  await fetchAll()
  loading.value = false
})
```

In template, before the grid:
```html
<div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
  <SkeletonCard v-for="n in 6" :key="n" />
</div>
```

**Step 3: Add loading state to dashboard**

Same pattern in `app/pages/index.vue` — show skeleton stat cards and skeleton quick action rows while loading.

**Step 4: Commit**

```bash
git add app/components/SkeletonCard.vue app/pages/items/index.vue app/pages/index.vue
git commit -m "feat: add loading skeletons for items and dashboard pages"
```

---

### Task 5: Toast/Notification Demo

**Files:**
- Create: `app/pages/demo/toasts.vue`
- Modify: `app/app.vue` (add nav link)

**Step 1: Create toasts demo page**

Create `app/pages/demo/toasts.vue`:

```vue
<script setup lang="ts">
const toast = useToast()

function showSuccess() {
  toast.add({ title: 'Success!', description: 'Operation completed successfully.', color: 'success' })
}
function showError() {
  toast.add({ title: 'Error', description: 'Something went wrong. Please try again.', color: 'error' })
}
function showWarning() {
  toast.add({ title: 'Warning', description: 'This action may have side effects.', color: 'warning' })
}
function showInfo() {
  toast.add({ title: 'Info', description: 'Here\'s some useful information.', color: 'info' })
}
</script>

<template>
  <div>
    <PageHeader title="Toast Notifications" />
    <div class="px-6 py-5 max-w-2xl space-y-6">
      <div class="rounded-xl p-5 bg-card">
        <h2 class="text-section-title mb-2">Notification Toasts</h2>
        <p class="text-[12px] text-body mb-5">Click the buttons below to trigger different toast styles using <code class="text-[11px] font-mono px-1 py-0.5 rounded" style="background: var(--badge-subtle-bg);">useToast()</code>.</p>
        <div class="flex flex-wrap gap-3">
          <UButton label="Success" icon="i-lucide-check-circle" color="success" variant="soft" @click="showSuccess" />
          <UButton label="Error" icon="i-lucide-x-circle" color="error" variant="soft" @click="showError" />
          <UButton label="Warning" icon="i-lucide-alert-triangle" color="warning" variant="soft" @click="showWarning" />
          <UButton label="Info" icon="i-lucide-info" color="info" variant="soft" @click="showInfo" />
        </div>
      </div>

      <!-- Usage code example -->
      <div class="rounded-xl overflow-hidden" style="border: 1px solid var(--editor-border);">
        <div class="px-4 py-2" style="background: var(--surface-raised); border-bottom: 1px solid var(--border-subtle);">
          <span class="text-[11px] font-mono" style="color: var(--text-tertiary);">Usage</span>
        </div>
        <pre class="editor-textarea p-4 text-[13px] leading-relaxed" style="min-height: auto;"><code>const toast = useToast()

toast.add({
  title: 'Success!',
  description: 'Operation completed.',
  color: 'success', // 'error' | 'warning' | 'info'
})</code></pre>
      </div>
    </div>
  </div>
</template>
```

**Step 2: Add "Demo" nav section in app.vue**

Add a separator and a "Demos" link in the navLinks array:
```ts
const navLinks = [
  { label: 'Dashboard', icon: 'i-lucide-layout-dashboard', to: '/' },
  { label: 'Items', icon: 'i-lucide-box', to: '/items' },
  { label: 'Graph', icon: 'i-lucide-workflow', to: '/graph' },
  { label: 'Demos', icon: 'i-lucide-flask-conical', to: '/demo' },
  { label: 'Settings', icon: 'i-lucide-settings', to: '/settings' },
]
```

**Step 3: Commit**

```bash
git add app/pages/demo/toasts.vue app/app.vue
git commit -m "feat: add toast notification demo page"
```

---

### Task 6: Breadcrumbs

**Files:**
- Create: `app/components/AppBreadcrumbs.vue`
- Modify: `app/components/PageHeader.vue`

**Step 1: Create AppBreadcrumbs component**

```vue
<script setup lang="ts">
const route = useRoute()

interface Crumb {
  label: string
  to?: string
  icon?: string
}

const crumbs = computed<Crumb[]>(() => {
  const segments = route.path.split('/').filter(Boolean)
  const result: Crumb[] = [{ label: 'Home', to: '/', icon: 'i-lucide-home' }]

  let path = ''
  for (const segment of segments) {
    path += `/${segment}`
    // Skip dynamic params (they're IDs — use route meta or a nicer label)
    const isParam = segment.match(/^[0-9a-f-]{36}$/) // UUID pattern
    const label = isParam
      ? 'Detail'
      : segment.charAt(0).toUpperCase() + segment.slice(1)
    result.push({ label, to: path })
  }

  // Last crumb has no link (current page)
  if (result.length > 1) {
    delete result[result.length - 1].to
  }

  return result
})
</script>

<template>
  <nav v-if="crumbs.length > 1" class="flex items-center gap-1 text-[11px]" style="color: var(--text-disabled);">
    <template v-for="(crumb, i) in crumbs" :key="i">
      <NuxtLink
        v-if="crumb.to"
        :to="crumb.to"
        class="flex items-center gap-1 hover:text-[var(--text-secondary)] transition-colors"
      >
        <UIcon v-if="crumb.icon" :name="crumb.icon" class="size-3" />
        <span>{{ crumb.label }}</span>
      </NuxtLink>
      <span v-else style="color: var(--text-tertiary);">{{ crumb.label }}</span>
      <UIcon v-if="i < crumbs.length - 1" name="i-lucide-chevron-right" class="size-3" />
    </template>
  </nav>
</template>
```

**Step 2: Add breadcrumbs to PageHeader**

Modify `app/components/PageHeader.vue` to include `<AppBreadcrumbs />` above the title:

```vue
<script setup lang="ts">
defineProps<{
  title: string
}>()
</script>

<template>
  <div
    class="flex flex-col gap-1 px-6 pt-4 pb-3 shrink-0"
    style="border-bottom: 1px solid var(--border-subtle);"
  >
    <AppBreadcrumbs />
    <div class="flex items-center gap-3">
      <h1 class="text-page-title flex-1">{{ title }}</h1>
      <slot />
    </div>
  </div>
</template>
```

**Step 3: Commit**

```bash
git add app/components/AppBreadcrumbs.vue app/components/PageHeader.vue
git commit -m "feat: add breadcrumb navigation to page headers"
```

---

### Task 7: Auth Layout Scaffolding

**Files:**
- Create: `app/pages/auth/login.vue`
- Create: `app/pages/auth/register.vue`
- Create: `app/middleware/auth.ts`
- Create: `app/composables/useAuth.ts`

**Step 1: Create useAuth composable**

A stub composable — no real auth backend, just state management:

```ts
const user = ref<{ name: string; email: string } | null>(null)
const isAuthenticated = computed(() => !!user.value)

export function useAuth() {
  function login(email: string, _password: string) {
    // Stub: accept any credentials
    user.value = { name: email.split('@')[0], email }
    navigateTo('/')
  }

  function register(name: string, email: string, _password: string) {
    user.value = { name, email }
    navigateTo('/')
  }

  function logout() {
    user.value = null
    navigateTo('/auth/login')
  }

  return { user, isAuthenticated, login, register, logout }
}
```

**Step 2: Create auth middleware**

`app/middleware/auth.ts`:

```ts
export default defineNuxtRouteMiddleware((to) => {
  const { isAuthenticated } = useAuth()

  // Skip auth check for auth pages
  if (to.path.startsWith('/auth')) return

  // Uncomment the line below to enable auth protection:
  // if (!isAuthenticated.value) return navigateTo('/auth/login')
})
```

**Step 3: Create login page**

`app/pages/auth/login.vue` — a clean centered login form (no sidebar layout):

```vue
<script setup lang="ts">
definePageMeta({ layout: false })

const { login } = useAuth()
const email = ref('')
const password = ref('')
const loading = ref(false)

async function handleLogin() {
  loading.value = true
  try {
    login(email.value, password.value)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center" style="background: var(--surface-base);">
    <div class="w-full max-w-sm px-6">
      <!-- Brand -->
      <div class="text-center mb-8">
        <div
          class="size-12 rounded-xl flex items-center justify-center mx-auto mb-4"
          style="background: var(--accent-muted); border: 1px solid var(--accent-glow);"
        >
          <UIcon name="i-lucide-layers" class="size-6" style="color: var(--accent);" />
        </div>
        <h1 class="text-page-title">Sign in</h1>
        <p class="text-[13px] text-body mt-1">Enter your credentials to continue</p>
      </div>

      <form class="space-y-4" @submit.prevent="handleLogin">
        <div class="field-group">
          <label class="field-label">Email</label>
          <input v-model="email" type="email" class="field-input" placeholder="you@example.com" required />
        </div>
        <div class="field-group">
          <label class="field-label">Password</label>
          <input v-model="password" type="password" class="field-input" placeholder="••••••••" required />
        </div>
        <UButton type="submit" label="Sign in" block :loading="loading" />
      </form>

      <p class="text-center text-[12px] text-label mt-6">
        Don't have an account?
        <NuxtLink to="/auth/register" class="font-medium" style="color: var(--accent);">Sign up</NuxtLink>
      </p>
    </div>
  </div>
</template>
```

**Step 4: Create register page**

`app/pages/auth/register.vue` — similar to login but with name field and reversed link:

Same structure as login with additional name field. `definePageMeta({ layout: false })`. Form calls `register(name, email, password)`. Link at bottom goes to `/auth/login`.

**Step 5: Commit**

```bash
git add app/pages/auth/ app/middleware/auth.ts app/composables/useAuth.ts
git commit -m "feat: add auth layout scaffolding with login/register pages"
```

---

### Task 8: Data Export/Import

**Files:**
- Modify: `app/pages/items/index.vue`
- Create: `server/api/items/export.get.ts`
- Create: `server/api/items/import.post.ts`

**Step 1: Create export endpoint**

`server/api/items/export.get.ts`:

```ts
import type { Item } from '~/types'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const format = (query.format as string) || 'json'
  const items = await readDb<Item[]>('items.json')

  if (format === 'csv') {
    const header = 'id,title,description,status,createdAt'
    const rows = items.map(i =>
      `"${i.id}","${i.title.replace(/"/g, '""')}","${(i.description || '').replace(/"/g, '""')}","${i.status}","${i.createdAt}"`
    )
    setResponseHeader(event, 'Content-Type', 'text/csv')
    setResponseHeader(event, 'Content-Disposition', 'attachment; filename="items.csv"')
    return [header, ...rows].join('\n')
  }

  setResponseHeader(event, 'Content-Type', 'application/json')
  setResponseHeader(event, 'Content-Disposition', 'attachment; filename="items.json"')
  return items
})
```

**Step 2: Create import endpoint**

`server/api/items/import.post.ts`:

```ts
import type { Item } from '~/types'

export default defineEventHandler(async (event) => {
  const body = await readBody<Item[]>(event)

  if (!Array.isArray(body)) {
    throw createError({ statusCode: 400, statusMessage: 'Expected an array of items' })
  }

  const existing = await readDb<Item[]>('items.json')
  const existingIds = new Set(existing.map(i => i.id))

  // Merge: add new items, skip duplicates by ID
  let added = 0
  for (const item of body) {
    if (!existingIds.has(item.id)) {
      existing.push({
        id: item.id || crypto.randomUUID(),
        title: item.title || 'Imported',
        description: item.description || '',
        status: item.status || 'active',
        createdAt: item.createdAt || new Date().toISOString(),
      })
      added++
    }
  }

  await writeDb('items.json', existing)
  return { added, total: existing.length }
})
```

**Step 3: Add export/import buttons to items page**

In `app/pages/items/index.vue`, add to the PageHeader slot (next to "New Item" button):

- Export dropdown button (JSON / CSV) — downloads via `window.open('/api/items/export?format=json')`
- Import button — opens a file input, reads JSON, POSTs to `/api/items/import`, then refetches

```ts
function exportItems(format: 'json' | 'csv') {
  window.open(`/api/items/export?format=${format}`, '_blank')
}

const fileInput = ref<HTMLInputElement | null>(null)

async function importItems(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  const text = await file.text()
  const data = JSON.parse(text)
  await $fetch('/api/items/import', { method: 'POST', body: data })
  await fetchAll()
  toast.add({ title: `Items imported`, color: 'success' })
}
```

**Step 4: Commit**

```bash
git add server/api/items/export.get.ts server/api/items/import.post.ts app/pages/items/index.vue
git commit -m "feat: add data export (JSON/CSV) and import for items"
```

---

### Task 9: Markdown Renderer

**Files:**
- Run: `bun add marked`
- Create: `app/components/MarkdownRenderer.vue`
- Create: `app/pages/demo/markdown.vue`

**Step 1: Install marked**

```bash
bun add marked
```

**Step 2: Create MarkdownRenderer component**

`app/components/MarkdownRenderer.vue`:

```vue
<script setup lang="ts">
import { marked } from 'marked'

const props = defineProps<{
  content: string
}>()

const html = computed(() => {
  return marked.parse(props.content, { breaks: true, gfm: true }) as string
})
</script>

<template>
  <div class="prose-custom" v-html="html" />
</template>

<style scoped>
.prose-custom {
  font-family: var(--font-sans);
  font-size: 14px;
  line-height: 1.7;
  color: var(--text-secondary);
}
.prose-custom :deep(h1),
.prose-custom :deep(h2),
.prose-custom :deep(h3) {
  color: var(--text-primary);
  font-family: var(--font-display);
  margin-top: 1.5em;
  margin-bottom: 0.5em;
}
.prose-custom :deep(h1) { font-size: 24px; font-weight: 700; }
.prose-custom :deep(h2) { font-size: 20px; font-weight: 600; }
.prose-custom :deep(h3) { font-size: 16px; font-weight: 600; }
.prose-custom :deep(p) { margin-bottom: 1em; }
.prose-custom :deep(code) {
  font-family: var(--font-mono);
  font-size: 13px;
  background: var(--badge-subtle-bg);
  padding: 2px 6px;
  border-radius: 4px;
  color: var(--accent);
}
.prose-custom :deep(pre) {
  background: var(--editor-bg);
  color: var(--editor-text);
  border-radius: 10px;
  padding: 16px;
  overflow-x: auto;
  margin: 1em 0;
}
.prose-custom :deep(pre code) {
  background: none;
  padding: 0;
  color: inherit;
}
.prose-custom :deep(a) {
  color: var(--accent);
  text-decoration: underline;
}
.prose-custom :deep(ul), .prose-custom :deep(ol) {
  padding-left: 1.5em;
  margin-bottom: 1em;
}
.prose-custom :deep(li) { margin-bottom: 0.25em; }
.prose-custom :deep(blockquote) {
  border-left: 3px solid var(--accent);
  padding-left: 1em;
  margin: 1em 0;
  color: var(--text-tertiary);
  font-style: italic;
}
.prose-custom :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 1em 0;
}
.prose-custom :deep(th), .prose-custom :deep(td) {
  border: 1px solid var(--border-default);
  padding: 8px 12px;
  text-align: left;
  font-size: 13px;
}
.prose-custom :deep(th) {
  background: var(--surface-raised);
  font-weight: 600;
  color: var(--text-primary);
}
.prose-custom :deep(hr) {
  border: none;
  border-top: 1px solid var(--border-subtle);
  margin: 2em 0;
}
</style>
```

**Step 3: Create markdown demo page**

`app/pages/demo/markdown.vue` with a split-pane editor/preview:

```vue
<script setup lang="ts">
const content = ref(`# Markdown Renderer Demo

This is a **live preview** of the \`MarkdownRenderer\` component.

## Features

- GitHub Flavored Markdown (GFM)
- Code blocks with syntax highlighting
- Tables, blockquotes, lists
- Styled to match the design system

### Code Example

\`\`\`ts
const toast = useToast()
toast.add({ title: 'Hello!', color: 'success' })
\`\`\`

> Blockquotes are styled with an accent border.

| Feature | Status |
|---------|--------|
| GFM | ✅ |
| Tables | ✅ |
| Code | ✅ |

---

*Edit the text on the left to see live changes.*
`)
</script>

<template>
  <div>
    <PageHeader title="Markdown" />
    <div class="flex h-[calc(100vh-80px)]">
      <!-- Editor -->
      <div class="w-1/2" style="border-right: 1px solid var(--border-subtle);">
        <div class="px-4 py-2" style="background: var(--surface-raised); border-bottom: 1px solid var(--border-subtle);">
          <span class="text-[11px] font-mono" style="color: var(--text-tertiary);">Editor</span>
        </div>
        <textarea
          v-model="content"
          class="w-full h-full p-4 resize-none outline-none text-[13px] font-mono"
          style="background: var(--editor-bg); color: var(--editor-text); line-height: 1.6;"
        />
      </div>
      <!-- Preview -->
      <div class="w-1/2 overflow-y-auto">
        <div class="px-4 py-2" style="background: var(--surface-raised); border-bottom: 1px solid var(--border-subtle);">
          <span class="text-[11px] font-mono" style="color: var(--text-tertiary);">Preview</span>
        </div>
        <div class="p-6">
          <MarkdownRenderer :content="content" />
        </div>
      </div>
    </div>
  </div>
</template>
```

**Step 4: Commit**

```bash
git add app/components/MarkdownRenderer.vue app/pages/demo/markdown.vue package.json bun.lockb
git commit -m "feat: add markdown renderer component with live preview demo"
```

---

### Task 10: Environment Config Page

**Files:**
- Create: `app/pages/demo/env.vue`
- Create: `server/api/env.get.ts`

**Step 1: Create env API endpoint**

`server/api/env.get.ts` — returns safe environment info (no secrets):

```ts
export default defineEventHandler(() => {
  return {
    nodeVersion: process.version,
    platform: process.platform,
    arch: process.arch,
    env: process.env.NODE_ENV || 'development',
    nuxtDev: process.dev,
    uptime: Math.round(process.uptime()),
    memoryUsage: {
      heapUsed: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      heapTotal: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
      rss: Math.round(process.memoryUsage().rss / 1024 / 1024),
    },
  }
})
```

**Step 2: Create env demo page**

`app/pages/demo/env.vue`:

```vue
<script setup lang="ts">
const envData = ref<Record<string, any> | null>(null)
const loading = ref(true)

onMounted(async () => {
  envData.value = await $fetch('/api/env')
  loading.value = false
})

const runtimeConfig = useRuntimeConfig()

const clientInfo = computed(() => ({
  'User Agent': navigator.userAgent,
  'Language': navigator.language,
  'Platform': navigator.platform,
  'Screen': `${screen.width}x${screen.height}`,
  'Color Depth': `${screen.colorDepth}-bit`,
  'Device Pixel Ratio': window.devicePixelRatio,
  'Online': navigator.onLine ? 'Yes' : 'No',
}))
</script>

<template>
  <div>
    <PageHeader title="Environment" />

    <div class="px-6 py-5 max-w-2xl space-y-6">
      <!-- Server info -->
      <div class="rounded-xl p-5 bg-card">
        <h2 class="text-section-title mb-4 flex items-center gap-2">
          <UIcon name="i-lucide-server" class="size-4" style="color: var(--accent);" />
          Server
        </h2>
        <div v-if="envData" class="space-y-2 text-[12px]">
          <div v-for="(value, key) in envData" :key="key" class="flex justify-between">
            <span class="text-label capitalize">{{ String(key).replace(/([A-Z])/g, ' $1') }}</span>
            <span class="font-mono text-body">
              {{ typeof value === 'object' ? JSON.stringify(value) : value }}
            </span>
          </div>
        </div>
        <div v-else class="space-y-2">
          <div v-for="n in 5" :key="n" class="h-4 skeleton-shine rounded" />
        </div>
      </div>

      <!-- Client info -->
      <div class="rounded-xl p-5 bg-card">
        <h2 class="text-section-title mb-4 flex items-center gap-2">
          <UIcon name="i-lucide-monitor" class="size-4" style="color: var(--accent);" />
          Client
        </h2>
        <ClientOnly>
          <div class="space-y-2 text-[12px]">
            <div v-for="(value, key) in clientInfo" :key="key" class="flex justify-between">
              <span class="text-label">{{ key }}</span>
              <span class="font-mono text-body text-right max-w-[60%] truncate">{{ value }}</span>
            </div>
          </div>
        </ClientOnly>
      </div>

      <!-- Runtime config -->
      <div class="rounded-xl p-5 bg-card">
        <h2 class="text-section-title mb-4 flex items-center gap-2">
          <UIcon name="i-lucide-settings-2" class="size-4" style="color: var(--accent);" />
          Runtime Config (public)
        </h2>
        <pre class="text-[12px] font-mono p-3 rounded-lg overflow-x-auto" style="background: var(--editor-bg); color: var(--editor-text);">{{ JSON.stringify(runtimeConfig.public, null, 2) }}</pre>
      </div>
    </div>
  </div>
</template>
```

**Step 3: Create demo index page**

Create `app/pages/demo/index.vue` as a hub linking to all demo pages:

```vue
<script setup lang="ts">
const demos = [
  { to: '/demo/toasts', label: 'Toast Notifications', description: 'Success, error, warning, info toasts', icon: 'i-lucide-bell' },
  { to: '/demo/markdown', label: 'Markdown Renderer', description: 'Live GFM editor with preview', icon: 'i-lucide-file-text' },
  { to: '/demo/env', label: 'Environment', description: 'Server & client runtime info', icon: 'i-lucide-monitor' },
]
</script>

<template>
  <div>
    <PageHeader title="Demos" />
    <div class="px-6 py-5 space-y-3">
      <p class="text-[13px] text-body mb-4">Example pages showcasing boilerplate features and patterns.</p>
      <NuxtLink
        v-for="demo in demos"
        :key="demo.to"
        :to="demo.to"
        class="block rounded-xl p-4 focus-ring hover-card bg-card group"
      >
        <div class="flex items-center gap-3">
          <div class="size-8 rounded-lg flex items-center justify-center shrink-0" style="background: var(--accent-muted); border: 1px solid var(--accent-glow);">
            <UIcon :name="demo.icon" class="size-4" style="color: var(--accent);" />
          </div>
          <div class="flex-1 min-w-0">
            <div class="text-[13px] font-medium" style="color: var(--text-primary);">{{ demo.label }}</div>
            <div class="text-[11px] text-label">{{ demo.description }}</div>
          </div>
          <UIcon name="i-lucide-arrow-right" class="size-4 text-meta opacity-0 group-hover:opacity-100 transition-all duration-200 group-hover:translate-x-0.5" />
        </div>
      </NuxtLink>
    </div>
  </div>
</template>
```

**Step 4: Commit**

```bash
git add app/pages/demo/env.vue app/pages/demo/index.vue server/api/env.get.ts
git commit -m "feat: add environment config page and demo hub"
```
