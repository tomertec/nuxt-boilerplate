import type { ThemeConfig } from '~/types'

export default defineEventHandler(async () => {
  return await readDb<ThemeConfig>('settings.json')
})
