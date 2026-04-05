interface User {
  id: string
  name: string
  email: string
  password: string
}

export default defineEventHandler(async (event) => {
  const { name, email, password } = await readBody<{ name: string; email: string; password: string }>(event)

  if (!name || !email || !password) {
    throw createError({ statusCode: 400, statusMessage: 'All fields are required' })
  }

  const users = await readDb<User[]>('users.json')

  if (users.find(u => u.email === email)) {
    throw createError({ statusCode: 409, statusMessage: 'Email already registered' })
  }

  const user: User = {
    id: crypto.randomUUID(),
    name,
    email,
    password,
  }

  users.push(user)
  await writeDb('users.json', users)

  const session = await useSession(event, { password: useRuntimeConfig().session.password })
  await session.update({ userId: user.id, name: user.name, email: user.email })

  return { user: { id: user.id, name: user.name, email: user.email } }
})
