<script setup lang="ts">
definePageMeta({ layout: false })

const { register } = useAuth()
const toast = useToast()
const name = ref('')
const email = ref('')
const password = ref('')
const loading = ref(false)

async function handleRegister() {
  loading.value = true
  try {
    await register(name.value, email.value, password.value)
  } catch (e: any) {
    toast.add({ title: e.data?.message || 'Registration failed', color: 'error' })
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
        <h1 class="text-page-title">Create account</h1>
        <p class="text-[13px] text-body mt-1">Sign up to get started</p>
      </div>

      <form class="space-y-4" @submit.prevent="handleRegister">
        <div class="field-group">
          <label class="field-label">Name</label>
          <input v-model="name" type="text" class="field-input" placeholder="Your name" required />
        </div>
        <div class="field-group">
          <label class="field-label">Email</label>
          <input v-model="email" type="email" class="field-input" placeholder="you@example.com" required />
        </div>
        <div class="field-group">
          <label class="field-label">Password</label>
          <input v-model="password" type="password" class="field-input" placeholder="••••••••" required />
        </div>
        <UButton type="submit" label="Create account" block :loading="loading" />
      </form>

      <p class="text-center text-[12px] text-label mt-6">
        Already have an account?
        <NuxtLink to="/auth/login" class="font-medium" style="color: var(--accent);">Sign in</NuxtLink>
      </p>
    </div>
  </div>
</template>
