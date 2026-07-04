<script setup lang="ts">
useSeoMeta({
  title: 'Demos — Nuxt Boilerplate',
  ogTitle: 'Demos — Nuxt Boilerplate',
  description: 'Example pages showcasing boilerplate features.',
  ogDescription: 'Example pages showcasing boilerplate features.',
})

const demos = [
  { to: '/demo/toasts', label: 'Toast Notifications', description: 'Success, error, warning, info toasts', icon: 'i-lucide-bell' },
  { to: '/demo/markdown', label: 'Markdown Renderer', description: 'Live GFM editor with preview', icon: 'i-lucide-file-text' },
  { to: '/demo/env', label: 'Environment', description: 'Server & client runtime info', icon: 'i-lucide-monitor' },
  { to: '/demo/websocket', label: 'WebSocket', description: 'Real-time synced counter across tabs', icon: 'i-lucide-radio' },
  { to: '/demo/upload', label: 'File Upload', description: 'Drag-and-drop upload with file listing', icon: 'i-lucide-upload-cloud' },
  { to: '/demo/seo', label: 'SEO Meta', description: 'Dynamic page meta with OG tag preview', icon: 'i-lucide-search-check' },
  { to: '/demo/notifications', label: 'Notifications', description: 'Bell icon with notification center', icon: 'i-lucide-bell-ring' },
  { to: '/demo/sse', label: 'Server-Sent Events', description: 'Live server event stream', icon: 'i-lucide-radio-tower' },
]
</script>

<template>
  <div>
    <PageHeader title="Demos" />
    <div class="px-6 py-5 space-y-3">
      <p class="text-[13px] text-body mb-4">
        Example pages showcasing boilerplate features and patterns.
      </p>
      <NuxtLink
        v-for="demo in demos"
        :key="demo.to"
        :to="demo.to"
        class="block rounded-xl p-4 focus-ring hover-card bg-card group"
      >
        <div class="flex items-center gap-3">
          <div
            class="size-8 rounded-lg flex items-center justify-center shrink-0"
            style="background: var(--accent-muted); border: 1px solid var(--accent-glow);"
          >
            <UIcon
              :name="demo.icon"
              class="size-4"
              style="color: var(--accent);"
            />
          </div>
          <div class="flex-1 min-w-0">
            <div
              class="text-[13px] font-medium"
              style="color: var(--text-primary);"
            >{{ demo.label }}</div>
            <div class="text-[11px] text-label">{{ demo.description }}</div>
          </div>
          <UIcon
            name="i-lucide-arrow-right"
            class="size-4 text-meta opacity-0 group-hover:opacity-100 transition-all duration-200 group-hover:translate-x-0.5"
          />
        </div>
      </NuxtLink>
    </div>
  </div>
</template>
