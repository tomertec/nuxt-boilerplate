<script setup lang="ts">
definePageMeta({ layout: false })

const { login } = useAuth()
const toast = useToast()
const email = ref('')
const password = ref('')
const loading = ref(false)

async function handleLogin() {
  loading.value = true
  try {
    await login(email.value, password.value)
  } catch (e: any) {
    toast.add({ title: e.data?.message || 'Login failed', color: 'error' })
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center" style="background: var(--surface-base);">
    <div class="w-full max-w-sm px-6">
      <div class="text-center mb-8">
        <div
          class="size-12 rounded-xl flex items-center justify-center mx-auto mb-4"
          style="background: var(--accent-muted); border: 1px solid var(--accent-glow);"
        >
          <UIcon name="i-lucide-layers" class="size-6" style="color: var(--accent);" />
        </div>
        <h1 class="text-page-title">Sign in</h1>
        <p class="text-[13px] text-body mt-1">Enter your credentials to continue</p>
      </div>

      <form class="space-y-4" @submit.prevent="handleLogin">
        <div class="field-group">
          <label class="field-label">Email</label>
          <input v-model="email" type="email" class="field-input" placeholder="you@example.com" required />
        </div>
        <div class="field-group">
          <label class="field-label">Password</label>
          <input v-model="password" type="password" class="field-input" placeholder="••••••••" required />
        </div>
        <UButton type="submit" label="Sign in" block :loading="loading" />
      </form>

      <p class="text-center text-[12px] text-label mt-6">
        Don't have an account?
        <NuxtLink to="/auth/register" class="font-medium" style="color: var(--accent);">Sign up</NuxtLink>
      </p>
    </div>
  </div>
</template>
