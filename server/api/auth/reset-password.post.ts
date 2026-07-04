import { db, schema } from '~~/server/db'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const { token, password } = await readBody<{ token: string, password: string }>(event)

  if (!token || !password) {
    throw createError({ statusCode: 400, statusMessage: 'Token and password are required' })
  }

  if (password.length < 6) {
    throw createError({ statusCode: 400, statusMessage: 'Password must be at least 6 characters' })
  }

  const entry = resetTokens.get(token)
  if (!entry || Date.now() > entry.expiresAt) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid or expired reset token' })
  }

  await db.update(schema.users).set({ password: await hashPassword(password) }).where(eq(schema.users.email, entry.email))
  resetTokens.delete(token)

  return { ok: true }
})
