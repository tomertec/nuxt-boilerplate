import { db, schema } from '~~/server/db'
import { createItemSchema } from '~~/shared/schemas/item'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const parsed = createItemSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues.map(i => i.message).join(', '),
    })
  }

  const [item] = await db.insert(schema.items).values({
    id: crypto.randomUUID(),
    title: parsed.data.title,
    description: parsed.data.description,
    status: 'active',
    createdAt: new Date().toISOString(),
  }).returning()

  await logActivity({ action: 'item.created', subject: item!.title })
  return item
})
