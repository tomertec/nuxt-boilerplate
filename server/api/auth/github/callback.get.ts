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
  const users = await readDb<any[]>('users.json')
  let user = users.find(u => u.email === primaryEmail)
  if (!user) {
    user = {
      id: crypto.randomUUID(),
      name: profile.name || profile.login,
      email: primaryEmail,
      password: 'oauth:github',
      role: users.length === 0 ? 'admin' : 'editor',
    }
    users.push(user)
    await writeDb('users.json', users)
  }

  const session = await useSession(event, { password: (useRuntimeConfig() as any).session.password })
  await session.update({ userId: user.id, name: user.name, email: user.email, role: user.role })

  return sendRedirect(event, '/')
})
