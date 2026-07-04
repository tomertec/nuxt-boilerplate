<script setup lang="ts">
definePageMeta({ layout: false })

const email = ref('')
const loading = ref(false)
const sent = ref(false)
const toast = useToast()

async function handleSubmit() {
  if (!email.value) return
  loading.value = true
  try {
    await $fetch('/api/auth/forgot-password', { method: 'POST', body: { email: email.value } })
    sent.value = true
  }
  catch (e: any) {
    toast.add({ title: e.data?.message || 'Failed to send reset email', color: 'error' })
  }
  finally {
    loading.value = false
  }
}
</script>

<template>
  <div
    class="min-h-screen flex items-center justify-center"
    style="background: var(--surface-base);"
  >
    <div class="w-full max-w-sm px-6">
      <div class="text-center mb-8">
        <div
          class="size-12 rounded-xl flex items-center justify-center mx-auto mb-4"
          style="background: var(--accent-muted); border: 1px solid var(--accent-glow);"
        >
          <UIcon
            name="i-lucide-key-round"
            class="size-6"
            style="color: var(--accent);"
          />
        </div>
        <h1 class="text-page-title">
          {{ sent ? 'Check your email' : 'Forgot password' }}
        </h1>
        <p class="text-[13px] text-body mt-1">
          {{ sent ? 'If an account exists, we sent a reset link.' : 'Enter your email to receive a reset link.' }}
        </p>
      </div>

      <form
        v-if="!sent"
        class="space-y-4"
        @submit.prevent="handleSubmit"
      >
        <div class="field-group">
          <label class="field-label">Email</label>
          <input
            v-model="email"
            type="email"
            class="field-input"
            placeholder="you@example.com"
            required
          >
        </div>
        <UButton
          type="submit"
          label="Send reset link"
          block
          :loading="loading"
        />
      </form>

      <div
        v-else
        class="text-center"
      >
        <UButton
          label="Back to sign in"
          variant="ghost"
          @click="() => { navigateTo('/auth/login') }"
        />
      </div>

      <p
        v-if="!sent"
        class="text-center text-[12px] text-label mt-6"
      >
        <NuxtLink
          to="/auth/login"
          class="font-medium"
          style="color: var(--accent);"
        >Back to sign in</NuxtLink>
      </p>
    </div>
  </div>
</template>
