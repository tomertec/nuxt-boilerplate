interface User { id: string; name: string; email: string; password: string; role: string }

export default defineEventHandler(async (event) => {
  await requireRole(event, 'admin')
  const id = getRouterParam(event, 'id')
  const body = await readBody<{ role?: string; name?: string }>(event)
  const users = await readDb<User[]>('users.json')
  const user = users.find(u => u.id === id)

  if (!user) throw createError({ statusCode: 404, statusMessage: 'User not found' })

  if (body.role) user.role = body.role
  if (body.name) user.name = body.name

  await writeDb('users.json', users)
  const { password, ...safe } = user
  return safe
})
