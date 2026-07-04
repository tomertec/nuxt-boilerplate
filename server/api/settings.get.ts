import type { ThemeConfig } from '~/types'
import { db, schema } from '~~/server/db'
import { eq } from 'drizzle-orm'

const DEFAULT_SETTINGS: ThemeConfig = {
  theme: '',
  primaryColor: '',
  neutralColor: 'zinc',
  typography: { sansFont: '', serifFont: '', monoFont: '', tracking: 0 },
}

export default defineEventHandler(async () => {
  const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, 'theme'))
  return (row?.value as ThemeConfig | undefined) ?? DEFAULT_SETTINGS
})
