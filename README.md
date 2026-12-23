# UI Web Testing

Nuxt 4 and Vue 3 starter with TypeScript. Tested with Node.js 24.11.1 and npm 11.

## Development

```sh
npm ci
npm run dev
```

Open the local URL printed by Nuxt, usually http://localhost:3000. Edit
[`app/pages/index.vue`](app/pages/index.vue) to change the home page.
Nuxt creates routes for additional pages in `app/pages/`.

## Checks and builds

| Command | Purpose |
| --- | --- |
| `npm run typecheck` | Check TypeScript and Vue templates |
| `npm run build` | Build the production server |
| `npm run preview` | Preview the production build locally |
| `npm run generate` | Generate static files in `.output/public/` |

The project retains `three`, `bot-avatars`, and `img-fx`. The last two expose
React components. The Vue starter page works without loading React.
