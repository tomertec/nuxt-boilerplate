export default defineNuxtRouteMiddleware((to) => {
  const { isAuthenticated } = useAuth()

  // Skip auth check for auth pages
  if (to.path.startsWith('/auth')) return

  if (!isAuthenticated.value) return navigateTo('/auth/login')
})
