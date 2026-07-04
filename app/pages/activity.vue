<script setup lang="ts">
import type { ActivityEvent } from '~/types'

useSeoMeta({
  title: 'Activity — Nuxt Boilerplate',
  ogTitle: 'Activity — Nuxt Boilerplate',
  description: 'Recent activity timeline.',
  ogDescription: 'Recent activity timeline.',
})

const events = ref<ActivityEvent[]>([])
const loading = ref(true)

const iconMap: Record<string, string> = {
  'item.created': 'i-lucide-plus-circle',
  'item.updated': 'i-lucide-edit',
  'item.deleted': 'i-lucide-trash-2',
  'user.login': 'i-lucide-log-in',
  'user.register': 'i-lucide-user-plus',
}

const colorMap: Record<string, string> = {
  'item.created': 'var(--success)',
  'item.updated': 'var(--accent)',
  'item.deleted': 'var(--error)',
  'user.login': 'var(--accent)',
  'user.register': 'var(--success)',
}

const labelMap: Record<string, string> = {
  'item.created': 'Item created',
  'item.updated': 'Item updated',
  'item.deleted': 'Item deleted',
  'user.login': 'User signed in',
  'user.register': 'User registered',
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

onMounted(async () => {
  events.value = await $fetch<ActivityEvent[]>('/api/activity')
  loading.value = false
})
</script>

<template>
  <div>
    <PageHeader title="Activity" />
    <div class="px-6 py-5 max-w-2xl">
      <div
        v-if="loading"
        class="space-y-4"
      >
        <div
          v-for="n in 5"
          :key="n"
          class="flex gap-3 animate-pulse"
        >
          <div class="size-8 rounded-full skeleton-shine shrink-0" />
          <div class="flex-1 space-y-2">
            <div class="h-3 w-32 rounded skeleton-shine" />
            <div class="h-3 w-48 rounded skeleton-shine" />
          </div>
        </div>
      </div>

      <div
        v-else-if="!events.length"
        class="flex flex-col items-center justify-center py-16"
      >
        <UIcon
          name="i-lucide-activity"
          class="size-10 mb-3"
          style="color: var(--text-disabled);"
        />
        <p
          class="text-[13px]"
          style="color: var(--text-disabled);"
        >
          No activity yet
        </p>
      </div>

      <div
        v-else
        class="relative"
      >
        <!-- Timeline line -->
        <div
          class="absolute left-4 top-0 bottom-0 w-px"
          style="background: var(--border-subtle);"
        />

        <div
          v-for="event in events"
          :key="event.id"
          class="relative flex gap-4 pb-6"
        >
          <!-- Icon -->
          <div
            class="size-8 rounded-full flex items-center justify-center shrink-0 z-10"
            :style="{ background: 'var(--surface-base)', border: '2px solid ' + (colorMap[event.action] || 'var(--border-default)') }"
          >
            <UIcon
              :name="iconMap[event.action] || 'i-lucide-circle'"
              class="size-3.5"
              :style="{ color: colorMap[event.action] || 'var(--text-tertiary)' }"
            />
          </div>
          <!-- Content -->
          <div class="flex-1 min-w-0 pt-1">
            <div
              class="text-[13px]"
              style="color: var(--text-primary);"
            >
              <span class="font-medium">{{ labelMap[event.action] || event.action }}</span>
              <span style="color: var(--text-tertiary);"> — {{ event.subject }}</span>
            </div>
            <div
              v-if="event.userName"
              class="text-[11px] mt-0.5"
              style="color: var(--text-disabled);"
            >
              by {{ event.userName }}
            </div>
            <div
              class="text-[11px] mt-0.5"
              style="color: var(--text-disabled);"
            >
              {{ timeAgo(event.createdAt) }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
