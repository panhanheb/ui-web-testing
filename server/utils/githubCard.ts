import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { initWasm, Resvg } from '@resvg/resvg-wasm'
import satori from 'satori'
import { githubCalendar, githubRank, githubStats, plural, showDate } from '#shared/utils/githubStats'

type Style = Record<string, string | number>
interface Box { type: string, props: Record<string, unknown> }
type Child = Box | string | null | undefined | false

const box = (style: Style, ...children: Child[]): Box => ({ type: 'div', props: { style: { display: 'flex', boxSizing: 'border-box', ...style }, children: children.filter(Boolean) } })
const picture = (src: string, size: number, style: Style = {}): Box => ({ type: 'img', props: { src, width: size, height: size, style } })
const svg = (markup: string) => `data:image/svg+xml;base64,${Buffer.from(markup).toString('base64')}`

// The same colors as GithubDashboard.vue.
const levels = ['#24252c', '#17406f', '#1f77a8', '#48b5e4', '#b4efff']
const ink = '#f4f4f8'
const quiet = '#a3a6b8'
const line = '#26262f'
const card = { background: '#141419', border: `1px solid ${line}`, borderRadius: 28 }
const glow = { ...card, backgroundImage: 'linear-gradient(215deg, #18343a, rgba(20,20,25,0) 45%), linear-gradient(145deg, #14233a, rgba(20,20,25,0) 45%)' }
const verified = svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><path fill="#0866ff" stroke="#0866ff" stroke-width="2" d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path stroke="#fff" stroke-width="2.6" d="m9 12 2 2 4-4"/></svg>')

const readFont = async (file: string) => {
  const data = await useStorage('assets:server:fonts').getItemRaw<Uint8Array>(file)
  if (!data) throw new Error(`Missing ${file}`)
  return Buffer.from(data)
}

let tools: ReturnType<typeof prepare> | undefined
async function prepare() {
  const [wasm, fonts] = await Promise.all([
    readFile(createRequire(import.meta.url).resolve('@resvg/resvg-wasm/index_bg.wasm')),
    Promise.all(([500, 600] as const).flatMap(weight => ['latin', 'latin-ext'].map(async set => ({
      name: `DM Sans ${set}`, weight, data: await readFont(`dm-sans-${set}-${weight}-normal.woff`),
    })))),
  ])
  await initWasm(wasm)
  return fonts
}

/** DM Sans has no emoji, and some names use them. The drawings come from Twemoji. */
const readEmoji = defineCachedFunction(async (emoji: string) => {
  const code = Array.from(emoji, part => part.codePointAt(0)!.toString(16)).filter(part => part !== 'fe0f').join('-')
  return svg(await $fetch<string>(`https://cdn.jsdelivr.net/gh/jdecked/twemoji@16.0.1/assets/svg/${code}.svg`, { responseType: 'text', timeout: 8000 }))
}, { name: 'emoji', maxAge: 30 * 86_400, getKey: (emoji: string) => encodeURIComponent(emoji) })

async function readPhoto(user: string) {
  const { _data, headers } = await $fetch.raw(`https://github.com/${user}.png`, { query: { size: 240 }, responseType: 'arrayBuffer', timeout: 10_000 })
  return `data:${headers.get('content-type')};base64,${Buffer.from(_data as ArrayBuffer).toString('base64')}`
}

type Profile = Parameters<typeof githubStats>[0] & { days: { date: string, count: number, level: number }[], followers: number | null }

/** Draws the picture that chat apps show for a GitHub page: 1200 × 630, as base64 PNG. */
export async function drawGithubCard(profile: Profile) {
  tools ??= prepare().catch((error) => {
    tools = undefined
    throw error
  })
  const [fonts, photo] = await Promise.all([tools, readPhoto(profile.user).catch(() => null)])
  const { cells, weeks, months } = githubCalendar(profile.days)
  const active = cells.filter(cell => cell.count).length
  const rank = githubRank(profile)
  const step = 754 / weeks

  const person = box({ ...glow, flexDirection: 'column', width: 316, padding: '28px 24px' },
    photo && picture(photo, 128, { borderRadius: 64 }),
    box({ alignItems: 'center', flexWrap: 'wrap', marginTop: 22, color: ink, fontSize: 30, fontWeight: 600, lineHeight: 1.2, letterSpacing: -0.6 },
      box({ marginRight: 8, maxWidth: 264, wordBreak: 'break-word' }, profile.name), picture(verified, 26)),
    box({ marginTop: 6, fontSize: 21 }, `@${profile.user}`),
    box({ flexDirection: 'column', gap: 10, marginTop: 22, paddingTop: 22, borderTop: `1px solid ${line}`, fontSize: 20 },
      rank && box({ color: '#ffc84a' }, rank),
      profile.followers !== null && box({}, plural(profile.followers, 'follower')),
      box({}, `Joined ${showDate(profile.joined, 'month')}`)),
    box({ marginTop: 'auto', color: ink, fontSize: 20, fontWeight: 600 }, new URL(siteUrl).host),
  )
  const numbers = box({ ...card, flexWrap: 'wrap', overflow: 'hidden' }, ...githubStats(profile).map((stat, i) =>
    box({
      flexDirection: 'column', alignItems: 'flex-start', width: 267, height: 146, padding: '20px 24px',
      ...(i % 3 && { borderLeft: `1px solid ${line}` }), ...(i > 2 && { borderTop: `1px solid ${line}` }),
    },
    box({ fontSize: 18 }, stat.label),
    box({ color: ink, fontSize: 34, fontWeight: 600, lineHeight: 1.25, letterSpacing: -0.6 }, stat.value),
    box({ marginTop: 6, marginLeft: -4, padding: '3px 12px', borderRadius: 14, color: '#d7d9e4', background: '#26262e', fontSize: 16 }, stat.note))))
  const calendar = box({ ...glow, flexDirection: 'column', flexGrow: 1, padding: '20px 24px' },
    box({ color: ink, fontSize: 23, fontWeight: 600 }, `${plural(profile.year.count, 'contribution')} in the past year`),
    box({ position: 'relative', height: 24, marginTop: 10, fontSize: 16 },
      ...months.map(({ name, column }) => box({ position: 'absolute', left: column * step }, name))),
    box({ position: 'relative', height: step * 7 },
      ...cells.map(({ row, column, level }) => box({
        position: 'absolute', left: column * step, top: row * step, width: step - 2.4, height: step - 2.4, borderRadius: 3, background: levels[level] ?? levels[0]!,
      }))),
    box({ alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', fontSize: 17 },
      box({}, `Active ${active} of the last ${profile.days.length} days`),
      box({ alignItems: 'center', gap: 4 }, box({ marginRight: 4 }, 'Less'),
        ...levels.map(background => box({ width: 13, height: 13, borderRadius: 3, background })), box({ marginLeft: 4 }, 'More'))),
  )

  const page = box({ width: 1200, height: 630, padding: 30, gap: 20, color: quiet, background: '#0b0b10', fontFamily: 'DM Sans latin, DM Sans latin-ext', fontWeight: 500 },
    person, box({ flexDirection: 'column', gap: 20, width: 804 }, numbers, calendar))
  const drawing = await satori(page as unknown as Parameters<typeof satori>[0], {
    width: 1200, height: 630, fonts,
    loadAdditionalAsset: async (kind, text) => kind === 'emoji' ? readEmoji(text).catch(() => svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"/>')) : [],
  })
  // Satori turns text into shapes, so this step needs no fonts.
  const renderer = new Resvg(drawing)
  try {
    return Buffer.from(renderer.render().asPng()).toString('base64')
  } finally {
    renderer.free()
  }
}
