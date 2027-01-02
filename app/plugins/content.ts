/** Reads the saved content once, before the router checks which pages exist. */
export default defineNuxtPlugin({
  // After Nuxt restores the state of the page (-30) and before its router (-20).
  order: -25,
  async setup(nuxtApp) {
    const saved = useSavedContent()
    const request = useRequestFetch()
    async function load() {
      try {
        saved.value = (await request<{ content: SiteContent | null }>('/api/content')).content
      } catch {
        // A static copy of the site has no server to ask. It keeps the content it was built with.
      }
    }
    if (import.meta.server || !nuxtApp.payload.serverRendered) await load()
    // A page from the build may be older than the last save.
    else if (nuxtApp.payload.prerenderedAt) nuxtApp.hook('app:suspense:resolve', load)
  },
})
