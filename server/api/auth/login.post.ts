import { loginSchema } from '~~/shared/schemas/auth'
import { db, schema } from '~~/server/db'
import { eq } from 'drizzle-orm'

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

  const [user] = await db.select().from(schema.users).where(eq(schema.users.email, email))

  if (!user || !(await verifyPassword(password, user.password))) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid credentials' })
  }

  const session = await useSession(event, { password: (useRuntimeConfig() as any).session.password })
  await session.update({ userId: user.id, name: user.name, email: user.email, role: user.role })
  await logActivity({ action: 'user.login', subject: user.name, userId: user.id, userName: user.name })

  return { user: { id: user.id, name: user.name, email: user.email } }
})
