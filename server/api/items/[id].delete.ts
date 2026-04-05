import { db, schema } from '~~/server/db'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const [existing] = await db.select().from(schema.items).where(eq(schema.items.id, id!))

  if (!existing) {
    throw createError({ statusCode: 404, statusMessage: 'Item not found' })
  }

  await db.delete(schema.items).where(eq(schema.items.id, id!))
  await logActivity({ action: 'item.deleted', subject: 'Item removed' })
  return { ok: true }
})
