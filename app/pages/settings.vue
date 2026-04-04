<script setup lang="ts">
const { themeConfig, load, save, setPrimary, setNeutral } = useTheme()
const toast = useToast()
const saving = ref(false)

onMounted(() => load())

async function handleSave() {
  saving.value = true
  try {
    await save()
    toast.add({ title: 'Settings saved', color: 'success' })
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div>
    <PageHeader title="Settings">
      <UButton
        label="Save"
        icon="i-lucide-check"
        size="sm"
        :loading="saving"
        @click="handleSave"
      />
    </PageHeader>

    <div class="px-6 py-5 max-w-2xl space-y-6">
      <!-- Theme section -->
      <div class="rounded-xl p-5 bg-card">
        <h2 class="text-section-title mb-4 flex items-center gap-2">
          <UIcon name="i-lucide-palette" class="size-4" style="color: var(--accent);" />
          Theme
        </h2>
        <p class="text-[12px] text-body mb-5">
          Choose your primary and neutral colors. Changes apply immediately — click Save to persist.
        </p>
        <ThemePicker
          :primary="themeConfig.primaryColor"
          :neutral="themeConfig.neutralColor"
          @update:primary="setPrimary"
          @update:neutral="setNeutral"
        />
      </div>

      <!-- App info -->
      <div class="rounded-xl p-5 bg-card">
        <h2 class="text-section-title mb-4 flex items-center gap-2">
          <UIcon name="i-lucide-info" class="size-4" style="color: var(--accent);" />
          About
        </h2>
        <div class="space-y-2 text-[12px]">
          <div class="flex justify-between">
            <span class="text-label">Framework</span>
            <span class="font-mono text-body">Nuxt 3</span>
          </div>
          <div class="flex justify-between">
            <span class="text-label">UI Library</span>
            <span class="font-mono text-body">Nuxt UI v3</span>
          </div>
          <div class="flex justify-between">
            <span class="text-label">Styling</span>
            <span class="font-mono text-body">Tailwind CSS</span>
          </div>
          <div class="flex justify-between">
            <span class="text-label">Visualization</span>
            <span class="font-mono text-body">VueFlow</span>
          </div>
          <div class="flex justify-between">
            <span class="text-label">Runtime</span>
            <span class="font-mono text-body">Bun</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
