const store = new Map<string, { count: number; resetAt: number }>()

const WINDOW_MS = 60_000
const MAX_REQUESTS = 60
const AUTH_MAX = 10

export default defineEventHandler((event) => {
  const path = getRequestURL(event).pathname
  const ip = getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  const key = `${ip}:${path.startsWith('/api/auth') ? 'auth' : 'general'}`
  const limit = path.startsWith('/api/auth') ? AUTH_MAX : MAX_REQUESTS

  const now = Date.now()
  const entry = store.get(key)

  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + WINDOW_MS })
    return
  }

  entry.count++
  if (entry.count > limit) {
    setResponseHeader(event, 'Retry-After', String(Math.ceil((entry.resetAt - now) / 1000)))
    throw createError({ statusCode: 429, statusMessage: 'Too many requests' })
  }
})
