<script setup lang="ts">
import type { FontOption } from '~/types'

const props = defineProps<{
  modelValue: string
  category: FontOption['category']
  label: string
}>()

const emit = defineEmits<{
  'update:modelValue': [font: string]
}>()

const { getFontsByCategory, getPopularFonts, loadFont } = useGoogleFonts()

const open = ref(false)
const search = ref('')
const listRef = ref<HTMLElement | null>(null)

const fonts = computed(() => getFontsByCategory(props.category))
const popularNames = computed(() => getPopularFonts(props.category))

const filteredFonts = computed(() => {
  if (!search.value) return fonts.value
  const q = search.value.toLowerCase()
  return fonts.value.filter(f => f.name.toLowerCase().includes(q))
})

const popularFonts = computed(() =>
  filteredFonts.value.filter(f => popularNames.value.includes(f.name)),
)

const otherFonts = computed(() =>
  filteredFonts.value.filter(f => !popularNames.value.includes(f.name)),
)

const categoryLabel = computed(() => {
  if (props.category === 'sans-serif') return 'Sans Serif Fonts'
  if (props.category === 'serif') return 'Serif Fonts'
  return 'Monospace Fonts'
})

const placeholder = computed(() => {
  if (props.category === 'sans-serif') return 'Sans-serif font...'
  if (props.category === 'serif') return 'Serif font...'
  return 'Monospace font...'
})

function select(font: FontOption) {
  loadFont(font.name)
  emit('update:modelValue', font.name)
  open.value = false
  search.value = ''
}

function clear() {
  emit('update:modelValue', '')
  open.value = false
  search.value = ''
}

// Preload selected font for preview
watch(() => props.modelValue, (v) => {
  if (v) loadFont(v)
}, { immediate: true })

// Preload popular fonts when dropdown opens
watch(open, (isOpen) => {
  if (isOpen) {
    popularNames.value.forEach(name => loadFont(name))
  }
})
</script>

