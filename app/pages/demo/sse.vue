<script setup lang="ts">
const { events, connected, connect, disconnect } = useSSE('/api/events')

onMounted(() => connect())
onUnmounted(() => disconnect())
</script>

<template>
  <div>
    <PageHeader title="Server-Sent Events" />
    <div class="px-6 py-5 max-w-2xl space-y-6">
      <div class="rounded-xl p-5 bg-card">
        <h2 class="text-section-title mb-2">
          Live Event Stream
        </h2>
        <p class="text-[12px] text-body mb-5">
          Events are pushed from the server every 2 seconds via SSE. No polling required.
        </p>

        <div class="flex items-center gap-2 mb-4">
          <span
            class="size-2 rounded-full"
            :style="{ background: connected ? 'var(--success)' : 'var(--error)' }"
          />
          <span class="text-[11px] text-label">{{ connected ? 'Connected' : 'Disconnected' }}</span>
          <span class="text-[11px] font-mono text-meta ml-auto">{{ events.length }} events</span>
        </div>

        <div class="space-y-1.5 max-h-[300px] overflow-y-auto">
          <div
            v-for="event in events"
            :key="event.id"
            class="flex items-center gap-3 px-3 py-2 rounded-lg text-[12px]"
            style="background: var(--surface-inset);"
          >
            <span
              class="font-mono tabular-nums"
              style="color: var(--accent);"
            >#{{ event.id }}</span>
            <span
              class="flex-1"
              style="color: var(--text-primary);"
            >{{ event.message }}</span>
            <span
              class="font-mono text-[10px]"
              style="color: var(--text-disabled);"
            >
              {{ new Date(event.timestamp).toLocaleTimeString() }}
            </span>
          </div>
          <div
            v-if="!events.length"
            class="text-center py-4"
          >
            <span
              class="text-[12px]"
              style="color: var(--text-disabled);"
            >Waiting for events...</span>
          </div>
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
        ><code>const { events, connected, connect, disconnect } = useSSE('/api/events')

onMounted(() => connect())
onUnmounted(() => disconnect())</code></pre>
      </div>
    </div>
  </div>
</template>
