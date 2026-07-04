import { db } from '~~/server/db'
import { sql } from 'drizzle-orm'

const startedAt = new Date().toISOString()

export default defineEventHandler(async () => {
  let dbOk = false
  try {
    db.run(sql`SELECT 1`)
    dbOk = true
  }
  catch { /* db not reachable */ }

  return {
    status: dbOk ? 'healthy' : 'degraded',
    uptime: Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000),
    startedAt,
    database: dbOk ? 'connected' : 'error',
    version: '1.0.0',
  }
})
