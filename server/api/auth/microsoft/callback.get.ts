import { db, schema } from '~~/server/db'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const { code } = getQuery(event)
  if (!code) throw createError({ statusCode: 400, statusMessage: 'Missing code' })

  const config = (useRuntimeConfig() as any).microsoft
  const tenant = config.tenantId || 'common'
  const redirectUri = getRequestURL(event).origin + '/api/auth/microsoft/callback'

  const tokenRes = await $fetch<any>(`https://login.microsoftonline.com/${tenant}/oauth2/v2.0/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code: code as string,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
      scope: 'openid email profile User.Read',
    }).toString(),
  })

  const profile = await $fetch<any>('https://graph.microsoft.com/v1.0/me', {
    headers: { Authorization: `Bearer ${tokenRes.access_token}` },
  })

  const email = profile.mail || profile.userPrincipalName
  const name = profile.displayName || email.split('@')[0]

  // Find or create user
  const [existingUser] = await db.select().from(schema.users).where(eq(schema.users.email, email))
  let user = existingUser

  if (!user) {
    const allUsers = await db.select({ id: schema.users.id }).from(schema.users)
    const [created] = await db.insert(schema.users).values({
      id: crypto.randomUUID(),
      name,
      email,
      password: 'oauth:microsoft',
      role: allUsers.length === 0 ? 'admin' : 'editor',
      createdAt: new Date().toISOString(),
    }).returning()
    user = created!
  }

  const session = await useSession(event, { password: (useRuntimeConfig() as any).session.password })
  await session.update({ userId: user.id, name: user.name, email: user.email, role: user.role })

  return sendRedirect(event, '/')
})
