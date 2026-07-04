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
  toast.add({ title: 'Info', description: 'Here is some useful information.', color: 'info' })
}
</script>

<template>
  <div>
    <PageHeader title="Toast Notifications" />
    <div class="px-6 py-5 max-w-2xl space-y-6">
      <div class="rounded-xl p-5 bg-card">
        <h2 class="text-section-title mb-2">
          Notification Toasts
        </h2>
        <p class="text-[12px] text-body mb-5">
          Click the buttons below to trigger different toast styles using <code
            class="text-[11px] font-mono px-1 py-0.5 rounded"
            style="background: var(--badge-subtle-bg);"
          >useToast()</code>.
        </p>
        <div class="flex flex-wrap gap-3">
          <UButton
            label="Success"
            icon="i-lucide-check-circle"
            color="success"
            variant="soft"
            @click="showSuccess"
          />
          <UButton
            label="Error"
            icon="i-lucide-x-circle"
            color="error"
            variant="soft"
            @click="showError"
          />
          <UButton
            label="Warning"
            icon="i-lucide-alert-triangle"
            color="warning"
            variant="soft"
            @click="showWarning"
          />
          <UButton
            label="Info"
            icon="i-lucide-info"
            color="info"
            variant="soft"
            @click="showInfo"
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
        ><code>const toast = useToast()

toast.add({
  title: 'Success!',
  description: 'Operation completed.',
  color: 'success', // 'error' | 'warning' | 'info'
})</code></pre>
      </div>
    </div>
  </div>
</template>
