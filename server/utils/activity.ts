import type { ActivityEvent } from '~/types'

export async function logActivity(event: Omit<ActivityEvent, 'id' | 'createdAt'>) {
  const events = await readDb<ActivityEvent[]>('activity.json')
  events.push({
    ...event,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  })
  if (events.length > 200) events.splice(0, events.length - 200)
  await writeDb('activity.json', events)
}
