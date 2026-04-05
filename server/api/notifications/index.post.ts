import type { Notification } from '~/types'

export default defineEventHandler(async (event) => {
  const body = await readBody<Partial<Notification>>(event)
  const notifications = await readDb<Notification[]>('notifications.json')

  const notification: Notification = {
    id: crypto.randomUUID(),
    title: body.title || 'Notification',
    description: body.description,
    type: body.type || 'info',
    read: false,
    createdAt: new Date().toISOString(),
  }

  notifications.push(notification)
  await writeDb('notifications.json', notifications)
  return notification
})
