import { db, schema } from '~~/server/db'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const { code } = getQuery(event)
  if (!code) throw createError({ statusCode: 400, statusMessage: 'Missing code' })

  const config = (useRuntimeConfig() as any).github

  // Exchange code for token
  const tokenRes = await $fetch<any>('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json' },
    body: {
      client_id: config.clientId,
      client_secret: config.clientSecret,
      code,
    },
  })

  // Fetch user profile
  const profile = await $fetch<any>('https://api.github.com/user', {
    headers: { Authorization: `Bearer ${tokenRes.access_token}` },
  })

  // Fetch primary email
  const emails = await $fetch<any[]>('https://api.github.com/user/emails', {
    headers: { Authorization: `Bearer ${tokenRes.access_token}` },
  })
  const primaryEmail = emails.find(e => e.primary)?.email || profile.email || `${profile.login}@github.com`

  // Find or create user
  const [existingUser] = await db.select().from(schema.users).where(eq(schema.users.email, primaryEmail))
  let user = existingUser

  if (!user) {
    const allUsers = await db.select({ id: schema.users.id }).from(schema.users)
    const [created] = await db.insert(schema.users).values({
      id: crypto.randomUUID(),
      name: profile.name || profile.login,
      email: primaryEmail,
      password: 'oauth:github',
      role: allUsers.length === 0 ? 'admin' : 'editor',
      createdAt: new Date().toISOString(),
    }).returning()
    user = created!
  }

  const session = await useSession(event, { password: (useRuntimeConfig() as any).session.password })
  await session.update({ userId: user.id, name: user.name, email: user.email, role: user.role })

  return sendRedirect(event, '/')
})
