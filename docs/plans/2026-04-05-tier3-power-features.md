# Tier 3 — Power Features Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add four power features to the Nuxt boilerplate: WebSocket real-time counter, file upload with drag-and-drop, SEO meta composable, and real-time notification center.

**Architecture:** Each feature is self-contained — new composable + server route + page/component. WebSocket uses Nitro's built-in `defineWebSocketHandler`. File uploads use a multipart Nitro endpoint writing to `data/uploads/`. SEO uses `usePageMeta()` on every existing page. Notifications use a shared composable backed by a JSON file API (same pattern as items/settings).

**Tech Stack:** Nuxt 3, Nitro WebSocket (crossws), Nuxt UI v3 components, `useHead()`/`useSeoMeta()`, existing `readDb`/`writeDb` server utils.

---

## Task 1: WebSocket — Server Handler

**Files:**
- Create: `server/routes/_ws.ts`
- Modify: `nuxt.config.ts`

**Step 1: Enable Nitro experimental WebSocket support**

In `nuxt.config.ts`, add the `nitro.experimental.websocket` flag:

```ts
export default defineNuxtConfig({
  // ... existing config
  nitro: {
    experimental: {
      websocket: true,
    },
  },
})
```

**Step 2: Create the WebSocket handler**

Create `server/routes/_ws.ts`:

```ts
let counter = 0
const peers = new Set<any>()

export default defineWebSocketHandler({
  open(peer) {
    peers.add(peer)
    peer.send(JSON.stringify({ type: 'counter', value: counter }))
  },
  message(peer, message) {
    const data = JSON.parse(message.text())
    if (data.type === 'increment') {
      counter++
    } else if (data.type === 'decrement') {
      counter = Math.max(0, counter - 1)
    } else if (data.type === 'reset') {
      counter = 0
    }
    const payload = JSON.stringify({ type: 'counter', value: counter })
    for (const p of peers) {
      p.send(payload)
    }
  },
  close(peer) {
    peers.delete(peer)
  },
})
```

**Step 3: Verify dev server starts without errors**

Run: `bun run dev`
Expected: No errors, server starts on http://localhost:3000

**Step 4: Commit**

```bash
git add server/routes/_ws.ts nuxt.config.ts
git commit -m "feat: add WebSocket server handler with shared counter"
```

---

## Task 2: WebSocket — Client Composable

**Files:**
- Create: `app/composables/useWebSocket.ts`

**Step 1: Create the composable**

```ts
export function useWebSocket() {
  const counter = ref(0)
  const connected = ref(false)
  let ws: WebSocket | null = null

  function connect() {
    if (import.meta.server) return

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    ws = new WebSocket(`${protocol}//${window.location.host}/_ws`)

    ws.onopen = () => { connected.value = true }
    ws.onclose = () => { connected.value = false }
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data)
      if (data.type === 'counter') {
        counter.value = data.value
      }
    }
  }

  function send(type: 'increment' | 'decrement' | 'reset') {
    ws?.send(JSON.stringify({ type }))
  }

  function disconnect() {
    ws?.close()
  }

  return { counter, connected, connect, send, disconnect }
}
```

**Step 2: Commit**

```bash
git add app/composables/useWebSocket.ts
git commit -m "feat: add useWebSocket composable for real-time counter"
```

---

## Task 3: WebSocket — Demo Page

**Files:**
- Create: `app/pages/demo/websocket.vue`
- Modify: `app/pages/demo/index.vue`

**Step 1: Create the demo page**

Create `app/pages/demo/websocket.vue`:

```vue
<script setup lang="ts">
const { counter, connected, connect, send, disconnect } = useWebSocket()

onMounted(() => connect())
onUnmounted(() => disconnect())
</script>

