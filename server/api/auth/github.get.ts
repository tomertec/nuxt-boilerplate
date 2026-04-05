export default defineEventHandler((event) => {
  const config = (useRuntimeConfig() as any).github
  const redirectUri = getRequestURL(event).origin + '/api/auth/github/callback'
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: redirectUri,
    scope: 'user:email',
  })
  return sendRedirect(event, `https://github.com/login/oauth/authorize?${params}`)
})
