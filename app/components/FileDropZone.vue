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
    <input
      ref="fileInput"
      type="file"
      multiple
      class="hidden"
      @change="onSelect"
    >
    <div class="flex flex-col items-center gap-2">
      <div
        class="size-10 rounded-xl flex items-center justify-center"
        style="background: var(--accent-muted); border: 1px solid var(--accent-glow);"
      >
        <UIcon
          name="i-lucide-upload-cloud"
          class="size-5"
          style="color: var(--accent);"
        />
      </div>
      <p
        class="text-[13px] font-medium"
        style="color: var(--text-primary);"
      >
        {{ dragging ? 'Drop files here' : 'Drag & drop files or click to browse' }}
      </p>
      <p class="text-[11px] text-label">
        Any file type accepted
      </p>
    </div>
  </div>
</template>
