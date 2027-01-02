export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = Number(getRouterParam(event, 'id'))
  const version = Number.isInteger(id) ? await readVersion(event, id) : undefined
  if (!version) throw createError({ statusCode: 404, statusMessage: 'Unknown version' })
  return { content: checkContent(version.content).content }
})
