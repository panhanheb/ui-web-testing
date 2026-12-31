import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { githubUsers } from './shared/utils/githubUsers'
import { readTeam } from './shared/utils/team'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-23',
  devtools: { enabled: false },
  // Optional: NUXT_GITHUB_TOKEN raises GitHub's limit on profile lookups. It stays on the server.
  runtimeConfig: { githubToken: '' },
  // Cloudflare Workers can't draw the link pictures, so every build saves them as files.
  nitro: {
    prerender: {
      routes: [
        '/skills', // no page links to it
        ...githubUsers.map(user => `/share/${user}.png`),
        ...readTeam(readFileSync(new URL('./Nheb-Panha.md', import.meta.url), 'utf8')).map(({ id }) => `/share/team/${id}.png`),
      ],
    },
  },
  css: ['@fontsource-variable/dm-sans', '~/assets/css/base.css'],
  // Keep Nuxt's generated and direct unctx imports in the same server bundle.
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: { unctx: fileURLToPath(import.meta.resolve('unctx')) },
    },
  },
  // Cloudflare also sends this header with 404s. Nuxt's default of one year would make
  // browsers remember a file that was only missing during a deploy.
  routeRules: {
    '/_app/**': { headers: { 'cache-control': 'public, max-age=0, must-revalidate' } },
  },
  app: {
    // Not the default /_nuxt/: some browsers still remember 404s from that address.
    buildAssetsDir: '/_app/',
    head: {
      htmlAttrs: { lang: 'en' },
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg?v=3' }],
    },
  },
})