<template>
  <div>
    <PageHeader title="WebSocket Demo" />
    <div class="px-6 py-5 max-w-2xl space-y-6">
      <div class="rounded-xl p-5 bg-card">
        <h2 class="text-section-title mb-2">Real-time Counter</h2>
        <p class="text-[12px] text-body mb-5">
          This counter syncs across all connected browser tabs via WebSocket.
          Open this page in multiple tabs to see it in action.
        </p>

        <div class="flex items-center gap-2 mb-4">
          <span
            class="size-2 rounded-full"
            :style="{ background: connected ? 'var(--success)' : 'var(--error)' }"
          />
          <span class="text-[11px] text-label">{{ connected ? 'Connected' : 'Disconnected' }}</span>
        </div>

        <div class="text-center py-8">
          <span class="stat-number text-5xl tabular-nums" style="color: var(--accent);">{{ counter }}</span>
        </div>

        <div class="flex justify-center gap-3">
          <UButton label="−1" icon="i-lucide-minus" variant="soft" :disabled="!connected || counter === 0" @click="send('decrement')" />
          <UButton label="Reset" icon="i-lucide-rotate-ccw" variant="ghost" :disabled="!connected" @click="send('reset')" />
          <UButton label="+1" icon="i-lucide-plus" :disabled="!connected" @click="send('increment')" />
        </div>
      </div>

      <div class="rounded-xl overflow-hidden" style="border: 1px solid var(--editor-border);">
        <div class="px-4 py-2" style="background: var(--surface-raised); border-bottom: 1px solid var(--border-subtle);">
          <span class="text-[11px] font-mono" style="color: var(--text-tertiary);">Usage</span>
        </div>
        <pre class="p-4 text-[13px] leading-relaxed" style="background: var(--editor-bg); color: var(--editor-text); min-height: auto; font-family: var(--font-mono);"><code>const { counter, connected, connect, send } = useWebSocket()

onMounted(() => connect())

send('increment')  // or 'decrement' | 'reset'</code></pre>
      </div>
    </div>
  </div>
</template>
```

**Step 2: Add to demo hub**

In `app/pages/demo/index.vue`, add to the `demos` array:

```ts
{ to: '/demo/websocket', label: 'WebSocket', description: 'Real-time synced counter across tabs', icon: 'i-lucide-radio' },
```

**Step 3: Verify in browser**

Run: `bun run dev`, open http://localhost:3000/demo/websocket in two tabs, click +1 in one tab.
Expected: Counter updates in both tabs simultaneously.

**Step 4: Commit**

```bash
git add app/pages/demo/websocket.vue app/pages/demo/index.vue
git commit -m "feat: add WebSocket demo page with real-time counter"
```

---

## Task 4: File Upload — Server Endpoint

**Files:**
- Create: `server/api/upload.post.ts`

**Step 1: Create the upload endpoint**

```ts
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { fileURLToPath } from 'url'

const uploadsDir = join(fileURLToPath(import.meta.url), '..', '..', '..', 'data', 'uploads')

export default defineEventHandler(async (event) => {
  const formData = await readMultipartFormData(event)
  if (!formData || formData.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'No file provided' })
  }

  await mkdir(uploadsDir, { recursive: true })

  const results = []
  for (const file of formData) {
    if (!file.filename) continue
    const safeName = `${Date.now()}-${file.filename.replace(/[^a-zA-Z0-9._-]/g, '_')}`
    const filePath = join(uploadsDir, safeName)
    await writeFile(filePath, file.data)
    results.push({
      name: file.filename,
      storedAs: safeName,
      size: file.data.length,
      type: file.type || 'application/octet-stream',
    })
  }

  return { uploaded: results }
})
```

**Step 2: Create a list endpoint to see uploaded files**

Create `server/api/uploads.get.ts`:

```ts
import { readdir, stat } from 'fs/promises'
import { join } from 'path'
import { fileURLToPath } from 'url'

const uploadsDir = join(fileURLToPath(import.meta.url), '..', '..', '..', 'data', 'uploads')

export default defineEventHandler(async () => {
  try {
    const files = await readdir(uploadsDir)
    const results = await Promise.all(
      files.map(async (name) => {
        const info = await stat(join(uploadsDir, name))
        return { name, size: info.size, uploadedAt: info.mtime.toISOString() }
      })
    )
    return results.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))
  } catch {
    return []
  }
})
```

**Step 3: Commit**

```bash
git add server/api/upload.post.ts server/api/uploads.get.ts
git commit -m "feat: add file upload and listing server endpoints"
```

---

## Task 5: File Upload — Drag-and-Drop Component

**Files:**
- Create: `app/components/FileDropZone.vue`

**Step 1: Create the component**

```vue
<script setup lang="ts">
const emit = defineEmits<{
  upload: [files: File[]]
}>()

const dragging = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

function onDrop(e: DragEvent) {
  dragging.value = false
  const files = Array.from(e.dataTransfer?.files || [])
  if (files.length) emit('upload', files)
}

