export default defineNuxtRouteMiddleware((to) => {
  const { isAuthenticated, user } = useAuth()

  if (to.path.startsWith('/auth')) return

  if (!isAuthenticated.value) return navigateTo('/auth/login')

  // Check route-level role requirement
  const requiredRole = to.meta.requiredRole as string | undefined
  if (requiredRole && user.value) {
    const hierarchy = ['viewer', 'editor', 'admin']
    if (hierarchy.indexOf(user.value.role) < hierarchy.indexOf(requiredRole)) {
      return navigateTo('/')
    }
  }
})
