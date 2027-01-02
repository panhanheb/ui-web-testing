const isFilled = (value: unknown): value is string => typeof value === 'string' && value.length > 0 && value.length <= 200

export default defineEventHandler(async (event) => {
  const body = await readBody<{ email?: unknown, password?: unknown } | undefined>(event)
  const email = body?.email
  const password = body?.password
  if (!isFilled(email) || !isFilled(password)) throw createError({ statusCode: 401, statusMessage: 'Wrong email or password' })
  await logIn(event, email, password)
  return { ok: true }
})
