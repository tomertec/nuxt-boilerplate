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
        <h2 class="text-section-title mb-2">
          Real-time Counter
        </h2>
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
          <span
            class="stat-number text-5xl tabular-nums"
            style="color: var(--accent);"
          >{{ counter }}</span>
        </div>

        <div class="flex justify-center gap-3">
          <UButton
            label="−1"
            icon="i-lucide-minus"
            variant="soft"
            :disabled="!connected || counter === 0"
            @click="send('decrement')"
          />
          <UButton
            label="Reset"
            icon="i-lucide-rotate-ccw"
            variant="ghost"
            :disabled="!connected"
            @click="send('reset')"
          />
          <UButton
            label="+1"
            icon="i-lucide-plus"
            :disabled="!connected"
            @click="send('increment')"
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
        ><code>const { counter, connected, connect, send } = useWebSocket()

onMounted(() => connect())

send('increment')  // or 'decrement' | 'reset'</code></pre>
      </div>
    </div>
  </div>
</template>
