import type { UserRole } from '~/types'

export async function requireRole(event: any, role: UserRole) {
  const session = await useSession(event, { password: (useRuntimeConfig() as any).session.password })
  if (!session.data?.userId) {
    throw createError({ statusCode: 401, statusMessage: 'Not authenticated' })
  }
  const hierarchy: UserRole[] = ['viewer', 'editor', 'admin']
  if (hierarchy.indexOf(session.data.role as UserRole) < hierarchy.indexOf(role)) {
    throw createError({ statusCode: 403, statusMessage: 'Insufficient permissions' })
  }
  return session.data
}
