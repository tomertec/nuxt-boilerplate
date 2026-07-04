import { db, schema } from '~~/server/db'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const format = (query.format as string) || 'json'
  const items = await db.select().from(schema.items)

  if (format === 'csv') {
    const header = 'id,title,description,status,createdAt'
    const rows = items.map(i =>
      `"${i.id}","${i.title.replace(/"/g, '""')}","${(i.description || '').replace(/"/g, '""')}","${i.status}","${i.createdAt}"`,
    )
    setResponseHeader(event, 'Content-Type', 'text/csv')
    setResponseHeader(event, 'Content-Disposition', 'attachment; filename="items.csv"')
    return [header, ...rows].join('\n')
  }

  setResponseHeader(event, 'Content-Type', 'application/json')
  setResponseHeader(event, 'Content-Disposition', 'attachment; filename="items.json"')
  return items
})
