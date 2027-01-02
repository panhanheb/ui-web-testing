/** The newest version for the editor. Unlike the public address, a broken database is an error here, not an empty answer. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const [latest, versions] = await Promise.all([readVersion(event), listVersions(event)])
  return { version: latest?.id ?? 0, content: latest ? checkContent(latest.content).content : null, versions }
})
