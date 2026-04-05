import type { Notification } from '~/types'

export default defineEventHandler(async () => {
  const notifications = await readDb<Notification[]>('notifications.json')
  for (const n of notifications) {
    n.read = true
  }
  await writeDb('notifications.json', notifications)
  return { updated: notifications.length }
})
