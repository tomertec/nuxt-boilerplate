export default defineEventHandler(async (event) => {
  const session = await useSession(event, { password: useRuntimeConfig().session.password })
  await session.clear()
  return { ok: true }
})
