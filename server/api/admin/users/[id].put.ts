import { db, schema } from '~~/server/db'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireRole(event, 'admin')
  const id = getRouterParam(event, 'id')
  const body = await readBody<{ role?: string, name?: string }>(event)

  const [user] = await db.select().from(schema.users).where(eq(schema.users.id, id!))
  if (!user) throw createError({ statusCode: 404, statusMessage: 'User not found' })

  const updates: { role?: 'admin' | 'editor' | 'viewer', name?: string } = {}
  if (body.role) updates.role = body.role as 'admin' | 'editor' | 'viewer'
  if (body.name) updates.name = body.name

  const [updated] = await db.update(schema.users).set(updates).where(eq(schema.users.id, id!)).returning()
  const { password, ...safe } = updated!
  return safe
})
