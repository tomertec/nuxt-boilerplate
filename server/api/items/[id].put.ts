import type { Item } from '~/types'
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

  const items = await readDb<Item[]>('items.json')
  const index = items.findIndex(i => i.id === id)

  if (index === -1) {
    throw createError({ statusCode: 404, statusMessage: 'Item not found' })
  }

  items[index] = { ...items[index]!, ...parsed.data, id: items[index]!.id, createdAt: items[index]!.createdAt }
  await writeDb('items.json', items)
  await logActivity({ action: 'item.updated', subject: items[index]!.title })
  return items[index]
})
