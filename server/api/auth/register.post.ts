import { registerSchema } from '~~/shared/schemas/auth'

interface User {
  id: string
  name: string
  email: string
  password: string
  role: string
}

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const parsed = registerSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues.map(i => i.message).join(', '),
    })
  }

  const { name, email, password } = parsed.data

  const users = await readDb<User[]>('users.json')

  if (users.find(u => u.email === email)) {
    throw createError({ statusCode: 409, statusMessage: 'Email already registered' })
  }

  const user: User = {
    id: crypto.randomUUID(),
    name,
    email,
    password,
    role: users.length === 0 ? 'admin' : 'editor',
  }

  users.push(user)
  await writeDb('users.json', users)

  const session = await useSession(event, { password: (useRuntimeConfig() as any).session.password })
  await session.update({ userId: user.id, name: user.name, email: user.email, role: user.role })
  await logActivity({ action: 'user.register', subject: user.name, userId: user.id, userName: user.name })

  return { user: { id: user.id, name: user.name, email: user.email } }
})
