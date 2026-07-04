<script setup lang="ts">
const { locale, locales, setLocale } = useI18n()

const available = computed(() =>
  (locales.value as any[]).map(l => ({
    code: l.code,
    name: l.name,
  })),
)
</script>

<template>
  <UPopover>
    <button
      class="flex items-center justify-center size-7 rounded-lg transition-all duration-150 focus-ring press-scale"
      style="color: var(--text-tertiary);"
    >
      <UIcon
        name="i-lucide-languages"
        class="size-4"
      />
    </button>
    <template #content>
      <div class="p-1">
        <button
          v-for="l in available"
          :key="l.code"
          class="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] text-left transition-colors"
          :style="{
            color: locale === l.code ? 'var(--accent)' : 'var(--text-primary)',
            background: locale === l.code ? 'var(--accent-muted)' : undefined,
          }"
          @click="setLocale(l.code)"
        >
          {{ l.name }}
        </button>
      </div>
    </template>
  </UPopover>
</template>
