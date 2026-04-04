import type { Item } from '~/types'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const items = await readDb<Item[]>('items.json')
  const item = items.find(i => i.id === id)

  if (!item) {
    throw createError({ statusCode: 404, statusMessage: 'Item not found' })
  }

  return item
})
