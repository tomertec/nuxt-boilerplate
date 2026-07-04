<script setup lang="ts">
const { themeConfig, setTheme } = useTheme()

const groups = [
  { label: 'Dark', themes: DARK_THEMES },
  { label: 'Light', themes: LIGHT_THEMES },
]
</script>

<template>
  <div class="space-y-5">
    <div
      v-for="group in groups"
      :key="group.label"
    >
      <div class="text-section-label mb-2.5">
        {{ group.label }}
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
        <button
          v-for="theme in group.themes"
          :key="theme.id"
          class="relative flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left transition-all duration-200 press-scale"
          :style="{
            background: 'var(--input-bg)',
            border: theme.id === themeConfig.theme ? '1px solid var(--accent)' : '1px solid var(--border-subtle)',
            boxShadow: theme.id === themeConfig.theme ? '0 0 0 3px var(--accent-glow)' : 'none',
          }"
          @mouseenter="theme.id !== themeConfig.theme && (($event.currentTarget as HTMLElement).style.borderColor = 'var(--border-default)')"
          @mouseleave="theme.id !== themeConfig.theme && (($event.currentTarget as HTMLElement).style.borderColor = 'var(--border-subtle)')"
          @click="setTheme(theme.id)"
        >
          <span
            class="size-5 rounded-full shrink-0"
            :style="{ background: theme.swatch, border: '1px solid var(--border-emphasis)' }"
          />
          <span
            class="flex-1 text-[13px] truncate"
            style="color: var(--text-primary); font-family: var(--font-sans);"
          >
            {{ theme.name }}
          </span>
          <UIcon
            v-if="theme.featured"
            name="i-lucide-star"
            class="size-3.5 shrink-0"
            style="color: var(--accent);"
          />
          <UIcon
            v-if="theme.id === themeConfig.theme"
            name="i-lucide-check"
            class="size-3.5 shrink-0"
            style="color: var(--accent);"
          />
        </button>
      </div>
    </div>
  </div>
</template>
