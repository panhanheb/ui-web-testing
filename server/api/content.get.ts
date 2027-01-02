/** What the admin page saved, for the pages of the site, and who joined the team. The content is empty until the first save. */
export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'cache-control', 'no-store')
  const [content, joined] = await Promise.all([readSavedContent(event), listJoined(event)])
  return { content, joined }
})
