export default defineEventHandler(async (event) => {
  const session = await useSession(event, { password: (useRuntimeConfig() as any).session.password })
  if (!session.data?.userId) {
    return { user: null }
  }
  return {
    user: {
      id: session.data.userId,
      name: session.data.name,
      email: session.data.email,
      role: session.data.role || 'editor',
    },
  }
})
