import { db, schema } from '~~/server/db'

export default defineEventHandler(async (event) => {
  await requireRole(event, 'admin')
  const users = await db.select({
    id: schema.users.id,
    name: schema.users.name,
    email: schema.users.email,
    role: schema.users.role,
    createdAt: schema.users.createdAt,
  }).from(schema.users)
  return users
})
