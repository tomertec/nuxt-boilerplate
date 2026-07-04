<script setup lang="ts">
defineProps<{ collapsed?: boolean }>()

const { themeConfig, setTheme } = useTheme()

const current = computed(() => THEMES_BY_ID[themeConfig.value.theme])
const groups = [
  { label: 'Dark', themes: DARK_THEMES },
  { label: 'Light', themes: LIGHT_THEMES },
]
</script>

<template>
  <UPopover :content="{ side: 'top', align: 'start', sideOffset: 8 }">
    <button
      class="w-full flex items-center rounded-lg transition-all duration-150 focus-ring press-scale"
      :class="collapsed ? 'justify-center px-0 py-2' : 'gap-2 px-3 py-2'"
      style="color: var(--text-tertiary);"
      :title="collapsed ? 'Theme' : undefined"
      @mouseenter="($event.currentTarget as HTMLElement).style.background = 'var(--surface-hover)'"
      @mouseleave="($event.currentTarget as HTMLElement).style.background = 'transparent'"
    >
      <span
        v-if="current"
        class="size-4 rounded-full shrink-0"
        :style="{ background: current.swatch, border: '1px solid var(--border-emphasis)' }"
      />
      <UIcon
        v-else
        name="i-lucide-palette"
        class="size-4 shrink-0"
      />
      <span
        v-if="!collapsed"
        class="text-[12px] flex-1 text-left"
        style="font-family: var(--font-sans);"
      >
        {{ current?.name ?? 'Theme' }}
      </span>
      <UIcon
        v-if="!collapsed"
        name="i-lucide-chevrons-up-down"
        class="size-3.5 shrink-0"
        style="color: var(--text-disabled);"
      />
    </button>

    <template #content>
      <div
        class="w-56 max-h-[70vh] overflow-y-auto p-1.5 rounded-xl"
        style="background: var(--surface-overlay); border: 1px solid var(--border-default); box-shadow: 0 12px 40px var(--card-shadow);"
      >
        <template
          v-for="group in groups"
          :key="group.label"
        >
          <div class="text-section-label px-2.5 pt-2 pb-1.5">
            {{ group.label }}
          </div>
          <button
            v-for="theme in group.themes"
            :key="theme.id"
            class="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-left transition-colors duration-150 hover-bg"
            @click="setTheme(theme.id)"
          >
            <span
              class="size-4 rounded-full shrink-0"
              :style="{ background: theme.swatch, border: '1px solid var(--border-emphasis)' }"
            />
            <span
              class="flex-1 text-[13px] truncate"
              :style="{ color: theme.id === themeConfig.theme ? 'var(--text-primary)' : 'var(--text-secondary)', fontFamily: 'var(--font-sans)' }"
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
        </template>
      </div>
    </template>
  </UPopover>
</template>
