import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { mkdirSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
import * as schema from './schema'

const dbPath = join(fileURLToPath(import.meta.url), '..', '..', '..', 'data', 'sqlite.db')
// Ensure the data directory exists (it's gitignored, so absent on a fresh clone)
mkdirSync(dirname(dbPath), { recursive: true })
const sqlite = new Database(dbPath)
sqlite.pragma('journal_mode = WAL')

export const db = drizzle(sqlite, { schema })
export { schema }
