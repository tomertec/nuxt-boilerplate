interface User {
  id: string
  name: string
  email: string
  password: string
}

export default defineEventHandler(async (event) => {
  const { email, password } = await readBody<{ email: string; password: string }>(event)

  if (!email || !password) {
    throw createError({ statusCode: 400, statusMessage: 'Email and password are required' })
  }

  const users = await readDb<User[]>('users.json')
  const user = users.find(u => u.email === email && u.password === password)

  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid credentials' })
  }

  const session = await useSession(event, { password: useRuntimeConfig().session.password })
  await session.update({ userId: user.id, name: user.name, email: user.email })

  return { user: { id: user.id, name: user.name, email: user.email } }
})
