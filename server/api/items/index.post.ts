import type { Item } from '~/types'

export default defineEventHandler(async (event) => {
  const body = await readBody<Partial<Item>>(event)
  const items = await readDb<Item[]>('items.json')

  const item: Item = {
    id: crypto.randomUUID(),
    title: body.title || 'Untitled',
    description: body.description || '',
    status: body.status || 'active',
    createdAt: new Date().toISOString(),
  }

  items.push(item)
  await writeDb('items.json', items)
  return item
})
