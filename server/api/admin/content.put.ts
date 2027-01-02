export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readBody<{ base?: unknown, content?: unknown } | undefined>(event)
  const { content, errors } = checkContent(body?.content)
  if (Object.keys(errors).length) throw createError({ statusCode: 422, statusMessage: 'Some fields need a change', data: errors })
  if (!Number.isInteger(body?.base) || !await addVersion(event, body!.base as number, content)) {
    throw createError({ statusCode: 409, statusMessage: 'Someone saved a newer version' })
  }
  const versions = await listVersions(event)
  return { version: versions[0]!.id, content, versions }
})
