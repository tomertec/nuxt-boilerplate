<script setup lang="ts">
const route = useRoute()
const { t } = useI18n()
const { items, fetchAll: fetchItems } = useItems()
const { load: loadTheme, reapply: reapplyTheme } = useTheme()
const { fetchAll: fetchNotifications } = useNotifications()
const { user: authUser, logout: authLogout, fetchUser } = useAuth()
const { isAdmin } = useRBAC()

const sidebarCollapsed = useState('sidebar-collapsed', () => false)
const sidebarMobileOpen = ref(false)
const colorMode = useColorMode()
const showSearch = ref(false)
const showShortcuts = ref(false)

// Keyboard shortcuts
if (import.meta.client) {
  let gPressed = false
  let gTimeout: ReturnType<typeof setTimeout>
  const router = useRouter()

  const shortcutHandler = (e: KeyboardEvent) => {
    // Ignore if typing in an input
    const tag = (e.target as HTMLElement).tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

    if (e.key === '?') {
      e.preventDefault()
      showShortcuts.value = true
      return
    }

    if (e.key === 'g' || e.key === 'G') {
      if (!gPressed) {
        gPressed = true
        gTimeout = setTimeout(() => { gPressed = false }, 1000)
        return
      }
    }

    if (gPressed) {
      gPressed = false
      clearTimeout(gTimeout)
      const map: Record<string, string> = { h: '/', i: '/items', a: '/activity', s: '/settings' }
      const path = map[e.key.toLowerCase()]
      if (path) {
        e.preventDefault()
        router.push(path)
      }
    }
  }

  onMounted(() => document.addEventListener('keydown', shortcutHandler))
  onUnmounted(() => document.removeEventListener('keydown', shortcutHandler))
}

function toggleTheme() {
  colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
}

// Close mobile sidebar on route change
watch(() => route.path, () => { sidebarMobileOpen.value = false })

// Re-apply theme when dark/light mode changes (glow opacity + preset palette depend on it)
watch(() => colorMode.value, () => {
  // Let the class toggle happen first, then re-apply the in-memory config
  nextTick(() => reapplyTheme())
})

function isActive(to: string) {
  if (to === '/') return route.path === '/'
  return route.path.startsWith(to)
}

function badgeFor(to: string) {
  if (to === '/items') return items.value.length || null
  return null
}

onMounted(async () => {
  await Promise.all([fetchItems(), loadTheme(), fetchNotifications(), fetchUser()])
})

const navLinks = computed(() => {
  const links = [
    { label: t('nav.dashboard'), icon: 'i-lucide-layout-dashboard', to: '/' },
    { label: t('nav.items'), icon: 'i-lucide-box', to: '/items' },
    { label: t('nav.activity'), icon: 'i-lucide-activity', to: '/activity' },
    { label: t('nav.graph'), icon: 'i-lucide-workflow', to: '/graph' },
    { label: t('nav.demos'), icon: 'i-lucide-flask-conical', to: '/demo' },
    { label: t('nav.settings'), icon: 'i-lucide-settings', to: '/settings' },
  ]
  if (isAdmin()) {
    links.push({ label: t('nav.admin'), icon: 'i-lucide-shield', to: '/admin/users' })
  }
  return links
})
</script>

