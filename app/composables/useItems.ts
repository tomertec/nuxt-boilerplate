import type { Item } from '~/types'

const items = ref<Item[]>([])

export function useItems() {
  async function fetchAll() {
    items.value = await $fetch<Item[]>('/api/items')
  }

  async function create(data: Partial<Item>) {
    const item = await $fetch<Item>('/api/items', { method: 'POST', body: data })
    items.value.push(item)
    return item
  }

  async function update(id: string, data: Partial<Item>) {
    const updated = await $fetch<Item>(`/api/items/${id}`, { method: 'PUT', body: data })
    const index = items.value.findIndex(i => i.id === id)
    if (index !== -1) items.value[index] = updated
    return updated
  }

  async function remove(id: string) {
    await $fetch(`/api/items/${id}`, { method: 'DELETE' })
    items.value = items.value.filter(i => i.id !== id)
  }

  function getById(id: string) {
    return computed(() => items.value.find(i => i.id === id))
  }

  return { items, fetchAll, create, update, remove, getById }
}
