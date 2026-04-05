import type { Notification } from '~/types'

const notifications = ref<Notification[]>([])

export function useNotifications() {
  const unreadCount = computed(() => notifications.value.filter(n => !n.read).length)

  async function fetchAll() {
    notifications.value = await $fetch<Notification[]>('/api/notifications')
  }

  async function add(data: Pick<Notification, 'title' | 'type'> & { description?: string }) {
    const notification = await $fetch<Notification>('/api/notifications', {
      method: 'POST',
      body: data,
    })
    notifications.value.unshift(notification)
    return notification
  }

  async function markRead(id: string) {
    await $fetch(`/api/notifications/${id}`, { method: 'PUT' })
    const n = notifications.value.find(n => n.id === id)
    if (n) n.read = true
  }

  async function markAllRead() {
    await $fetch('/api/notifications/read-all', { method: 'POST' })
    for (const n of notifications.value) {
      n.read = true
    }
  }

  return { notifications, unreadCount, fetchAll, add, markRead, markAllRead }
}
