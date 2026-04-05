import type { Item } from '~/types'
import type { Notification } from '~/types'

export default defineEventHandler(async () => {
  const items = await readDb<Item[]>('items.json')
  const notifications = await readDb<Notification[]>('notifications.json')

  const active = items.filter(i => i.status === 'active').length
  const archived = items.filter(i => i.status === 'archived').length

  // Items created per day (last 7 days)
  const now = new Date()
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now)
    d.setDate(d.getDate() - (6 - i))
    return d.toISOString().split('T')[0]
  })
  const itemsByDay = last7.map(day => items.filter(i => i.createdAt.startsWith(day)).length)

  const unreadNotifications = notifications.filter(n => !n.read).length

  return {
    items: { total: items.length, active, archived },
    notifications: { total: notifications.length, unread: unreadNotifications },
    itemsByDay: { labels: last7.map(d => d.slice(5)), data: itemsByDay },
  }
})