function onSelect(e: Event) {
  const files = Array.from((e.target as HTMLInputElement).files || [])
  if (files.length) emit('upload', files)
  if (fileInput.value) fileInput.value.value = ''
}
</script>

<template>
  <div
    class="relative rounded-xl border-2 border-dashed p-8 text-center transition-all duration-200 cursor-pointer"
    :style="{
      borderColor: dragging ? 'var(--accent)' : 'var(--border-default)',
      background: dragging ? 'var(--accent-muted)' : 'var(--surface-inset)',
    }"
    @dragover.prevent="dragging = true"
    @dragleave="dragging = false"
    @drop.prevent="onDrop"
    @click="fileInput?.click()"
  >
    <input ref="fileInput" type="file" multiple class="hidden" @change="onSelect" />
    <div class="flex flex-col items-center gap-2">
      <div
        class="size-10 rounded-xl flex items-center justify-center"
        style="background: var(--accent-muted); border: 1px solid var(--accent-glow);"
      >
        <UIcon name="i-lucide-upload-cloud" class="size-5" style="color: var(--accent);" />
      </div>
      <p class="text-[13px] font-medium" style="color: var(--text-primary);">
        {{ dragging ? 'Drop files here' : 'Drag & drop files or click to browse' }}
      </p>
      <p class="text-[11px] text-label">Any file type accepted</p>
    </div>
  </div>
</template>
```

**Step 2: Commit**

```bash
git add app/components/FileDropZone.vue
git commit -m "feat: add FileDropZone drag-and-drop component"
```

---

## Task 6: File Upload — Demo Page

**Files:**
- Create: `app/pages/demo/upload.vue`
- Modify: `app/pages/demo/index.vue`

**Step 1: Create the demo page**

```vue
<script setup lang="ts">
const toast = useToast()
const uploading = ref(false)

interface UploadedFile {
  name: string
  size: number
  uploadedAt: string
}

const files = ref<UploadedFile[]>([])

async function fetchFiles() {
  files.value = await $fetch<UploadedFile[]>('/api/uploads')
}

