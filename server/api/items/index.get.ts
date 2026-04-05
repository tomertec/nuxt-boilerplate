import { db, schema } from '~~/server/db'

export default defineEventHandler(async () => {
  return await db.select().from(schema.items)
})
