import type { Item } from '~/types'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const items = await readDb<Item[]>('items.json')
  const filtered = items.filter(i => i.id !== id)

  if (filtered.length === items.length) {
    throw createError({ statusCode: 404, statusMessage: 'Item not found' })
  }

  await writeDb('items.json', filtered)
  await logActivity({ action: 'item.deleted', subject: 'Item removed' })
  return { ok: true }
})
