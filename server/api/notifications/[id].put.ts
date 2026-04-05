import type { Notification } from '~/types'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const notifications = await readDb<Notification[]>('notifications.json')
  const notification = notifications.find(n => n.id === id)

  if (!notification) {
    throw createError({ statusCode: 404, statusMessage: 'Notification not found' })
  }

  notification.read = true
  await writeDb('notifications.json', notifications)
  return notification
})
