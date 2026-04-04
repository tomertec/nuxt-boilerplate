import type { ThemeConfig } from '~/types'

export default defineEventHandler(async (event) => {
  const body = await readBody<ThemeConfig>(event)
  await writeDb('settings.json', body)
  return body
})
