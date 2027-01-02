/** Sends visitors from http:// to https://, so a password never travels unprotected. Cloudflare sets this header itself. */
export default defineEventHandler((event) => {
  if (!getRequestHeader(event, 'cf-visitor')?.includes('"scheme":"http"')) return
  if (event.method !== 'GET' && event.method !== 'HEAD') throw createError({ statusCode: 403, statusMessage: 'Use https' })
  return sendRedirect(event, `https://${getRequestHost(event)}${event.path}`, 301)
})
