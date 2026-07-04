<script setup lang="ts">
definePageMeta({ layout: false })

const route = useRoute()
const token = route.query.token as string
const password = ref('')
const loading = ref(false)
const success = ref(false)
const toast = useToast()

async function handleSubmit() {
  if (!password.value || password.value.length < 6) return
  loading.value = true
  try {
    await $fetch('/api/auth/reset-password', { method: 'POST', body: { token, password: password.value } })
    success.value = true
  }
  catch (e: any) {
    toast.add({ title: e.data?.message || 'Failed to reset password', color: 'error' })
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
            name="i-lucide-lock-keyhole"
            class="size-6"
            style="color: var(--accent);"
          />
        </div>
        <h1 class="text-page-title">
          {{ success ? 'Password reset' : 'Set new password' }}
        </h1>
        <p class="text-[13px] text-body mt-1">
          {{ success ? 'Your password has been updated.' : 'Enter your new password below.' }}
        </p>
      </div>

      <form
        v-if="!success"
        class="space-y-4"
        @submit.prevent="handleSubmit"
      >
        <div class="field-group">
          <label class="field-label">New password</label>
          <input
            v-model="password"
            type="password"
            class="field-input"
            placeholder="••••••••"
            required
            minlength="6"
          >
        </div>
        <UButton
          type="submit"
          label="Reset password"
          block
          :loading="loading"
        />
      </form>

      <div
        v-else
        class="text-center"
      >
        <UButton
          label="Sign in"
          @click="() => { navigateTo('/auth/login') }"
        />
      </div>
    </div>
  </div>
</template>
