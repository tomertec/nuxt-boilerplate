import { db, schema } from '~~/server/db'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const [item] = await db.select().from(schema.items).where(eq(schema.items.id, id!))

  if (!item) {
    throw createError({ statusCode: 404, statusMessage: 'Item not found' })
  }

  return item
})
