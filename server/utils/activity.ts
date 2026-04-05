import type { ActivityEvent } from '~/types'
import { db, schema } from '~~/server/db'

export async function logActivity(event: Omit<ActivityEvent, 'id' | 'createdAt'>) {
  await db.insert(schema.activityEvents).values({
    ...event,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  })
}
