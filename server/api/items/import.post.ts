import { db, schema } from '~~/server/db'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const body = await readBody<any[]>(event)

  if (!Array.isArray(body)) {
    throw createError({ statusCode: 400, statusMessage: 'Expected an array of items' })
  }

  const existing = await db.select({ id: schema.items.id }).from(schema.items)
  const existingIds = new Set(existing.map(i => i.id))

  let added = 0
  for (const item of body) {
    if (!existingIds.has(item.id)) {
      await db.insert(schema.items).values({
        id: item.id || crypto.randomUUID(),
        title: item.title || 'Imported',
        description: item.description || '',
        status: item.status || 'active',
        createdAt: item.createdAt || new Date().toISOString(),
      })
      added++
    }
  }

  const allItems = await db.select({ id: schema.items.id }).from(schema.items)
  return { added, total: allItems.length }
})
