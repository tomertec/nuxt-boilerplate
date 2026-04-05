export default defineEventHandler((event) => {
  const config = (useRuntimeConfig() as any).google
  const redirectUri = getRequestURL(event).origin + '/api/auth/google/callback'
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    prompt: 'select_account',
  })
  return sendRedirect(event, `https://accounts.google.com/o/oauth2/v2/auth?${params}`)
})
