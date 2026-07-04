import { existsSync } from 'fs'
import { join } from 'path'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import { db } from '../db'

/**
 * Apply pending database migrations on server startup, so a fresh clone or
 * CI run has all tables without a manual `bun run db:push`. Migrations are
 * generated with `bun run db:generate`.
 */
export default defineNitroPlugin(() => {
  const folder = join(process.cwd(), 'server', 'db', 'migrations')
  if (!existsSync(folder)) {
    console.warn('[db] migrations folder not found — skipping auto-migrate. Run `bun run db:push` if tables are missing.')
    return
  }
  try {
    migrate(db, { migrationsFolder: folder })
  }
  catch (e) {
    console.error('[db] auto-migrate failed:', e)
  }
})
