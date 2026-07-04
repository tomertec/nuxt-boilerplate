<script setup lang="ts">
import { loginSchema } from '~~/shared/schemas/auth'

definePageMeta({ layout: false })

const { login } = useAuth()
const toast = useToast()
const email = ref('')
const password = ref('')
const loading = ref(false)
const errors = ref<Record<string, string>>({})

async function handleLogin() {
  const result = loginSchema.safeParse({ email: email.value, password: password.value })
  if (!result.success) {
    errors.value = {}
    for (const issue of result.error.issues) {
      const key = issue.path[0] as string
      if (!errors.value[key]) errors.value[key] = issue.message
    }
    return
  }
  errors.value = {}
  loading.value = true
  try {
    await login(email.value, password.value)
  }
  catch (e: any) {
    toast.add({ title: e.data?.message || 'Login failed', color: 'error' })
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
            name="i-lucide-layers"
            class="size-6"
            style="color: var(--accent);"
          />
        </div>
        <h1 class="text-page-title">
          Sign in
        </h1>
        <p class="text-[13px] text-body mt-1">
          Enter your credentials to continue
        </p>
      </div>

      <form
        class="space-y-4"
        @submit.prevent="handleLogin"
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
          <span
            v-if="errors.email"
            class="text-[11px]"
            style="color: var(--error);"
          >{{ errors.email }}</span>
        </div>
        <div class="field-group">
          <label class="field-label">Password</label>
          <input
            v-model="password"
            type="password"
            class="field-input"
            placeholder="••••••••"
            required
          >
          <span
            v-if="errors.password"
            class="text-[11px]"
            style="color: var(--error);"
          >{{ errors.password }}</span>
        </div>
        <div class="text-right">
          <NuxtLink
            to="/auth/forgot-password"
            class="text-[11px] font-medium"
            style="color: var(--accent);"
          >Forgot password?</NuxtLink>
        </div>
        <UButton
          type="submit"
          label="Sign in"
          block
          :loading="loading"
        />
      </form>

      <div class="relative my-4">
        <div class="absolute inset-0 flex items-center">
          <div
            class="w-full"
            style="border-top: 1px solid var(--border-subtle);"
          />
        </div>
        <div class="relative flex justify-center">
          <span
            class="px-2 text-[11px]"
            style="background: var(--surface-base); color: var(--text-disabled);"
          >or</span>
        </div>
      </div>
      <div class="space-y-2">
        <UButton
          label="Continue with GitHub"
          icon="i-lucide-github"
          variant="soft"
          block
          @click="() => { navigateTo('/api/auth/github', { external: true }) }"
        />
        <UButton
          label="Continue with Google"
          icon="i-lucide-chrome"
          variant="soft"
          block
          @click="() => { navigateTo('/api/auth/google', { external: true }) }"
        />
        <UButton
          label="Continue with Microsoft"
          icon="i-lucide-building-2"
          variant="soft"
          block
          @click="() => { navigateTo('/api/auth/microsoft', { external: true }) }"
        />
      </div>

      <p class="text-center text-[12px] text-label mt-6">
        Don't have an account?
        <NuxtLink
          to="/auth/register"
          class="font-medium"
          style="color: var(--accent);"
        >Sign up</NuxtLink>
      </p>
    </div>
  </div>
</template>
