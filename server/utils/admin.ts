import type { H3Event } from 'h3'

const cookie = 'admin'
const days = 7
const limit = 8
const quarter = 15 * 60_000
const encoder = new TextEncoder()

/** Capital letters and spaces around an email make no difference. */
const readLogin = (email: string, password: string) => JSON.stringify([email.trim().toLowerCase(), password])
/** Both are secrets on the server, NUXT_ADMIN_EMAIL and NUXT_ADMIN_PASSWORD. They are never part of the code. */
function readOwner(event: H3Event) {
  const { adminEmail, adminPassword } = useRuntimeConfig(event)
  const email = String(adminEmail)
  const password = String(adminPassword)
  if (!/^\s*[^\s@]+@[^\s@]+\s*$/.test(email)) {
    throw createError({ statusCode: 503, statusMessage: 'Set NUXT_ADMIN_EMAIL to the email you log in with' })
  }
  if (password.length < 12) {
    throw createError({ statusCode: 503, statusMessage: 'Set NUXT_ADMIN_PASSWORD to a password of at least 12 characters' })
  }
  return readLogin(email, password)
}
/** Signatures need the email and password, so changing either also ends every session. */
const readKey = (owner: string) =>
  crypto.subtle.importKey('raw', encoder.encode(`admin session ${owner}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify'])
const toHex = (bytes: ArrayBuffer) => Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('')
const fromHex = (text: string) => Uint8Array.from(text.match(/../g) ?? [], pair => Number.parseInt(pair, 16))

/** Other sites can't send changes with the visitor's cookie. */
export function checkOrigin(event: H3Event) {
  const origin = getRequestHeader(event, 'origin')
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== getRequestHost(event)) {
    throw createError({ statusCode: 403, statusMessage: 'Wrong origin' })
  }
}

/** Each kind of try has its own limit. Counts this try first, so many at once can't slip through. Blocked tries are not stored, so they can't fill the database. */
export async function countAttempt(event: H3Event, kind = '') {
  const database = findDatabase(event)
  if (!database) return
  const address = getRequestHeader(event, 'cf-connecting-ip') ?? 'unknown'
  // One home often has a whole IPv6 block.
  const ip = kind + (address.includes(':') ? address.split(':').slice(0, 4).join(':') : address)
  const now = Date.now()
  await database.prepare('DELETE FROM login_attempts WHERE at < ?1').bind(now - quarter).run()
  const { meta } = await database
    .prepare('INSERT INTO login_attempts (ip, at) SELECT ?1, ?2 WHERE (SELECT COUNT(*) FROM login_attempts WHERE ip = ?1) < ?3')
    .bind(ip, now, limit).run()
  if (!meta.changes) throw createError({ statusCode: 429, statusMessage: 'Too many tries' })
  return () => database.prepare('DELETE FROM login_attempts WHERE ip = ?1').bind(ip).run()
}

export async function logIn(event: H3Event, email: string, password: string) {
  checkOrigin(event)
  const owner = readOwner(event)
  const forget = await countAttempt(event)
  const key = await readKey(owner)
  // Comparing signatures takes the same time wherever the two differ.
  const expected = await crypto.subtle.sign('HMAC', key, encoder.encode(owner))
  if (!await crypto.subtle.verify('HMAC', key, expected, encoder.encode(readLogin(email, password)))) {
    throw createError({ statusCode: 401, statusMessage: 'Wrong email or password' })
  }
  await forget?.()
  const ends = String(Date.now() + days * 86_400_000)
  const signature = toHex(await crypto.subtle.sign('HMAC', key, encoder.encode(`until ${ends}`)))
  setCookie(event, cookie, `${ends}.${signature}`, { httpOnly: true, secure: !import.meta.dev, sameSite: 'strict', path: '/', maxAge: days * 86_400 })
}

export function logOut(event: H3Event) {
  checkOrigin(event)
  deleteCookie(event, cookie, { httpOnly: true, secure: !import.meta.dev, sameSite: 'strict', path: '/' })
}

/** Every address under /api/admin calls this first, except login and logout. */
export async function requireAdmin(event: H3Event) {
  setResponseHeader(event, 'cache-control', 'no-store')
  if (event.method !== 'GET') checkOrigin(event)
  const [, ends = '', signature = ''] = getCookie(event, cookie)?.match(/^(\d{13})\.([0-9a-f]{64})$/) ?? []
  const valid = Number(ends) > Date.now()
    && await crypto.subtle.verify('HMAC', await readKey(readOwner(event)), fromHex(signature), encoder.encode(`until ${ends}`))
  if (!valid) throw createError({ statusCode: 401, statusMessage: 'Log in first' })
}
