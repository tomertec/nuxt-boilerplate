<script setup lang="ts">
const props = defineProps<{
  light: string
  dark: string
  alt?: string
  class?: string
}>()

const colorMode = useColorMode()
const src = computed(() => colorMode.value === 'dark' ? props.dark : props.light)
</script>

<template>
  <ClientOnly>
    <img
      :src="src"
      :alt="alt"
      :class="$props.class"
    >
    <template #fallback>
      <img
        :src="light"
        :alt="alt"
        :class="$props.class"
      >
    </template>
  </ClientOnly>
</template>
