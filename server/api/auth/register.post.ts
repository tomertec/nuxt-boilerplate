import { registerSchema } from '~~/shared/schemas/auth'
import { db, schema } from '~~/server/db'
import { eq } from 'drizzle-orm'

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

  const existing = await db.select().from(schema.users).where(eq(schema.users.email, email))
  if (existing.length) {
    throw createError({ statusCode: 409, statusMessage: 'Email already registered' })
  }

  const allUsers = await db.select({ id: schema.users.id }).from(schema.users)

  const [user] = await db.insert(schema.users).values({
    id: crypto.randomUUID(),
    name,
    email,
    password: await hashPassword(password),
    role: allUsers.length === 0 ? 'admin' : 'editor',
    createdAt: new Date().toISOString(),
  }).returning()

  const session = await useSession(event, { password: (useRuntimeConfig() as any).session.password })
  await session.update({ userId: user!.id, name: user!.name, email: user!.email, role: user!.role })
  await logActivity({ action: 'user.register', subject: user!.name, userId: user!.id, userName: user!.name })

  return { user: { id: user!.id, name: user!.name, email: user!.email } }
})
