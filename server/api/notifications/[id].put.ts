import { db, schema } from '~~/server/db'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const [notification] = await db.select().from(schema.notifications).where(eq(schema.notifications.id, id!))

  if (!notification) {
    throw createError({ statusCode: 404, statusMessage: 'Notification not found' })
  }

  const [updated] = await db.update(schema.notifications).set({ read: true }).where(eq(schema.notifications.id, id!)).returning()
  return updated
})
