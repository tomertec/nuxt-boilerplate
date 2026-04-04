import type { Item } from '~/types'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const body = await readBody<Partial<Item>>(event)
  const items = await readDb<Item[]>('items.json')
  const index = items.findIndex(i => i.id === id)

  if (index === -1) {
    throw createError({ statusCode: 404, statusMessage: 'Item not found' })
  }

  items[index] = { ...items[index], ...body, id: items[index].id, createdAt: items[index].createdAt }
  await writeDb('items.json', items)
  return items[index]
})
