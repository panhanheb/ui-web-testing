/** What the admin page saved, for the pages of the site. Empty until the first save. */
export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'cache-control', 'no-store')
  return { content: await readSavedContent(event) }
})
