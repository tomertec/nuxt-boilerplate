interface User { id: string; name: string; email: string; password: string; role: string }

export default defineEventHandler(async (event) => {
  await requireRole(event, 'admin')
  const users = await readDb<User[]>('users.json')
  return users.map(({ password, ...u }) => u)
})
