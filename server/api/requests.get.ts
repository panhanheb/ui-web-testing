/** The approved skills, packages and profiles. Who sent them stays private. People who joined are in /api/content. */
export default defineEventHandler(async (event): Promise<SharedItem[]> => {
  setResponseHeader(event, 'cache-control', 'no-store')
  if (import.meta.prerender) return []
  try {
    return (await listRequests(event, 'approved')).filter(item => item.kind !== 'join')
      .map(({ id, kind, name, summary, repository, folder, source }) => ({ id, kind, name, summary, repository, folder, source }))
  } catch (error) {
    // The rest of the page works without them.
    console.error('Approved requests:', (error as Error).message)
    return []
  }
})
