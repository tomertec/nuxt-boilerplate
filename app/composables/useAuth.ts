const user = ref<{ name: string; email: string } | null>(null)
const isAuthenticated = computed(() => !!user.value)

export function useAuth() {
  function login(email: string, _password: string) {
    user.value = { name: email.split('@')[0], email }
    navigateTo('/')
  }

  function register(name: string, email: string, _password: string) {
    user.value = { name, email }
    navigateTo('/')
  }

  function logout() {
    user.value = null
    navigateTo('/auth/login')
  }

  return { user, isAuthenticated, login, register, logout }
}
