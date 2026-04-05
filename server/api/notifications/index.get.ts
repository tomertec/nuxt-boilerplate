import { db, schema } from '~~/server/db'

export default defineEventHandler(async () => {
  const all = await db.select().from(schema.notifications)
  return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
})
