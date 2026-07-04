import { db, schema } from '~~/server/db'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const page = Math.max(1, Number(query.page) || 1)
  const perPage = Math.min(100, Math.max(1, Number(query.perPage) || 10))
  const sortBy = (query.sortBy as string) || 'createdAt'
  const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc'
  const search = ((query.search as string) || '').toLowerCase()

  let allItems = await db.select().from(schema.items)

  // Search filter
  if (search) {
    allItems = allItems.filter(i =>
      i.title.toLowerCase().includes(search) || i.description.toLowerCase().includes(search),
    )
  }

  // Sort
  allItems.sort((a, b) => {
    const aVal = a[sortBy as keyof typeof a] || ''
    const bVal = b[sortBy as keyof typeof b] || ''
    const cmp = String(aVal).localeCompare(String(bVal))
    return sortOrder === 'asc' ? cmp : -cmp
  })

  // Paginate
  const total = allItems.length
  const totalPages = Math.ceil(total / perPage)
  const start = (page - 1) * perPage
  const data = allItems.slice(start, start + perPage)

  return { data, total, page, perPage, totalPages }
})
