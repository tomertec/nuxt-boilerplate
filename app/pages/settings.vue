<script setup lang="ts">
useSeoMeta({
  title: 'Settings — Nuxt Boilerplate',
  ogTitle: 'Settings — Nuxt Boilerplate',
  description: 'Customize theme colors, fonts, and typography.',
  ogDescription: 'Customize theme colors, fonts, and typography.',
})

const {
  themeConfig, load, save,
  setPrimary, setNeutral, resetAccent,
  setSansFont, setSerifFont, setMonoFont, setTracking,
} = useTheme()
const toast = useToast()
const saving = ref(false)

onMounted(() => load())

async function handleSave() {
  saving.value = true
  try {
    await save()
    toast.add({ title: 'Settings saved', color: 'success' })
  }
  finally {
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
      <!-- Theme presets -->
      <div class="rounded-xl p-5 bg-card">
        <h2 class="text-section-title mb-4 flex items-center gap-2">
          <UIcon
            name="i-lucide-palette"
            class="size-4"
            style="color: var(--accent);"
          />
          Theme
        </h2>
        <p class="text-[12px] text-body mb-5">
          Pick a full color scheme. Changes apply immediately — click Save to persist.
        </p>
        <ThemeGallery />
      </div>

      <!-- Accent & neutral fine-tuning -->
      <div class="rounded-xl p-5 bg-card">
        <div class="flex items-center justify-between mb-1">
          <h2 class="text-section-title flex items-center gap-2">
            <UIcon
              name="i-lucide-droplet"
              class="size-4"
              style="color: var(--accent);"
            />
            Accent &amp; Neutral
          </h2>
          <button
            v-if="themeConfig.primaryColor"
            class="text-[11px] px-2 py-1 rounded-lg transition-colors focus-ring press-scale"
            style="color: var(--text-tertiary); background: var(--input-bg); border: 1px solid var(--border-subtle);"
            @click="resetAccent"
          >
            Reset to theme default
          </button>
        </div>
        <p class="text-[12px] text-body mb-5">
          Override the accent and neutral colors on top of the selected theme.
        </p>
        <ThemePicker
          :primary="themeConfig.primaryColor"
          :neutral="themeConfig.neutralColor"
          @update:primary="setPrimary"
          @update:neutral="setNeutral"
        />
      </div>

      <!-- Typography section -->
      <div class="rounded-xl p-5 bg-card">
        <h2 class="text-section-title mb-1 flex items-center gap-2">
          <UIcon
            name="i-lucide-type"
            class="size-4"
            style="color: var(--accent);"
          />
          Typography
        </h2>
        <p class="text-[11px] text-meta mb-5 flex items-center gap-1.5">
          <UIcon
            name="i-lucide-info"
            class="size-3"
          />
          Custom fonts are loaded from Google Fonts. Leave empty to use defaults.
        </p>

        <!-- Font Family -->
        <div class="mb-5">
          <div
            class="text-[10px] font-semibold uppercase tracking-wider mb-3 flex items-center gap-1.5"
            style="color: var(--text-tertiary);"
          >
            <UIcon
              name="i-lucide-chevron-down"
              class="size-3"
            />
            Font Family
          </div>

          <div class="space-y-3">
            <FontPicker
              :model-value="themeConfig.typography.sansFont"
              category="sans-serif"
              label="Sans-Serif"
              @update:model-value="setSansFont"
            />
            <FontPicker
              :model-value="themeConfig.typography.serifFont"
              category="serif"
              label="Serif"
              @update:model-value="setSerifFont"
            />
            <FontPicker
              :model-value="themeConfig.typography.monoFont"
              category="monospace"
              label="Mono"
              @update:model-value="setMonoFont"
            />
          </div>
        </div>

        <!-- Letter Spacing -->
        <div>
          <div
            class="text-[10px] font-semibold uppercase tracking-wider mb-3 flex items-center gap-1.5"
            style="color: var(--text-tertiary);"
          >
            <UIcon
              name="i-lucide-chevron-down"
              class="size-3"
            />
            Letter Spacing
          </div>

          <div class="flex items-center gap-3">
            <label class="field-label shrink-0 w-16">Tracking</label>
            <input
              type="range"
              :value="themeConfig.typography.tracking"
              min="-0.05"
              max="0.1"
              step="0.005"
              class="flex-1 h-1.5 rounded-full appearance-none cursor-pointer"
              style="background: var(--border-default); accent-color: var(--accent, #14b8a6);"
              @input="setTracking(Number(($event.target as HTMLInputElement).value))"
            >
            <div class="flex items-center gap-1 shrink-0">
              <input
                :value="themeConfig.typography.tracking"
                type="number"
                min="-0.05"
                max="0.1"
                step="0.005"
                class="w-16 text-center text-[12px] font-mono py-1 px-2 rounded-lg"
                style="background: var(--input-bg); border: 1px solid var(--border-subtle); color: var(--text-primary);"
                @input="setTracking(Number(($event.target as HTMLInputElement).value))"
              >
              <span
                class="text-[11px] font-mono"
                style="color: var(--text-disabled);"
              >em</span>
            </div>
          </div>
        </div>
      </div>

      <!-- App info -->
      <div class="rounded-xl p-5 bg-card">
        <h2 class="text-section-title mb-4 flex items-center gap-2">
          <UIcon
            name="i-lucide-info"
            class="size-4"
            style="color: var(--accent);"
          />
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
