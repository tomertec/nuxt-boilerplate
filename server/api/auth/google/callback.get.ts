import { db, schema } from '~~/server/db'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const { code } = getQuery(event)
  if (!code) throw createError({ statusCode: 400, statusMessage: 'Missing code' })

  const config = (useRuntimeConfig() as any).google
  const redirectUri = getRequestURL(event).origin + '/api/auth/google/callback'

  const tokenRes = await $fetch<any>('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: {
      code,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    },
  })

  const profile = await $fetch<any>('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: { Authorization: `Bearer ${tokenRes.access_token}` },
  })

  // Find or create user
  const [existingUser] = await db.select().from(schema.users).where(eq(schema.users.email, profile.email))
  let user = existingUser

  if (!user) {
    const allUsers = await db.select({ id: schema.users.id }).from(schema.users)
    const [created] = await db.insert(schema.users).values({
      id: crypto.randomUUID(),
      name: profile.name || profile.email.split('@')[0],
      email: profile.email,
      password: 'oauth:google',
      role: allUsers.length === 0 ? 'admin' : 'editor',
      createdAt: new Date().toISOString(),
    }).returning()
    user = created!
  }

  const session = await useSession(event, { password: (useRuntimeConfig() as any).session.password })
  await session.update({ userId: user.id, name: user.name, email: user.email, role: user.role })

  return sendRedirect(event, '/')
})
