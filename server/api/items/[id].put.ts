import { db, schema } from '~~/server/db'
import { eq } from 'drizzle-orm'
import { updateItemSchema } from '~~/shared/schemas/item'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)
  const parsed = updateItemSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues.map(i => i.message).join(', '),
    })
  }

  const [existing] = await db.select().from(schema.items).where(eq(schema.items.id, id!))
  if (!existing) throw createError({ statusCode: 404, statusMessage: 'Item not found' })

  const [updated] = await db.update(schema.items).set(parsed.data).where(eq(schema.items.id, id!)).returning()
  await logActivity({ action: 'item.updated', subject: updated!.title })
  return updated
})
