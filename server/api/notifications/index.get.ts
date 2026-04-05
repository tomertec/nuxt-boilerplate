import type { Notification } from '~/types'

export default defineEventHandler(async () => {
  const notifications = await readDb<Notification[]>('notifications.json')
  return notifications.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
})
