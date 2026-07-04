<script setup lang="ts">
const envData = ref<Record<string, any> | null>(null)
const loading = ref(true)

onMounted(async () => {
  envData.value = await $fetch('/api/env')
  loading.value = false
})

const runtimeConfig = useRuntimeConfig()

const clientInfo = ref<Record<string, any>>({})

onMounted(() => {
  clientInfo.value = {
    'User Agent': navigator.userAgent,
    'Language': navigator.language,
    'Platform': navigator.platform,
    'Screen': `${screen.width}x${screen.height}`,
    'Color Depth': `${screen.colorDepth}-bit`,
    'Device Pixel Ratio': window.devicePixelRatio,
    'Online': navigator.onLine ? 'Yes' : 'No',
  }
})
</script>

<template>
  <div>
    <PageHeader title="Environment" />

    <div class="px-6 py-5 max-w-2xl space-y-6">
      <!-- Server info -->
      <div class="rounded-xl p-5 bg-card">
        <h2 class="text-section-title mb-4 flex items-center gap-2">
          <UIcon
            name="i-lucide-server"
            class="size-4"
            style="color: var(--accent);"
          />
          Server
        </h2>
        <div
          v-if="envData"
          class="space-y-2 text-[12px]"
        >
          <div
            v-for="(value, key) in envData"
            :key="key"
            class="flex justify-between"
          >
            <span class="text-label capitalize">{{ String(key).replace(/([A-Z])/g, ' $1') }}</span>
            <span class="font-mono text-body">
              {{ typeof value === 'object' ? JSON.stringify(value) : value }}
            </span>
          </div>
        </div>
        <div
          v-else
          class="space-y-2"
        >
          <div
            v-for="n in 5"
            :key="n"
            class="h-4 skeleton-shine rounded"
          />
        </div>
      </div>

      <!-- Client info -->
      <div class="rounded-xl p-5 bg-card">
        <h2 class="text-section-title mb-4 flex items-center gap-2">
          <UIcon
            name="i-lucide-monitor"
            class="size-4"
            style="color: var(--accent);"
          />
          Client
        </h2>
        <ClientOnly>
          <div class="space-y-2 text-[12px]">
            <div
              v-for="(value, key) in clientInfo"
              :key="key"
              class="flex justify-between"
            >
              <span class="text-label">{{ key }}</span>
              <span class="font-mono text-body text-right max-w-[60%] truncate">{{ value }}</span>
            </div>
          </div>
        </ClientOnly>
      </div>

      <!-- Runtime config -->
      <div class="rounded-xl p-5 bg-card">
        <h2 class="text-section-title mb-4 flex items-center gap-2">
          <UIcon
            name="i-lucide-settings-2"
            class="size-4"
            style="color: var(--accent);"
          />
          Runtime Config (public)
        </h2>
        <pre
          class="text-[12px] font-mono p-3 rounded-lg overflow-x-auto"
          style="background: var(--editor-bg); color: var(--editor-text);"
        >{{ JSON.stringify(runtimeConfig.public, null, 2) }}</pre>
      </div>
    </div>
  </div>
</template>
