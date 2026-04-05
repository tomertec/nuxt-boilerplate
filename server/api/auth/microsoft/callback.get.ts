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

  const users = await readDb<any[]>('users.json')
  let user = users.find(u => u.email === email)
  if (!user) {
    user = {
      id: crypto.randomUUID(),
      name,
      email,
      password: 'oauth:microsoft',
      role: users.length === 0 ? 'admin' : 'editor',
    }
    users.push(user)
    await writeDb('users.json', users)
  }

  const session = await useSession(event, { password: (useRuntimeConfig() as any).session.password })
  await session.update({ userId: user.id, name: user.name, email: user.email, role: user.role })

  return sendRedirect(event, '/')
})