async function handleUpload(selected: File[]) {
  uploading.value = true
  try {
    const formData = new FormData()
    for (const file of selected) {
      formData.append('file', file)
    }
    const result = await $fetch<{ uploaded: { name: string }[] }>('/api/upload', {
      method: 'POST',
      body: formData,
    })
    toast.add({ title: `${result.uploaded.length} file(s) uploaded`, color: 'success' })
    await fetchFiles()
  } catch {
    toast.add({ title: 'Upload failed', color: 'error' })
  } finally {
    uploading.value = false
  }
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

onMounted(() => fetchFiles())
</script>

<template>
  <div>
    <PageHeader title="File Upload" />
    <div class="px-6 py-5 max-w-2xl space-y-6">
      <div class="rounded-xl p-5 bg-card space-y-4">
        <h2 class="text-section-title mb-2">Drag & Drop Upload</h2>
        <p class="text-[12px] text-body mb-4">
          Drop files onto the zone below or click to browse. Files are stored in <code class="text-[11px] font-mono px-1 py-0.5 rounded" style="background: var(--badge-subtle-bg);">data/uploads/</code>.
        </p>
        <FileDropZone @upload="handleUpload" />
        <div v-if="uploading" class="flex items-center gap-2 text-[12px] text-label">
          <UIcon name="i-lucide-loader-2" class="size-4 animate-spin" />
          Uploading...
        </div>
      </div>

      <div v-if="files.length" class="rounded-xl p-5 bg-card">
        <h2 class="text-section-title mb-3">Uploaded Files</h2>
        <div class="space-y-2">
          <div
            v-for="file in files"
            :key="file.name"
            class="flex items-center gap-3 px-3 py-2 rounded-lg"
            style="background: var(--surface-inset);"
          >
            <UIcon name="i-lucide-file" class="size-4 shrink-0" style="color: var(--text-tertiary);" />
            <div class="flex-1 min-w-0">
              <div class="text-[13px] font-medium truncate" style="color: var(--text-primary);">{{ file.name }}</div>
              <div class="text-[11px] text-label">{{ formatSize(file.size) }}</div>
            </div>
            <span class="text-[11px] text-meta shrink-0">{{ new Date(file.uploadedAt).toLocaleDateString() }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
```

**Step 2: Add to demo hub**

In `app/pages/demo/index.vue`, add to the `demos` array:

```ts
{ to: '/demo/upload', label: 'File Upload', description: 'Drag-and-drop upload with file listing', icon: 'i-lucide-upload-cloud' },
```

**Step 3: Add `data/uploads/` to `.gitignore`**

Create or append to `.gitignore`:

```
data/uploads/
```

**Step 4: Verify in browser**

Run: `bun run dev`, navigate to http://localhost:3000/demo/upload, drag a file onto the drop zone.
Expected: File uploads, appears in the list below.

**Step 5: Commit**

```bash
git add app/pages/demo/upload.vue app/pages/demo/index.vue .gitignore
git commit -m "feat: add file upload demo page with drag-and-drop"
```

---

## Task 7: SEO Meta — Composable and Page Integration

**Files:**
- Modify: `app/pages/index.vue`
- Modify: `app/pages/items/index.vue`
- Modify: `app/pages/items/[id].vue`
- Modify: `app/pages/graph.vue`
- Modify: `app/pages/settings.vue`
- Modify: `app/pages/demo/index.vue`
- Create: `app/pages/demo/seo.vue`

**Step 1: Add `useSeoMeta()` to each main page**

Add to the `<script setup>` section of each page. Examples:

**`app/pages/index.vue`** — add near top of `<script setup>`:
```ts
useSeoMeta({
  title: 'Dashboard — Nuxt Boilerplate',
  ogTitle: 'Dashboard — Nuxt Boilerplate',
  description: 'Dashboard with stats, quick actions, and overview.',
  ogDescription: 'Dashboard with stats, quick actions, and overview.',
})
```

**`app/pages/items/index.vue`** — add near top of `<script setup>`:
```ts
useSeoMeta({
  title: 'Items — Nuxt Boilerplate',
  ogTitle: 'Items — Nuxt Boilerplate',
  description: 'Browse, create, and manage items with search and import/export.',
  ogDescription: 'Browse, create, and manage items with search and import/export.',
})
```

**`app/pages/items/[id].vue`** — add after item data is available (use `useHead` with a computed for dynamic title):
```ts
useHead({
  title: computed(() => item.value ? `${item.value.title} — Nuxt Boilerplate` : 'Item — Nuxt Boilerplate'),
})
useSeoMeta({
  ogTitle: 'Item Detail — Nuxt Boilerplate',
  description: 'View and edit item details.',
  ogDescription: 'View and edit item details.',
})
```

**`app/pages/graph.vue`**:
```ts
useSeoMeta({
  title: 'Graph — Nuxt Boilerplate',
  ogTitle: 'Graph — Nuxt Boilerplate',
  description: 'Interactive graph visualization with VueFlow.',
  ogDescription: 'Interactive graph visualization with VueFlow.',
})
```

**`app/pages/settings.vue`**:
```ts
useSeoMeta({
  title: 'Settings — Nuxt Boilerplate',
  ogTitle: 'Settings — Nuxt Boilerplate',
  description: 'Customize theme colors, fonts, and typography.',
  ogDescription: 'Customize theme colors, fonts, and typography.',
})
```

**`app/pages/demo/index.vue`**:
```ts
useSeoMeta({
  title: 'Demos — Nuxt Boilerplate',
  ogTitle: 'Demos — Nuxt Boilerplate',
  description: 'Example pages showcasing boilerplate features.',
  ogDescription: 'Example pages showcasing boilerplate features.',
})
```

**Step 2: Commit**

```bash
git add app/pages/index.vue app/pages/items/index.vue app/pages/items/[id].vue app/pages/graph.vue app/pages/settings.vue app/pages/demo/index.vue
git commit -m "feat: add SEO meta tags with OG support to all pages"
```

---

## Task 8: SEO Meta — Demo Page

**Files:**
- Create: `app/pages/demo/seo.vue`
- Modify: `app/pages/demo/index.vue`

**Step 1: Create the SEO demo page**

This page shows what meta tags are currently set and demonstrates `useSeoMeta()` with a live preview.

```vue
<script setup lang="ts">
const title = ref('My Custom Page')
const description = ref('A page demonstrating dynamic SEO meta tags.')

useSeoMeta({
  title: () => `${title.value} — Nuxt Boilerplate`,
  ogTitle: () => `${title.value} — Nuxt Boilerplate`,
  description: () => description.value,
  ogDescription: () => description.value,
  ogType: 'website',
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <div>
    <PageHeader title="SEO Meta" />
    <div class="px-6 py-5 max-w-2xl space-y-6">
      <div class="rounded-xl p-5 bg-card space-y-4">
        <h2 class="text-section-title mb-2">Dynamic Meta Tags</h2>
        <p class="text-[12px] text-body mb-4">
          Edit the fields below — the page's <code class="text-[11px] font-mono px-1 py-0.5 rounded" style="background: var(--badge-subtle-bg);">&lt;head&gt;</code> meta tags update reactively.
        </p>

        <div class="field-group">
          <label class="field-label">Page Title</label>
          <input v-model="title" class="field-input" placeholder="Page title..." />
        </div>
        <div class="field-group">
          <label class="field-label">Description</label>
          <textarea v-model="description" class="field-textarea" rows="2" placeholder="Meta description..." />
        </div>
      </div>

      <!-- Preview card -->
      <div class="rounded-xl p-5 bg-card">
        <h2 class="text-section-title mb-3">Search Result Preview</h2>
        <div class="rounded-lg p-4" style="background: var(--surface-inset);">
          <div class="text-[16px] font-medium mb-1" style="color: var(--accent);">
            {{ title }} — Nuxt Boilerplate
          </div>
          <div class="text-[12px] mb-1" style="color: var(--success);">
            https://example.com/demo/seo
          </div>
          <div class="text-[13px]" style="color: var(--text-secondary);">
            {{ description }}
          </div>
        </div>
      </div>

      <!-- OG Preview -->
      <div class="rounded-xl p-5 bg-card">
        <h2 class="text-section-title mb-3">Open Graph Preview</h2>
        <div class="rounded-lg overflow-hidden" style="border: 1px solid var(--border-default);">
          <div class="h-32 flex items-center justify-center" style="background: var(--surface-inset);">
            <UIcon name="i-lucide-image" class="size-10" style="color: var(--text-disabled);" />
          </div>
          <div class="p-3" style="background: var(--surface-raised);">
            <div class="text-[10px] uppercase tracking-wider mb-1" style="color: var(--text-disabled);">example.com</div>
            <div class="text-[14px] font-medium mb-0.5" style="color: var(--text-primary);">{{ title }} — Nuxt Boilerplate</div>
            <div class="text-[12px]" style="color: var(--text-secondary);">{{ description }}</div>
          </div>
        </div>
      </div>

      <div class="rounded-xl overflow-hidden" style="border: 1px solid var(--editor-border);">
        <div class="px-4 py-2" style="background: var(--surface-raised); border-bottom: 1px solid var(--border-subtle);">
          <span class="text-[11px] font-mono" style="color: var(--text-tertiary);">Usage</span>
        </div>
        <pre class="p-4 text-[13px] leading-relaxed" style="background: var(--editor-bg); color: var(--editor-text); min-height: auto; font-family: var(--font-mono);"><code>useSeoMeta({
  title: 'My Page — Nuxt Boilerplate',
  ogTitle: 'My Page — Nuxt Boilerplate',
  description: 'Page description for search engines.',
  ogDescription: 'Page description for social cards.',
  ogType: 'website',
  twitterCard: 'summary_large_image',
})</code></pre>
      </div>
    </div>
  </div>
</template>
```

**Step 2: Add to demo hub**

In `app/pages/demo/index.vue`, add to the `demos` array:

```ts
{ to: '/demo/seo', label: 'SEO Meta', description: 'Dynamic page meta with OG tag preview', icon: 'i-lucide-search-check' },
```

**Step 3: Verify**

Run: `bun run dev`, navigate to http://localhost:3000/demo/seo, type a title — inspect `<head>` in DevTools to confirm `<title>` and `<meta property="og:title">` update.

**Step 4: Commit**

```bash
git add app/pages/demo/seo.vue app/pages/demo/index.vue
git commit -m "feat: add SEO meta demo page with live preview"
```

---

## Task 9: Notifications — Types, Server API, and Data File

**Files:**
- Modify: `app/types/index.ts`
- Create: `server/api/notifications/index.get.ts`
- Create: `server/api/notifications/index.post.ts`
- Create: `server/api/notifications/[id].put.ts`
- Create: `server/api/notifications/read-all.post.ts`

**Step 1: Add Notification type**

In `app/types/index.ts`, add:

```ts
export interface Notification {
  id: string
  title: string
  description?: string
  type: 'info' | 'success' | 'warning' | 'error'
  read: boolean
  createdAt: string
}
```

**Step 2: Create GET endpoint**

Create `server/api/notifications/index.get.ts`:

```ts
import type { Notification } from '~/types'

export default defineEventHandler(async () => {
  const notifications = await readDb<Notification[]>('notifications.json')
  return notifications.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
})
```

**Step 3: Create POST endpoint (add notification)**

Create `server/api/notifications/index.post.ts`:

```ts
import type { Notification } from '~/types'

export default defineEventHandler(async (event) => {
  const body = await readBody<Partial<Notification>>(event)
  const notifications = await readDb<Notification[]>('notifications.json')

  const notification: Notification = {
    id: crypto.randomUUID(),
    title: body.title || 'Notification',
    description: body.description,
    type: body.type || 'info',
    read: false,
    createdAt: new Date().toISOString(),
  }

  notifications.push(notification)
  await writeDb('notifications.json', notifications)
  return notification
})
```

**Step 4: Create PUT endpoint (mark as read)**

Create `server/api/notifications/[id].put.ts`:

```ts
import type { Notification } from '~/types'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const notifications = await readDb<Notification[]>('notifications.json')
  const notification = notifications.find(n => n.id === id)

  if (!notification) {
    throw createError({ statusCode: 404, statusMessage: 'Notification not found' })
  }

  notification.read = true
  await writeDb('notifications.json', notifications)
  return notification
})
```

**Step 5: Create mark-all-read endpoint**

Create `server/api/notifications/read-all.post.ts`:

```ts
import type { Notification } from '~/types'

export default defineEventHandler(async () => {
  const notifications = await readDb<Notification[]>('notifications.json')
  for (const n of notifications) {
    n.read = true
  }
  await writeDb('notifications.json', notifications)
  return { updated: notifications.length }
})
```

**Step 6: Seed initial data**

Create `data/notifications.json`:

```json
[]
```

**Step 7: Commit**

```bash
git add app/types/index.ts server/api/notifications/ data/notifications.json
git commit -m "feat: add notification types and CRUD server endpoints"
```

---

## Task 10: Notifications — Composable

**Files:**
- Create: `app/composables/useNotifications.ts`

**Step 1: Create the composable**

```ts
import type { Notification } from '~/types'

const notifications = ref<Notification[]>([])

export function useNotifications() {
  const unreadCount = computed(() => notifications.value.filter(n => !n.read).length)

  async function fetchAll() {
    notifications.value = await $fetch<Notification[]>('/api/notifications')
  }

  async function add(data: Pick<Notification, 'title' | 'type'> & { description?: string }) {
    const notification = await $fetch<Notification>('/api/notifications', {
      method: 'POST',
      body: data,
    })
    notifications.value.unshift(notification)
    return notification
  }

  async function markRead(id: string) {
    await $fetch(`/api/notifications/${id}`, { method: 'PUT' })
    const n = notifications.value.find(n => n.id === id)
    if (n) n.read = true
  }

  async function markAllRead() {
    await $fetch('/api/notifications/read-all', { method: 'POST' })
    for (const n of notifications.value) {
      n.read = true
    }
  }

  return { notifications, unreadCount, fetchAll, add, markRead, markAllRead }
}
```

**Step 2: Commit**

```bash
git add app/composables/useNotifications.ts
git commit -m "feat: add useNotifications composable"
```

---

## Task 11: Notifications — Bell Icon + Dropdown in Sidebar

**Files:**
- Create: `app/components/NotificationBell.vue`
- Modify: `app/app.vue`

**Step 1: Create the NotificationBell component**

```vue
<script setup lang="ts">
import type { Notification } from '~/types'

const { notifications, unreadCount, fetchAll, markRead, markAllRead } = useNotifications()
const open = ref(false)

onMounted(() => fetchAll())

const iconForType: Record<Notification['type'], string> = {
  info: 'i-lucide-info',
  success: 'i-lucide-check-circle',
  warning: 'i-lucide-alert-triangle',
  error: 'i-lucide-x-circle',
}

const colorForType: Record<Notification['type'], string> = {
  info: 'var(--accent)',
  success: 'var(--success)',
  warning: 'var(--warning)',
  error: 'var(--error)',
}

function timeAgo(dateStr: string) {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}
</script>

<template>
  <UPopover v-model:open="open">
    <button
      class="relative flex items-center justify-center size-7 rounded-lg transition-all duration-150 focus-ring press-scale"
      style="color: var(--text-tertiary);"
      @mouseenter="($event.currentTarget as HTMLElement).style.background = 'var(--surface-hover)'"
      @mouseleave="($event.currentTarget as HTMLElement).style.background = 'transparent'"
    >
      <UIcon name="i-lucide-bell" class="size-4" />
      <span
        v-if="unreadCount > 0"
        class="absolute -top-0.5 -right-0.5 size-4 rounded-full text-[9px] font-bold flex items-center justify-center text-white"
        style="background: var(--error);"
      >
        {{ unreadCount > 9 ? '9+' : unreadCount }}
      </span>
    </button>
    <template #content>
      <div class="w-80" style="background: var(--surface-overlay);">
        <div class="flex items-center justify-between px-4 py-3" style="border-bottom: 1px solid var(--border-subtle);">
          <span class="text-[13px] font-semibold" style="color: var(--text-primary);">Notifications</span>
          <button
            v-if="unreadCount > 0"
            class="text-[11px] font-medium transition-colors"
            style="color: var(--accent);"
            @click="markAllRead"
          >
            Mark all read
          </button>
        </div>
        <div class="max-h-[320px] overflow-y-auto">
          <template v-if="notifications.length">
            <button
              v-for="n in notifications"
              :key="n.id"
              class="w-full flex items-start gap-3 px-4 py-3 text-left transition-colors"
              :style="{ background: n.read ? undefined : 'var(--accent-muted)' }"
              @click="markRead(n.id)"
            >
              <UIcon :name="iconForType[n.type]" class="size-4 shrink-0 mt-0.5" :style="{ color: colorForType[n.type] }" />
              <div class="flex-1 min-w-0">
                <div class="text-[13px] font-medium" :style="{ color: n.read ? 'var(--text-secondary)' : 'var(--text-primary)' }">{{ n.title }}</div>
                <div v-if="n.description" class="text-[11px] mt-0.5" style="color: var(--text-tertiary);">{{ n.description }}</div>
                <div class="text-[10px] mt-1" style="color: var(--text-disabled);">{{ timeAgo(n.createdAt) }}</div>
              </div>
              <span v-if="!n.read" class="size-2 rounded-full shrink-0 mt-1.5" style="background: var(--accent);" />
            </button>
          </template>
          <div v-else class="px-4 py-8 text-center">
            <UIcon name="i-lucide-bell-off" class="size-6 mx-auto mb-2" style="color: var(--text-disabled);" />
            <p class="text-[12px]" style="color: var(--text-disabled);">No notifications</p>
          </div>
        </div>
      </div>
    </template>
  </UPopover>
</template>
```

**Step 2: Add NotificationBell to sidebar in `app/app.vue`**

Add the bell between the search shortcut div and the theme toggle div. Find the `<!-- Theme toggle -->` comment and add before it:

```vue
<!-- Notifications -->
<div :class="sidebarCollapsed ? 'px-1.5 pb-1' : 'px-2.5 pb-1'">
  <div :class="sidebarCollapsed ? 'flex justify-center' : 'flex justify-start px-3'">
    <NotificationBell />
  </div>
</div>
```

**Step 3: Load notifications on mount — add to `app.vue`**

In the `onMounted` callback, add notification fetch:

```ts
const { fetchAll: fetchNotifications } = useNotifications()

onMounted(async () => {
  await Promise.all([fetchItems(), loadTheme(), fetchNotifications()])
})
```

**Step 4: Verify in browser**

Run: `bun run dev`, check that the bell icon appears in the sidebar. Manually POST a notification via DevTools or curl:

```bash
curl -X POST http://localhost:3000/api/notifications -H 'Content-Type: application/json' -d '{"title":"Test notification","type":"info","description":"Hello world"}'
```

Refresh — bell should show badge with "1", click to see dropdown.

**Step 5: Commit**

```bash
git add app/components/NotificationBell.vue app/app.vue
git commit -m "feat: add notification bell with dropdown to sidebar"
```

---

## Task 12: Notifications — Demo Page with Trigger Buttons

**Files:**
- Create: `app/pages/demo/notifications.vue`
- Modify: `app/pages/demo/index.vue`

**Step 1: Create the demo page**

```vue
<script setup lang="ts">
useSeoMeta({
  title: 'Notifications Demo — Nuxt Boilerplate',
  ogTitle: 'Notifications Demo — Nuxt Boilerplate',
  description: 'Real-time notification center pattern.',
  ogDescription: 'Real-time notification center pattern.',
})

const { notifications, unreadCount, add, markAllRead } = useNotifications()
const sending = ref(false)

async function sendNotification(type: 'info' | 'success' | 'warning' | 'error') {
  sending.value = true
  try {
    const titles: Record<string, string> = {
      info: 'New update available',
      success: 'Deployment complete',
      warning: 'Storage running low',
      error: 'Build failed',
    }
    const descriptions: Record<string, string> = {
      info: 'Version 2.1.0 is ready to install.',
      success: 'Your app was deployed to production.',
      warning: 'You have used 85% of your storage quota.',
      error: 'Pipeline failed at the test stage.',
    }
    await add({ title: titles[type], description: descriptions[type], type })
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <div>
    <PageHeader title="Notifications" />
    <div class="px-6 py-5 max-w-2xl space-y-6">
      <div class="rounded-xl p-5 bg-card">
        <h2 class="text-section-title mb-2">Notification Center</h2>
        <p class="text-[12px] text-body mb-5">
          Send test notifications and watch the bell icon in the sidebar update.
          <span class="font-medium" style="color: var(--text-primary);">{{ unreadCount }} unread</span> of {{ notifications.length }} total.
        </p>
        <div class="flex flex-wrap gap-3">
          <UButton label="Info" icon="i-lucide-info" color="info" variant="soft" :loading="sending" @click="sendNotification('info')" />
          <UButton label="Success" icon="i-lucide-check-circle" color="success" variant="soft" :loading="sending" @click="sendNotification('success')" />
          <UButton label="Warning" icon="i-lucide-alert-triangle" color="warning" variant="soft" :loading="sending" @click="sendNotification('warning')" />
          <UButton label="Error" icon="i-lucide-x-circle" color="error" variant="soft" :loading="sending" @click="sendNotification('error')" />
        </div>
        <div v-if="unreadCount > 0" class="mt-4">
          <UButton label="Mark all read" icon="i-lucide-check-check" variant="ghost" size="sm" @click="markAllRead" />
        </div>
      </div>

      <div class="rounded-xl overflow-hidden" style="border: 1px solid var(--editor-border);">
        <div class="px-4 py-2" style="background: var(--surface-raised); border-bottom: 1px solid var(--border-subtle);">
          <span class="text-[11px] font-mono" style="color: var(--text-tertiary);">Usage</span>
        </div>
        <pre class="p-4 text-[13px] leading-relaxed" style="background: var(--editor-bg); color: var(--editor-text); min-height: auto; font-family: var(--font-mono);"><code>const { notifications, unreadCount, add, markRead, markAllRead } = useNotifications()

await add({
  title: 'Deployment complete',
  description: 'Your app was deployed to production.',
  type: 'success', // 'info' | 'warning' | 'error'
})</code></pre>
      </div>
    </div>
  </div>
</template>
```

**Step 2: Add to demo hub**

In `app/pages/demo/index.vue`, add to the `demos` array:

```ts
{ to: '/demo/notifications', label: 'Notifications', description: 'Bell icon with notification center', icon: 'i-lucide-bell-ring' },
```

**Step 3: Verify end-to-end**

Run: `bun run dev`, navigate to http://localhost:3000/demo/notifications, click "Info" button.
Expected: Bell icon in sidebar shows red badge "1". Click bell, notification appears in dropdown. Click notification, it marks as read.

**Step 4: Commit**

```bash
git add app/pages/demo/notifications.vue app/pages/demo/index.vue
git commit -m "feat: add notifications demo page with trigger buttons"
```

---

## Task 13: Final — Typecheck and Verify

**Step 1: Run typecheck**

Run: `bun run typecheck`
Expected: No type errors.

**Step 2: Verify all demo hub links work**

Navigate to http://localhost:3000/demo — all 7 demo cards should appear (toasts, markdown, env, websocket, upload, seo, notifications).

**Step 3: Test WebSocket in two tabs**

Open http://localhost:3000/demo/websocket in two tabs, click +1 in one.
Expected: Both update.

**Step 4: Test file upload**

Drag a file to http://localhost:3000/demo/upload.
Expected: Uploads, appears in file list.

**Step 5: Test notifications**

Click notification buttons on http://localhost:3000/demo/notifications.
Expected: Bell badge updates, dropdown shows notifications.

**Step 6: Final commit**

```bash
git add -A
git commit -m "feat: add Tier 3 power features — WebSocket, file upload, SEO meta, notifications"
```
