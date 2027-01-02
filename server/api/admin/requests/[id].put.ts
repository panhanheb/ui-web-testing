/** Approves or rejects one request. Visitors see the change on their next visit. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody<{ status?: unknown } | undefined>(event)
  const status = requestStatuses.find(item => item === body?.status)
  if (!Number.isSafeInteger(id) || !status) throw createError({ statusCode: 400, statusMessage: 'Unknown status' })
  if (!await setStatus(event, id, status)) throw createError({ statusCode: 404, statusMessage: 'No such request' })
  return listRequests(event)
})
