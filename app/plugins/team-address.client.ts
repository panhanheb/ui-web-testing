/**
 * An open team profile shows /team/<id> in the address bar, while the router keeps it as /#team/<id> on the home page.
 * Give the router its own address back before it handles Back and Forward, so the page isn't loaded again.
 */
export default defineNuxtPlugin({
  // Before Nuxt's router (-20): the browser calls these listeners in the order they were added.
  order: -40,
  setup() {
    window.addEventListener('popstate', () => {
      const current: unknown = window.history.state?.current
      if (typeof current === 'string' && current.includes('#team/')) window.history.replaceState(window.history.state, '', current)
    })
  },
})
