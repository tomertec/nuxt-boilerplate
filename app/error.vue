<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{
  error: NuxtError
}>()

const is404 = computed(() => props.error.statusCode === 404)
</script>

<template>
  <div
    class="min-h-screen flex items-center justify-center"
    style="background: var(--surface-base);"
  >
    <div class="text-center max-w-md px-6">
      <div class="empty-illustration empty-float mb-6 inline-flex">
        <div
          class="size-20 rounded-2xl flex items-center justify-center"
          style="background: var(--accent-muted); border: 1px solid var(--accent-glow);"
        >
          <UIcon
            :name="is404 ? 'i-lucide-compass' : 'i-lucide-alert-triangle'"
            class="size-9"
            style="color: var(--accent);"
          />
        </div>
      </div>
      <div
        class="stat-number mb-2"
        style="color: var(--accent);"
      >
        {{ error.statusCode }}
      </div>
      <h1 class="text-page-title mb-3">
        {{ is404 ? 'Page not found' : 'Something went wrong' }}
      </h1>
      <p class="text-[13px] text-body leading-relaxed mb-6">
        {{ is404
          ? "The page you're looking for doesn't exist or has been moved."
          : error.message || 'An unexpected error occurred. Please try again.'
        }}
      </p>
      <div class="flex items-center justify-center gap-3">
        <UButton
          label="Go Home"
          icon="i-lucide-home"
          size="sm"
          @click="clearError({ redirect: '/' })"
        />
        <UButton
          v-if="!is404"
          label="Try Again"
          icon="i-lucide-refresh-cw"
          variant="ghost"
          size="sm"
          @click="clearError()"
        />
      </div>
    </div>
  </div>
</template>