<template>
  <UApp>
    <div
      class="flex h-screen overflow-hidden"
      style="background: var(--surface-base);"
    >
      <!-- Sidebar -->
      <aside
        class="shrink-0 flex flex-col relative h-full overflow-hidden transition-all duration-300 max-md:fixed max-md:z-50 max-md:h-full max-md:transition-transform max-md:duration-300"
        :class="{ 'max-md:-translate-x-full': !sidebarMobileOpen, 'max-md:translate-x-0': sidebarMobileOpen }"
        :style="{
          width: sidebarCollapsed && !sidebarMobileOpen ? '56px' : '200px',
          background: 'var(--sidebar-bg)',
          borderRight: '1px solid var(--border-subtle)',
        }"
      >
        <!-- Brand -->
        <div
          class="h-[56px] flex items-center gap-2.5 relative"
          :class="sidebarCollapsed ? 'justify-center px-2' : 'px-4'"
        >
          <Transition name="sidebar-content">
            <div
              v-if="!sidebarCollapsed"
              class="flex items-center gap-2.5 flex-1 min-w-0"
            >
              <div
                class="size-7 rounded-lg flex items-center justify-center relative shrink-0"
                style="background: var(--accent-muted); border: 1px solid var(--accent-glow);"
              >
                <UIcon
                  name="i-lucide-layers"
                  class="size-3.5"
                  style="color: var(--accent);"
                />
              </div>
              <div class="flex-1 flex flex-col min-w-0">
                <span
                  class="text-[12px] font-semibold tracking-tight"
                  style="color: var(--text-primary); font-family: var(--font-display);"
                >
                  Nuxt Boilerplate
                </span>
              </div>
            </div>
          </Transition>
          <button
            class="hidden md:flex size-7 items-center justify-center rounded-lg transition-all duration-150 focus-ring press-scale shrink-0"
            style="color: var(--text-tertiary);"
            :title="sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
            @mouseenter="($event.currentTarget as HTMLElement).style.background = 'var(--surface-hover)'"
            @mouseleave="($event.currentTarget as HTMLElement).style.background = 'transparent'"
            @click="sidebarCollapsed = !sidebarCollapsed"
          >
            <UIcon
              :name="sidebarCollapsed ? 'i-lucide-panel-left-open' : 'i-lucide-panel-left-close'"
              class="size-4"
            />
          </button>
        </div>

        <!-- Nav -->
        <nav
          class="flex-1 pt-1 space-y-0.5 overflow-y-auto"
          :class="sidebarCollapsed ? 'px-1.5' : 'px-2.5'"
        >
          <NuxtLink
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            class="nav-item group flex items-center rounded-lg text-[13px] transition-all duration-150 relative focus-ring"
            :class="[
              sidebarCollapsed ? 'justify-center px-0 py-2' : 'gap-2.5 px-3 py-[7px]',
              { 'nav-item--active': isActive(link.to) },
            ]"
            :style="{
              color: isActive(link.to) ? 'var(--text-primary)' : 'var(--text-tertiary)',
              fontWeight: isActive(link.to) ? '500' : '400',
              background: isActive(link.to) ? 'var(--accent-muted)' : undefined,
            }"
            :title="sidebarCollapsed ? link.label : undefined"
          >
            <div
              class="absolute left-0 top-1/2 -translate-y-1/2 w-[2.5px] rounded-r-full transition-all duration-300"
              :class="isActive(link.to) ? 'h-4 opacity-100' : 'h-0 opacity-0'"
              :style="{
                background: 'var(--accent)',
                boxShadow: isActive(link.to) ? '0 0 10px var(--accent-glow)' : 'none',
                transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
              }"
            />
            <UIcon
              :name="link.icon"
              class="size-[15px] shrink-0 transition-colors duration-150"
              :style="{ color: isActive(link.to) ? 'var(--accent)' : undefined }"
            />
            <template v-if="!sidebarCollapsed">
              <span
                class="flex-1"
                style="font-family: var(--font-sans);"
              >{{ link.label }}</span>
              <span
                v-if="badgeFor(link.to)"
                class="font-mono text-[10px] tabular-nums transition-colors duration-150"
                :style="{ color: isActive(link.to) ? 'var(--accent)' : 'var(--text-disabled)' }"
              >
                {{ badgeFor(link.to) }}
              </span>
            </template>
          </NuxtLink>
        </nav>

        <!-- Search shortcut -->
        <div :class="sidebarCollapsed ? 'px-1.5 pb-1' : 'px-2.5 pb-1'">
          <button
            class="w-full flex items-center rounded-lg transition-all duration-150 focus-ring cursor-pointer press-scale"
            :class="sidebarCollapsed ? 'justify-center px-0 py-2' : 'gap-2 px-3 py-2'"
            style="color: var(--text-disabled); background: var(--input-bg); border: 1px solid var(--border-subtle);"
            :title="sidebarCollapsed ? 'Search (⌘K)' : undefined"
            @mouseenter="($event.currentTarget as HTMLElement).style.borderColor = 'var(--border-default)'"
            @mouseleave="($event.currentTarget as HTMLElement).style.borderColor = 'var(--border-subtle)'"
            @click="showSearch = true"
          >
            <UIcon
              name="i-lucide-search"
              class="size-3.5"
            />
            <template v-if="!sidebarCollapsed">
              <span
                class="text-[12px] flex-1 text-left"
                style="font-family: var(--font-sans);"
              >Search</span>
              <kbd
                class="text-[9px] font-mono px-1.5 py-0.5 rounded"
                style="background: var(--badge-subtle-bg); color: var(--text-disabled);"
              >⌘K</kbd>
            </template>
          </button>
        </div>

        <!-- User -->
        <div
          v-if="authUser"
          :class="sidebarCollapsed ? 'px-1.5 pb-1' : 'px-2.5 pb-1'"
        >
          <div
            class="flex items-center rounded-lg"
            :class="sidebarCollapsed ? 'justify-center px-0 py-2' : 'gap-2 px-3 py-2'"
          >
            <div
              class="size-6 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold text-white"
              style="background: var(--accent);"
            >
              {{ authUser.name.charAt(0).toUpperCase() }}
            </div>
            <template v-if="!sidebarCollapsed">
              <div class="flex-1 min-w-0">
                <div
                  class="text-[12px] font-medium truncate"
                  style="color: var(--text-primary);"
                >
                  {{ authUser.name }}
                </div>
                <div
                  class="text-[10px] truncate"
                  style="color: var(--text-disabled);"
                >
                  {{ authUser.email }}
                </div>
                <div
                  class="text-[9px] font-mono uppercase tracking-wider mt-0.5"
                  style="color: var(--accent);"
                >
                  {{ authUser.role }}
                </div>
              </div>
              <button
                class="size-6 flex items-center justify-center rounded-md transition-colors focus-ring press-scale"
                style="color: var(--text-tertiary);"
                title="Sign out"
                @click="authLogout"
              >
                <UIcon
                  name="i-lucide-log-out"
                  class="size-3.5"
                />
              </button>
            </template>
          </div>
        </div>

        <!-- Notifications -->
        <div :class="sidebarCollapsed ? 'px-1.5 pb-1' : 'px-2.5 pb-1'">
          <div :class="sidebarCollapsed ? 'flex justify-center' : 'flex justify-start px-3'">
            <NotificationBell />
          </div>
        </div>

        <!-- Language -->
        <div :class="sidebarCollapsed ? 'px-1.5 pb-1' : 'px-2.5 pb-1'">
          <div :class="sidebarCollapsed ? 'flex justify-center' : 'flex justify-start px-3'">
            <LanguageSwitcher />
          </div>
        </div>

        <!-- Theme preset menu -->
        <div :class="sidebarCollapsed ? 'px-1.5 pb-1' : 'px-2.5 pb-1'">
          <ClientOnly>
            <ThemeMenu :collapsed="sidebarCollapsed" />
          </ClientOnly>
        </div>

        <!-- Theme toggle -->
        <div :class="sidebarCollapsed ? 'px-1.5 pb-2.5' : 'px-2.5 pb-2.5'">
          <ClientOnly>
            <button
              class="w-full flex items-center rounded-lg transition-all duration-150 focus-ring press-scale"
              :class="sidebarCollapsed ? 'justify-center px-0 py-2' : 'gap-2 px-3 py-2'"
              style="color: var(--text-tertiary);"
              @click="toggleTheme"
            >
              <UIcon
                :name="colorMode.value === 'dark' ? 'i-lucide-sun' : 'i-lucide-moon'"
                class="size-4"
              />
              <span
                v-if="!sidebarCollapsed"
                class="text-[12px]"
                style="font-family: var(--font-sans);"
              >
                {{ colorMode.value === 'dark' ? 'Light mode' : 'Dark mode' }}
              </span>
            </button>
          </ClientOnly>
        </div>
      </aside>

      <!-- Mobile backdrop -->
      <Transition name="backdrop">
        <div
          v-if="sidebarMobileOpen"
          class="fixed inset-0 z-40 bg-black/50 md:hidden"
          @click="sidebarMobileOpen = false"
        />
      </Transition>

      <!-- Main content -->
      <main
        class="flex-1 min-w-0 h-full overflow-y-auto"
        style="background: var(--surface-base);"
      >
        <!-- Mobile header -->
        <div
          class="md:hidden flex items-center gap-3 h-12 px-4 shrink-0"
          style="border-bottom: 1px solid var(--border-subtle);"
        >
          <button
            class="size-8 flex items-center justify-center rounded-lg focus-ring press-scale"
            @click="sidebarMobileOpen = true"
          >
            <UIcon
              name="i-lucide-menu"
              class="size-5"
              style="color: var(--text-secondary);"
            />
          </button>
          <span
            class="text-[13px] font-semibold"
            style="color: var(--text-primary); font-family: var(--font-display);"
          >
            Nuxt Boilerplate
          </span>
        </div>
        <NuxtPage />
      </main>
    </div>
    <GlobalSearch v-model:open="showSearch" />
    <KeyboardShortcuts v-model:open="showShortcuts" />
  </UApp>
</template>

<style scoped>
.nav-item {
  transition: background 0.15s, color 0.15s;
}
.nav-item:hover {
  background: var(--surface-hover);
}

/* Sidebar content crossfade */
.sidebar-content-enter-active {
  transition: opacity 0.2s cubic-bezier(0.22, 1, 0.36, 1), transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
  transition-delay: 0.1s;
}
.sidebar-content-leave-active {
  transition: opacity 0.12s ease, transform 0.12s ease;
}
.sidebar-content-enter-from {
  opacity: 0;
  transform: translateX(-8px);
}
.sidebar-content-leave-to {
  opacity: 0;
  transform: translateX(-8px);
}

/* Mobile backdrop fade */
.backdrop-enter-active {
  transition: opacity 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}
.backdrop-leave-active {
  transition: opacity 0.2s ease;
}
.backdrop-enter-from,
.backdrop-leave-to {
  opacity: 0;
}
</style>
