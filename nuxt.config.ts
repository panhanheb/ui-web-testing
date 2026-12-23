import { fileURLToPath } from 'node:url'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-23',
  // Keep Nuxt's generated and direct unctx imports in the same server bundle.
  vite: {
    resolve: {
      alias: { unctx: fileURLToPath(import.meta.resolve('unctx')) },
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'UI Web Testing',
      link: [{ rel: 'icon', href: '/favicon.svg' }],
    },
  },
})
