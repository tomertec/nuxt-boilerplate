import { loginSchema } from '~~/shared/schemas/auth'

interface User {
  id: string
  name: string
  email: string
  password: string
  role: string
}

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const parsed = loginSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues.map(i => i.message).join(', '),
    })
  }

  const { email, password } = parsed.data

  const users = await readDb<User[]>('users.json')
  const user = users.find(u => u.email === email && u.password === password)

  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid credentials' })
  }

  const session = await useSession(event, { password: (useRuntimeConfig() as any).session.password })
  await session.update({ userId: user.id, name: user.name, email: user.email, role: (user as any).role || 'editor' })
  await logActivity({ action: 'user.login', subject: user.name, userId: user.id, userName: user.name })

  return { user: { id: user.id, name: user.name, email: user.email } }
})
