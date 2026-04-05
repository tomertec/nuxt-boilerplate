export default defineEventHandler((event) => {
  const config = (useRuntimeConfig() as any).microsoft
  const tenant = config.tenantId || 'common'
  const redirectUri = getRequestURL(event).origin + '/api/auth/microsoft/callback'
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile User.Read',
    response_mode: 'query',
  })
  return sendRedirect(event, `https://login.microsoftonline.com/${tenant}/oauth2/v2.0/authorize?${params}`)
})
