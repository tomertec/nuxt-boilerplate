import { db, schema } from '~~/server/db'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const { email } = await readBody<{ email: string }>(event)
  if (!email) throw createError({ statusCode: 400, statusMessage: 'Email is required' })

  const [user] = await db.select().from(schema.users).where(eq(schema.users.email, email))
  if (!user) {
    // Don't reveal if email exists
    return { ok: true }
  }

  const token = crypto.randomUUID()
  resetTokens.set(token, { email, expiresAt: Date.now() + 3600_000 }) // 1 hour

  const resetUrl = getRequestURL(event).origin + `/auth/reset-password?token=${token}`

  const sent = await sendEmail(
    email,
    'Reset your password',
    `<p>Click the link below to reset your password:</p><p><a href="${resetUrl}">${resetUrl}</a></p><p>This link expires in 1 hour.</p>`,
  )

  // In dev (no email provider configured) surface the link so the flow is usable
  if (!sent) console.info(`[auth] Password reset link for ${email}: ${resetUrl}`)

  return { ok: true }
})
