export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  return listRequests(event)
})
