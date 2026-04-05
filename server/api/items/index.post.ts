import type { Item } from '~/types'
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

  const items = await readDb<Item[]>('items.json')

  const item: Item = {
    id: crypto.randomUUID(),
    title: parsed.data.title,
    description: parsed.data.description,
    status: 'active',
    createdAt: new Date().toISOString(),
  }

  items.push(item)
  await writeDb('items.json', items)
  await logActivity({ action: 'item.created', subject: item.title })
  return item
})
