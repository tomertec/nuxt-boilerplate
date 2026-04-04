import type { Item } from '~/types'

export default defineEventHandler(async () => {
  return await readDb<Item[]>('items.json')
})
