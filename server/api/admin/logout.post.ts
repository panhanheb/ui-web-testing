export default defineEventHandler((event) => {
  logOut(event)
  return { ok: true }
})
