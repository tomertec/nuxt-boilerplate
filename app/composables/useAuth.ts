interface AuthUser {
  id: string
  name: string
  email: string
  role: 'admin' | 'editor' | 'viewer'
}

const user = ref<AuthUser | null>(null)
const isAuthenticated = computed(() => !!user.value)
const loading = ref(false)

export function useAuth() {
  async function fetchUser() {
    try {
      const res = await $fetch<{ user: AuthUser | null }>('/api/auth/me')
      user.value = res.user
    }
    catch {
      user.value = null
    }
  }

  async function login(email: string, password: string) {
    loading.value = true
    try {
      const res = await $fetch<{ user: AuthUser }>('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      })
      user.value = res.user
      navigateTo('/')
    }
    finally {
      loading.value = false
    }
  }

  async function register(name: string, email: string, password: string) {
    loading.value = true
    try {
      const res = await $fetch<{ user: AuthUser }>('/api/auth/register', {
        method: 'POST',
        body: { name, email, password },
      })
      user.value = res.user
      navigateTo('/')
    }
    finally {
      loading.value = false
    }
  }

  async function logout() {
    await $fetch('/api/auth/logout', { method: 'POST' })
    user.value = null
    navigateTo('/auth/login')
  }

  return { user, isAuthenticated, loading, login, register, logout, fetchUser }
}
