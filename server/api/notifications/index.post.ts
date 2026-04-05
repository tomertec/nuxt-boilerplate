import { db, schema } from '~~/server/db'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ title?: string; description?: string; type?: string }>(event)

  const [notification] = await db.insert(schema.notifications).values({
    id: crypto.randomUUID(),
    title: body.title || 'Notification',
    description: body.description,
    type: (body.type as 'info' | 'success' | 'warning' | 'error') || 'info',
    read: false,
    createdAt: new Date().toISOString(),
  }).returning()

  return notification
})
