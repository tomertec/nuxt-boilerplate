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

  const users = await readDb<any[]>('users.json')
  let user = users.find(u => u.email === profile.email)
  if (!user) {
    user = {
      id: crypto.randomUUID(),
      name: profile.name || profile.email.split('@')[0],
      email: profile.email,
      password: 'oauth:google',
      role: users.length === 0 ? 'admin' : 'editor',
    }
    users.push(user)
    await writeDb('users.json', users)
  }

  const session = await useSession(event, { password: (useRuntimeConfig() as any).session.password })
  await session.update({ userId: user.id, name: user.name, email: user.email, role: user.role })

  return sendRedirect(event, '/')
})
