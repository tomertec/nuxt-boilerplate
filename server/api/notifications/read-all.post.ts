import { db, schema } from '~~/server/db'

export default defineEventHandler(async () => {
  await db.update(schema.notifications).set({ read: true })
  return { updated: true }
})
