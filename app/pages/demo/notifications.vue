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
    await add({ title: titles[type]!, description: descriptions[type], type })
  }
  finally {
    sending.value = false
  }
}
</script>

<template>
  <div>
    <PageHeader title="Notifications" />
    <div class="px-6 py-5 max-w-2xl space-y-6">
      <div class="rounded-xl p-5 bg-card">
        <h2 class="text-section-title mb-2">
          Notification Center
        </h2>
        <p class="text-[12px] text-body mb-5">
          Send test notifications and watch the bell icon in the sidebar update.
          <span
            class="font-medium"
            style="color: var(--text-primary);"
          >{{ unreadCount }} unread</span> of {{ notifications.length }} total.
        </p>
        <div class="flex flex-wrap gap-3">
          <UButton
            label="Info"
            icon="i-lucide-info"
            color="info"
            variant="soft"
            :loading="sending"
            @click="sendNotification('info')"
          />
          <UButton
            label="Success"
            icon="i-lucide-check-circle"
            color="success"
            variant="soft"
            :loading="sending"
            @click="sendNotification('success')"
          />
          <UButton
            label="Warning"
            icon="i-lucide-alert-triangle"
            color="warning"
            variant="soft"
            :loading="sending"
            @click="sendNotification('warning')"
          />
          <UButton
            label="Error"
            icon="i-lucide-x-circle"
            color="error"
            variant="soft"
            :loading="sending"
            @click="sendNotification('error')"
          />
        </div>
        <div
          v-if="unreadCount > 0"
          class="mt-4"
        >
          <UButton
            label="Mark all read"
            icon="i-lucide-check-check"
            variant="ghost"
            size="sm"
            @click="markAllRead"
          />
        </div>
      </div>

      <div
        class="rounded-xl overflow-hidden"
        style="border: 1px solid var(--editor-border);"
      >
        <div
          class="px-4 py-2"
          style="background: var(--surface-raised); border-bottom: 1px solid var(--border-subtle);"
        >
          <span
            class="text-[11px] font-mono"
            style="color: var(--text-tertiary);"
          >Usage</span>
        </div>
        <pre
          class="p-4 text-[13px] leading-relaxed"
          style="background: var(--editor-bg); color: var(--editor-text); min-height: auto; font-family: var(--font-mono);"
        ><code>const { notifications, unreadCount, add, markRead, markAllRead } = useNotifications()

await add({
  title: 'Deployment complete',
  description: 'Your app was deployed to production.',
  type: 'success', // 'info' | 'warning' | 'error'
})</code></pre>
      </div>
    </div>
  </div>
</template>
