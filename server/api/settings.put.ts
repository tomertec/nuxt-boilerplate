import type { ThemeConfig } from '~/types'
import { db, schema } from '~~/server/db'

export default defineEventHandler(async (event) => {
  const body = await readBody<ThemeConfig>(event)
  await db
    .insert(schema.settings)
    .values({ key: 'theme', value: body })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value: body } })
  return body
})
