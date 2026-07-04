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
        <div
          class="px-4 py-3 flex items-center justify-between"
          style="border-bottom: 1px solid var(--border-subtle);"
        >
          <span
            class="text-[14px] font-semibold"
            style="color: var(--text-primary);"
          >Keyboard Shortcuts</span>
          <kbd
            class="text-[10px] font-mono px-1.5 py-0.5 rounded"
            style="background: var(--badge-subtle-bg); color: var(--text-disabled);"
          >ESC</kbd>
        </div>
        <div class="p-2">
          <div
            v-for="shortcut in shortcuts"
            :key="shortcut.description"
            class="flex items-center justify-between px-3 py-2"
          >
            <span
              class="text-[13px]"
              style="color: var(--text-secondary);"
            >{{ shortcut.description }}</span>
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
