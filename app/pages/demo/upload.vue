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
  }
  catch {
    toast.add({ title: 'Upload failed', color: 'error' })
  }
  finally {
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
        <h2 class="text-section-title mb-2">
          Drag & Drop Upload
        </h2>
        <p class="text-[12px] text-body mb-4">
          Drop files onto the zone below or click to browse. Files are stored in <code
            class="text-[11px] font-mono px-1 py-0.5 rounded"
            style="background: var(--badge-subtle-bg);"
          >data/uploads/</code>.
        </p>
        <FileDropZone @upload="handleUpload" />
        <div
          v-if="uploading"
          class="flex items-center gap-2 text-[12px] text-label"
        >
          <UIcon
            name="i-lucide-loader-2"
            class="size-4 animate-spin"
          />
          Uploading...
        </div>
      </div>

      <div
        v-if="files.length"
        class="rounded-xl p-5 bg-card"
      >
        <h2 class="text-section-title mb-3">
          Uploaded Files
        </h2>
        <div class="space-y-2">
          <div
            v-for="file in files"
            :key="file.name"
            class="flex items-center gap-3 px-3 py-2 rounded-lg"
            style="background: var(--surface-inset);"
          >
            <UIcon
              name="i-lucide-file"
              class="size-4 shrink-0"
              style="color: var(--text-tertiary);"
            />
            <div class="flex-1 min-w-0">
              <div
                class="text-[13px] font-medium truncate"
                style="color: var(--text-primary);"
              >
                {{ file.name }}
              </div>
              <div class="text-[11px] text-label">
                {{ formatSize(file.size) }}
              </div>
            </div>
            <span class="text-[11px] text-meta shrink-0">{{ new Date(file.uploadedAt).toLocaleDateString() }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
