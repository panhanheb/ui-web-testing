import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { initWasm, Resvg } from '@resvg/resvg-wasm'
import satori from 'satori'

// These pictures are drawn while the site is built, or by the dev server. Cloudflare Workers could not run this code.
type Style = Record<string, string | number>
export interface Box { type: string, props: Record<string, unknown> }

export const box = (style: Style, ...children: (Box | string | null | undefined | false)[]): Box =>
  ({ type: 'div', props: { style: { display: 'flex', boxSizing: 'border-box', ...style }, children: children.filter(Boolean) } })
export const picture = (src: string, size: number, style: Style = {}): Box => ({ type: 'img', props: { src, width: size, height: size, style } })
export const svg = (markup: string) => `data:image/svg+xml;base64,${Buffer.from(markup).toString('base64')}`

export const ink = '#f4f4f8'
export const quiet = '#a3a6b8'
export const verified = svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><path fill="#0866ff" stroke="#0866ff" stroke-width="2" d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path stroke="#fff" stroke-width="2.6" d="m9 12 2 2 4-4"/></svg>')

let tools: ReturnType<typeof prepare> | undefined
async function prepare() {
  const [wasm, fonts] = await Promise.all([
    readFile(createRequire(import.meta.url).resolve('@resvg/resvg-wasm/index_bg.wasm')),
    Promise.all(([500, 600] as const).flatMap(weight => ['latin', 'latin-ext'].map(async set => ({
      name: `DM Sans ${set}`, weight, data: await readFile(`server/pictures/fonts/dm-sans-${set}-${weight}-normal.woff`),
    })))),
  ])
  await initWasm(wasm)
  return fonts
}

/** DM Sans has no emoji, and some names use them. The drawings come from Twemoji. */
async function readEmoji(emoji: string) {
  const code = Array.from(emoji, part => part.codePointAt(0)!.toString(16)).filter(part => part !== 'fe0f').join('-')
  return svg(await $fetch<string>(`https://cdn.jsdelivr.net/gh/jdecked/twemoji@16.0.1/assets/svg/${code}.svg`, { responseType: 'text', timeout: 8000 }))
}

/** A GitHub profile picture, or null when GitHub does not answer. */
export async function readPhoto(user: string, size: number) {
  try {
    const { _data, headers } = await $fetch.raw(`https://github.com/${user}.png`, { query: { size }, responseType: 'arrayBuffer', timeout: 10_000 })
    return `data:${headers.get('content-type')};base64,${Buffer.from(_data as ArrayBuffer).toString('base64')}`
  } catch {
    return null
  }
}

/** Turns boxes into a 1200 × 630 PNG, the size chat apps expect. */
export async function draw(style: Style, ...children: Box[]) {
  tools ??= prepare()
  const page = box({ width: 1200, height: 630, color: quiet, background: '#0b0b10', fontFamily: 'DM Sans latin, DM Sans latin-ext', fontWeight: 500, ...style }, ...children)
  const drawing = await satori(page as unknown as Parameters<typeof satori>[0], {
    width: 1200, height: 630, fonts: await tools,
    loadAdditionalAsset: async (kind, text) => kind === 'emoji' ? readEmoji(text).catch(() => svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"/>')) : [],
  })
  // Satori turns text into shapes, so this step needs no fonts.
  const renderer = new Resvg(drawing)
  try {
    return Buffer.from(renderer.render().asPng())
  } finally {
    renderer.free()
  }
}
