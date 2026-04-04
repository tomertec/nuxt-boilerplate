import type { Item } from '~/types'

export default defineEventHandler(async (event) => {
  const body = await readBody<Item[]>(event)

  if (!Array.isArray(body)) {
    throw createError({ statusCode: 400, statusMessage: 'Expected an array of items' })
  }

  const existing = await readDb<Item[]>('items.json')
  const existingIds = new Set(existing.map(i => i.id))

  let added = 0
  for (const item of body) {
    if (!existingIds.has(item.id)) {
      existing.push({
        id: item.id || crypto.randomUUID(),
        title: item.title || 'Imported',
        description: item.description || '',
        status: item.status || 'active',
        createdAt: item.createdAt || new Date().toISOString(),
      })
      added++
    }
  }

  await writeDb('items.json', existing)
  return { added, total: existing.length }
})
