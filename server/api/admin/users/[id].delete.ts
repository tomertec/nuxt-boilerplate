import { db, schema } from '~~/server/db'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await requireRole(event, 'admin')
  const id = getRouterParam(event, 'id')

  if (session.userId === id) {
    throw createError({ statusCode: 400, statusMessage: 'Cannot delete your own account' })
  }

  const [existing] = await db.select().from(schema.users).where(eq(schema.users.id, id!))
  if (!existing) {
    throw createError({ statusCode: 404, statusMessage: 'User not found' })
  }

  await db.delete(schema.users).where(eq(schema.users.id, id!))
  return { ok: true }
})
