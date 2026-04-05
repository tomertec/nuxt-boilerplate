<script setup lang="ts">
useSeoMeta({
  title: 'Dashboard — Nuxt Boilerplate',
  ogTitle: 'Dashboard — Nuxt Boilerplate',
  description: 'Dashboard with stats, quick actions, and overview.',
  ogDescription: 'Dashboard with stats, quick actions, and overview.',
})

const { items, fetchAll } = useItems()

const loading = ref(true)

// Animated counter
const animatedItemCount = ref(0)

function animateCounter(target: number) {
  if (target === 0) { animatedItemCount.value = 0; return }
  const duration = 600
  const startTime = performance.now()
  function tick(now: number) {
    const elapsed = now - startTime
    const progress = Math.min(elapsed / duration, 1)
    const eased = 1 - Math.pow(1 - progress, 3)
    animatedItemCount.value = Math.round(eased * target)
    if (progress < 1) requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

onMounted(async () => {
  loading.value = true
  await fetchAll()
  loading.value = false
  nextTick(() => animateCounter(items.value.length))
})

watch(() => items.value.length, (v) => animateCounter(v))

const statItems = computed(() => [
  { to: '/items', count: animatedItemCount.value, label: 'Items', icon: 'i-lucide-box' },
])

const quickActions = [
  { to: '/items', label: 'Manage Items', description: 'Create and organize items', icon: 'i-lucide-box' },
  { to: '/graph', label: 'View Graph', description: 'Interactive visualization', icon: 'i-lucide-workflow' },
  { to: '/settings', label: 'Settings', description: 'Theme & preferences', icon: 'i-lucide-settings' },
]
</script>

<template>
  <div>
    <PageHeader title="Dashboard" />

    <div class="px-6 py-5 stagger-section space-y-5">
      <!-- Skeleton stat cards -->
      <div v-if="loading" class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div v-for="n in 4" :key="n" class="rounded-xl p-5 bg-card animate-pulse">
          <div class="flex items-center gap-2 mb-3">
            <div class="size-4 rounded skeleton-shine" />
            <div class="h-3 w-16 rounded skeleton-shine" />
          </div>
          <div class="h-10 w-12 rounded skeleton-shine" />
        </div>
      </div>

      <!-- Stat cards -->
      <div v-else class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <NuxtLink
          v-for="item in statItems"
          :key="item.to"
          :to="item.to"
          class="relative rounded-xl p-5 focus-ring hover-stat overflow-hidden group bg-card"
        >
          <div
            class="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
            style="background: radial-gradient(ellipse at top left, var(--accent-muted) 0%, transparent 60%);"
          />
          <div class="relative">
            <div class="flex items-center gap-2 mb-3">
              <UIcon
                :name="item.icon"
                class="size-4 text-meta group-hover:text-[var(--accent)] transition-colors duration-200"
              />
              <span class="text-[12px] font-medium text-label">{{ item.label }}</span>
            </div>
            <span class="stat-number counter-animate">{{ item.count }}</span>
          </div>
        </NuxtLink>
      </div>

      <!-- Quick actions -->
      <div class="space-y-2">
        <h2 class="text-section-title px-1">Quick Actions</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
          <NuxtLink
            v-for="action in quickActions"
            :key="action.to"
            :to="action.to"
            class="block rounded-xl p-4 focus-ring hover-card bg-card group"
          >
            <div class="flex items-center gap-3">
              <div
                class="size-8 rounded-lg flex items-center justify-center shrink-0"
                style="background: var(--accent-muted); border: 1px solid var(--accent-glow);"
              >
                <UIcon :name="action.icon" class="size-4" style="color: var(--accent);" />
              </div>
              <div class="flex-1 min-w-0">
                <div class="text-[13px] font-medium" style="color: var(--text-primary);">{{ action.label }}</div>
                <div class="text-[11px] text-label">{{ action.description }}</div>
              </div>
              <UIcon
                name="i-lucide-arrow-right"
                class="size-4 text-meta opacity-0 group-hover:opacity-100 transition-all duration-200 group-hover:translate-x-0.5"
              />
            </div>
          </NuxtLink>
        </div>
      </div>

      <!-- Welcome card -->
      <div class="rounded-xl p-6 bg-card">
        <h2 class="text-section-title mb-2">Welcome to Nuxt Boilerplate</h2>
        <p class="text-[13px] text-body leading-relaxed">
          This starter template comes pre-wired with Nuxt 3, Nuxt UI v3, VueFlow, Tailwind CSS, and Bun.
          Explore the sidebar to see example pages for CRUD operations, graph visualization, and theme customization.
        </p>
      </div>
    </div>
  </div>
</template>
