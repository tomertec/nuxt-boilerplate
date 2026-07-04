<script setup lang="ts">
const route = useRoute()

interface Crumb {
  label: string
  to?: string
  icon?: string
}

const crumbs = computed<Crumb[]>(() => {
  const segments = route.path.split('/').filter(Boolean)
  const result: Crumb[] = [{ label: 'Home', to: '/', icon: 'i-lucide-home' }]

  let path = ''
  for (const segment of segments) {
    path += `/${segment}`
    const isParam = segment.match(/^[0-9a-f-]{36}$/)
    const label = isParam
      ? 'Detail'
      : segment.charAt(0).toUpperCase() + segment.slice(1)
    result.push({ label, to: path })
  }

  const last = result[result.length - 1]
  if (result.length > 1 && last) {
    delete last.to
  }

  return result
})
</script>

<template>
  <nav
    v-if="crumbs.length > 1"
    class="flex items-center gap-1 text-[11px]"
    style="color: var(--text-disabled);"
  >
    <template
      v-for="(crumb, i) in crumbs"
      :key="i"
    >
      <NuxtLink
        v-if="crumb.to"
        :to="crumb.to"
        class="flex items-center gap-1 transition-colors"
        style="color: var(--text-disabled);"
        @mouseenter="($event.currentTarget as HTMLElement).style.color = 'var(--text-secondary)'"
        @mouseleave="($event.currentTarget as HTMLElement).style.color = 'var(--text-disabled)'"
      >
        <UIcon
          v-if="crumb.icon"
          :name="crumb.icon"
          class="size-3"
        />
        <span>{{ crumb.label }}</span>
      </NuxtLink>
      <span
        v-else
        style="color: var(--text-tertiary);"
      >{{ crumb.label }}</span>
      <UIcon
        v-if="i < crumbs.length - 1"
        name="i-lucide-chevron-right"
        class="size-3"
      />
    </template>
  </nav>
</template>
