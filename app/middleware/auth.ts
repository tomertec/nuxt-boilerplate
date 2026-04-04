export default defineNuxtRouteMiddleware((to) => {
  const { isAuthenticated } = useAuth()

  // Skip auth check for auth pages
  if (to.path.startsWith('/auth')) return

  // Uncomment the line below to enable auth protection:
  // if (!isAuthenticated.value) return navigateTo('/auth/login')
})
