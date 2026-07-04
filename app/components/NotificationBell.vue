<script setup lang="ts">
import type { Notification } from '~/types'

const { notifications, unreadCount, fetchAll, markRead, markAllRead } = useNotifications()
const open = ref(false)

const bellRinging = ref(false)

watch(unreadCount, (newVal, oldVal) => {
  if (newVal > oldVal) {
    bellRinging.value = true
    setTimeout(() => { bellRinging.value = false }, 700)
  }
})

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
      <UIcon
        name="i-lucide-bell"
        class="size-4"
        :class="{ 'bell-ring': bellRinging }"
      />
      <span
        v-if="unreadCount > 0"
        class="absolute -top-0.5 -right-0.5 size-4 rounded-full text-[9px] font-bold flex items-center justify-center text-white badge-bounce-in"
        style="background: var(--error);"
      >
        {{ unreadCount > 9 ? '9+' : unreadCount }}
      </span>
    </button>
    <template #content>
      <div
        class="w-80"
        style="background: var(--surface-overlay);"
      >
        <div
          class="flex items-center justify-between px-4 py-3"
          style="border-bottom: 1px solid var(--border-subtle);"
        >
          <span
            class="text-[13px] font-semibold"
            style="color: var(--text-primary);"
          >Notifications</span>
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
              <UIcon
                :name="iconForType[n.type]"
                class="size-4 shrink-0 mt-0.5"
                :style="{ color: colorForType[n.type] }"
              />
              <div class="flex-1 min-w-0">
                <div
                  class="text-[13px] font-medium"
                  :style="{ color: n.read ? 'var(--text-secondary)' : 'var(--text-primary)' }"
                >
                  {{ n.title }}
                </div>
                <div
                  v-if="n.description"
                  class="text-[11px] mt-0.5"
                  style="color: var(--text-tertiary);"
                >
                  {{ n.description }}
                </div>
                <div
                  class="text-[10px] mt-1"
                  style="color: var(--text-disabled);"
                >
                  {{ timeAgo(n.createdAt) }}
                </div>
              </div>
              <span
                v-if="!n.read"
                class="size-2 rounded-full shrink-0 mt-1.5"
                style="background: var(--accent);"
              />
            </button>
          </template>
          <div
            v-else
            class="px-4 py-8 text-center"
          >
            <UIcon
              name="i-lucide-bell-off"
              class="size-6 mx-auto mb-2"
              style="color: var(--text-disabled);"
            />
            <p
              class="text-[12px]"
              style="color: var(--text-disabled);"
            >
              No notifications
            </p>
          </div>
        </div>
      </div>
    </template>
  </UPopover>
</template>
