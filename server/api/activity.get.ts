import { db, schema } from '~~/server/db'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const limit = Math.min(100, Number(query.limit) || 50)
  const events = await db.select().from(schema.activityEvents)
  return events.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit)
})
