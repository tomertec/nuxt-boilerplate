import type { UserRole } from '~/types'

export function useRBAC() {
  const { user } = useAuth()

  function hasRole(role: UserRole): boolean {
    if (!user.value) return false
    const hierarchy: UserRole[] = ['viewer', 'editor', 'admin']
    return hierarchy.indexOf(user.value.role) >= hierarchy.indexOf(role)
  }

  function isAdmin(): boolean {
    return user.value?.role === 'admin'
  }

  function canEdit(): boolean {
    return hasRole('editor')
  }

  return { hasRole, isAdmin, canEdit }
}
