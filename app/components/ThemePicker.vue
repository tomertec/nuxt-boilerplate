<script setup lang="ts">
defineProps<{
  primary: string
  neutral: string
}>()

const emit = defineEmits<{
  'update:primary': [color: string]
  'update:neutral': [color: string]
}>()

const primaryColors = [
  'red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal',
  'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose',
]

const neutralColors = ['slate', 'gray', 'zinc', 'neutral', 'stone']

// Tailwind color hex values for swatches (500 shade)
const colorHex: Record<string, string> = {
  red: '#ef4444', orange: '#f97316', amber: '#f59e0b', yellow: '#eab308',
  lime: '#84cc16', green: '#22c55e', emerald: '#10b981', teal: '#14b8a6',
  cyan: '#06b6d4', sky: '#0ea5e9', blue: '#3b82f6', indigo: '#6366f1',
  violet: '#8b5cf6', purple: '#a855f7', fuchsia: '#d946ef', pink: '#ec4899',
  rose: '#f43f5e', slate: '#64748b', gray: '#6b7280', zinc: '#71717a',
  neutral: '#737373', stone: '#78716c',
}
</script>

<template>
  <div class="space-y-6">
    <!-- Primary color -->
    <div>
      <label class="field-label mb-3 block">Primary Color</label>
      <div class="color-picker">
        <button
          v-for="color in primaryColors"
          :key="color"
          class="color-picker__swatch"
          :class="{ 'color-picker__swatch--active': primary === color }"
          :style="{ 'background': colorHex[color], '--swatch-glow': colorHex[color] + '40' }"
          :title="color"
          @click="emit('update:primary', color)"
        >
          <UIcon
            v-if="primary === color"
            name="i-lucide-check"
            class="size-3"
          />
        </button>
      </div>
    </div>

    <!-- Neutral color -->
    <div>
      <label class="field-label mb-3 block">Neutral Color</label>
      <div class="color-picker">
        <button
          v-for="color in neutralColors"
          :key="color"
          class="color-picker__swatch"
          :class="{ 'color-picker__swatch--active': neutral === color }"
          :style="{ 'background': colorHex[color], '--swatch-glow': colorHex[color] + '40' }"
          :title="color"
          @click="emit('update:neutral', color)"
        >
          <UIcon
            v-if="neutral === color"
            name="i-lucide-check"
            class="size-3"
          />
        </button>
      </div>
    </div>
  </div>
</template>
