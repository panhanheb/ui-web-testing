import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { githubUsers } from './shared/utils/githubUsers'
import { readTeam } from './shared/utils/team'

/** Limits what a page may load or send, and who may put it in a frame. Nuxt needs its inline scripts. */
const pagePolicy = "base-uri 'self'; object-src 'none'; form-action 'self'; frame-ancestors 'self'"
const adminPolicy = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://github.com https://avatars.githubusercontent.com; base-uri 'none'; object-src 'none'; form-action 'self'; frame-ancestors 'none'"

export default defineNuxtConfig({
  compatibilityDate: '2026-12-23',
  devtools: { enabled: false },
  // Optional: NUXT_GITHUB_TOKEN raises GitHub's limit on profile lookups. It stays on the server.
  // NUXT_ADMIN_EMAIL and NUXT_ADMIN_PASSWORD open /admin. Set them as secrets in Cloudflare, never here.
  runtimeConfig: { githubToken: '', adminEmail: '', adminPassword: '' },
  nitro: {
    // What the admin page saves. The tables are in server/database/schema.sql.
    cloudflare: {
      deployConfig: true,
      wrangler: { d1_databases: [{ binding: 'DB', database_name: 'nheb-panha-site', database_id: '80fe8bcc-3979-4943-9a84-8565adfd39f4' }] },
    },
    // Cloudflare Workers can't draw the link pictures, so every build saves them as files.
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
    '/**': { headers: {
      'strict-transport-security': 'max-age=31536000',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'strict-origin-when-cross-origin',
      'permissions-policy': 'camera=(), microphone=(), geolocation=()',
      'content-security-policy': pagePolicy,
    } },
    '/admin': { ssr: false, headers: { 'content-security-policy': adminPolicy, 'cache-control': 'no-store', 'x-frame-options': 'DENY', 'x-robots-tag': 'noindex' } },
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