<template>
  <div class="relative">
    <label class="field-label mb-1.5 block">{{ label }}</label>

    <!-- Trigger button -->
    <button
      class="w-full flex items-center gap-2 field-input text-left"
      :style="modelValue ? { fontFamily: `'${modelValue}', ${category}` } : {}"
      @click="open = !open"
    >
      <span
        class="flex-1 truncate"
        :style="{ color: modelValue ? 'var(--text-primary)' : 'var(--text-disabled)' }"
      >
        {{ modelValue || placeholder }}
      </span>
      <UIcon
        v-if="modelValue"
        name="i-lucide-x"
        class="size-3.5 shrink-0"
        style="color: var(--text-disabled);"
        @click.stop="clear"
      />
      <UIcon
        name="i-lucide-chevron-down"
        class="size-3.5 shrink-0"
        style="color: var(--text-disabled);"
      />
    </button>

    <!-- Dropdown -->
    <Transition name="page">
      <div
        v-if="open"
        class="absolute z-50 mt-1 w-full rounded-xl overflow-hidden"
        style="background: var(--surface-overlay); border: 1px solid var(--border-default); box-shadow: 0 8px 30px var(--card-shadow);"
      >
        <!-- Search -->
        <div
          class="p-2"
          style="border-bottom: 1px solid var(--border-subtle);"
        >
          <div class="relative">
            <UIcon
              name="i-lucide-search"
              class="absolute left-3 top-1/2 -translate-y-1/2 size-3.5"
              style="color: var(--text-disabled);"
            />
            <input
              v-model="search"
              class="w-full pl-9 pr-3 py-2 text-[12px] rounded-lg outline-none"
              style="background: var(--input-bg); border: 1px solid var(--border-subtle); color: var(--text-primary); font-family: var(--font-sans);"
              placeholder="Search Google fonts..."
              @keydown.esc="open = false"
            >
          </div>
        </div>

        <!-- Category badge -->
        <div class="px-3 pt-2 pb-1">
          <span
            class="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full"
            style="background: var(--badge-subtle-bg); color: var(--text-tertiary);"
          >
            {{ categoryLabel }}
            <UIcon
              name="i-lucide-chevron-down"
              class="size-2.5"
            />
          </span>
        </div>

        <!-- Font list -->
        <div
          ref="listRef"
          class="max-h-[240px] overflow-y-auto px-1 pb-1"
        >
          <!-- Popular section -->
          <template v-if="popularFonts.length">
            <div class="px-2 pt-2 pb-1">
              <span
                class="text-[10px] font-semibold uppercase tracking-wider"
                style="color: var(--text-disabled);"
              >
                Popular
              </span>
            </div>
            <button
              v-for="font in popularFonts"
              :key="font.name"
              class="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-colors duration-75"
              :style="{
                background: modelValue === font.name ? 'var(--accent-muted)' : 'transparent',
                color: modelValue === font.name ? 'var(--text-primary)' : 'var(--text-secondary)',
              }"
              @mouseenter="($event.currentTarget as HTMLElement).style.background = modelValue === font.name ? 'var(--accent-muted)' : 'var(--surface-hover)'"
              @mouseleave="($event.currentTarget as HTMLElement).style.background = modelValue === font.name ? 'var(--accent-muted)' : 'transparent'"
              @click="select(font)"
            >
              <div class="flex-1 min-w-0">
                <div
                  class="text-[13px] font-medium truncate"
                  :style="{ fontFamily: `'${font.name}', ${font.category}` }"
                >
                  {{ font.name }}
                </div>
                <div
                  class="text-[10px]"
                  style="color: var(--text-disabled);"
                >
                  {{ font.category }}{{ font.variable ? ' \u00B7 Variable' : '' }}
                </div>
              </div>
              <UIcon
                v-if="modelValue === font.name"
                name="i-lucide-check"
                class="size-3.5 shrink-0"
                style="color: var(--accent);"
              />
            </button>
          </template>

          <!-- Other fonts -->
          <template v-if="otherFonts.length">
            <div class="px-2 pt-2 pb-1">
              <span
                class="text-[10px] font-semibold uppercase tracking-wider"
                style="color: var(--text-disabled);"
              >
                All Fonts
              </span>
            </div>
            <button
              v-for="font in otherFonts"
              :key="font.name"
              class="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-colors duration-75"
              :style="{
                background: modelValue === font.name ? 'var(--accent-muted)' : 'transparent',
                color: modelValue === font.name ? 'var(--text-primary)' : 'var(--text-secondary)',
              }"
              @mouseenter="($event.currentTarget as HTMLElement).style.background = modelValue === font.name ? 'var(--accent-muted)' : 'var(--surface-hover)'"
              @mouseleave="($event.currentTarget as HTMLElement).style.background = modelValue === font.name ? 'var(--accent-muted)' : 'transparent'"
              @click="select(font)"
            >
              <div class="flex-1 min-w-0">
                <div
                  class="text-[13px] font-medium truncate"
                  :style="{ fontFamily: `'${font.name}', ${font.category}` }"
                >
                  {{ font.name }}
                </div>
                <div
                  class="text-[10px]"
                  style="color: var(--text-disabled);"
                >
                  {{ font.category }}{{ font.variable ? ' \u00B7 Variable' : '' }}
                </div>
              </div>
              <UIcon
                v-if="modelValue === font.name"
                name="i-lucide-check"
                class="size-3.5 shrink-0"
                style="color: var(--accent);"
              />
            </button>
          </template>

          <!-- No results -->
          <div
            v-if="!filteredFonts.length"
            class="px-3 py-4 text-center"
          >
            <span
              class="text-[12px]"
              style="color: var(--text-disabled);"
            >No fonts found</span>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Backdrop to close -->
    <div
      v-if="open"
      class="fixed inset-0 z-40"
      @click="open = false; search = ''"
    />
  </div>
</template>
