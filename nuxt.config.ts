import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-23',
  devtools: { enabled: false },
  css: ['@fontsource-variable/dm-sans', '~/assets/css/base.css'],
  // Keep Nuxt's generated and direct unctx imports in the same server bundle.
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: { unctx: fileURLToPath(import.meta.resolve('unctx')) },
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      link: [{ rel: 'icon', href: '/favicon.svg' }],
    },
  },
})
