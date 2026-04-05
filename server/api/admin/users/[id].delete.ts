interface User { id: string; name: string; email: string; password: string; role: string }

export default defineEventHandler(async (event) => {
  const session = await requireRole(event, 'admin')
  const id = getRouterParam(event, 'id')

  if (session.userId === id) {
    throw createError({ statusCode: 400, statusMessage: 'Cannot delete your own account' })
  }

  const users = await readDb<User[]>('users.json')
  const filtered = users.filter(u => u.id !== id)

  if (filtered.length === users.length) {
    throw createError({ statusCode: 404, statusMessage: 'User not found' })
  }

  await writeDb('users.json', filtered)
  return { ok: true }
})
