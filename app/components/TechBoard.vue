<script setup lang="ts">
import { CodeXml, Database, Layers, Smartphone, SquareTerminal, Workflow } from '@lucide/vue'

const props = defineProps<{
  name: string
  role: string
  location: string
  photo?: string
  /** The skills table from the Markdown: an area, then its technologies split by commas. */
  columns?: string[]
  rows: string[][]
}>()
const areaIcons: Record<string, typeof CodeXml> = {
  'Mobile development': Smartphone,
  Databases: Database,
  Architecture: Layers,
  'State management': Workflow,
  'Developer tools': SquareTerminal,
}
// Logos live in public/img/tech.
const logos: Record<string, string> = {
  Flutter: 'flutter', Dart: 'dart', SwiftUI: 'swift', SQLite: 'sqlite', 'VS Code': 'vscode', Xcode: 'xcode',
  GitHub: 'github', 'GitHub Actions': 'githubactions', Git: 'git', Kotlin: 'kotlin',
  'Jetpack Compose': 'jetpackcompose', 'Android Studio': 'androidstudio',
}
/** Black logos, turned white for the dark cards. */
const light = ['github', 'apple']
const stack = ['Flutter', 'Dart', 'Git']
const platforms = [
  { name: 'Android', logo: 'android', note: 'Native Android tools', tools: ['Kotlin', 'Jetpack Compose', 'Android Studio'] },
  { name: 'iOS', logo: 'apple', note: 'Native Apple tools', tools: ['SwiftUI', 'Xcode'] },
]
const areas = props.rows.map(([area = '', technologies = '']) => ({ area, technologies: technologies.split(', ') }))
const total = areas.reduce((sum, { technologies }) => sum + technologies.length, 0)

// The stack is drawn with x to the lower right, y to the lower left and z up.
type Point = [number, number, number]
const flat = ([x, y, z]: Point) => [(x - y) * .866, (x + y) / 2 - z].map(n => n.toFixed(1)).join(' ')
const shape = (...points: Point[]) => `M${points.map(flat).join('L')}Z`
const side = 210
const thick = 20
const pitch = 46
/** From the bottom of the stack up, so that higher layers cover lower ones. */
const layers = areas.map(({ area, technologies }, index) => {
  const z = (areas.length - 1 - index) * pitch
  const Z = z + thick
  const row = Math.min(46, 186 / technologies.length)
  return {
    index, area,
    top: shape([0, 0, Z], [side, 0, Z], [side, side, Z], [0, side, Z]),
    left: shape([0, side, z], [side, side, z], [side, side, Z], [0, side, Z]),
    right: shape([side, 0, z], [side, side, z], [side, side, Z], [side, 0, Z]),
    lid: `matrix(.866,.5,-.866,.5,${flat([0, 0, Z]).replace(' ', ',')})`,
    label: `matrix(.866,.5,0,1,${flat([0, side, Z]).replace(' ', ',')})`,
    items: technologies.map((name, i) => ({ name, logo: logos[name], height: row - 6, y: side / 2 + (i - technologies.length / 2) * row + 3 })),
  }
}).reverse()
/** Room for the stack to open up and down. */
const stackTop = -(areas.length - 1) * pitch - thick - 42
const view = `-190 ${stackTop} 380 ${side + 42 - stackTop}`

const board = useTemplateRef('board')
/** The open layer. It moves down the stack until someone points at a row or picks a layer. */
const active = ref(0)
const held = ref(false)
const picked = ref(false)
const visible = ref(false)
function pick(index: number) {
  active.value = index
  picked.value = true
}

onMounted(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const observer = new IntersectionObserver((entries) => { visible.value = !!entries.at(-1)?.isIntersecting })
  if (board.value) observer.observe(board.value)
  const timer = setInterval(() => {
    if (visible.value && !held.value && !picked.value && !motion.matches && !document.hidden) active.value = (active.value + 1) % areas.length
  }, 3200)
  onBeforeUnmount(() => {
    clearInterval(timer)
    observer.disconnect()
  })
})
</script>

<template>
  <div ref="board" class="board">
    <div class="bar">
      <img v-if="photo" class="photo" :src="photo" alt="" width="40" height="40">
      <div class="who"><h3>{{ name }}</h3><p>{{ role }} in {{ location }}</p></div>
      <p class="count"><span><strong>{{ areas.length }}</strong> areas</span> <span><strong>{{ total }}</strong> skills</span></p>
    </div>

    <div class="main">
      <!-- The table beside it says the same in text. -->
      <div class="stage" aria-hidden="true">
        <svg :viewBox="view">
          <g
            v-for="layer in layers" :key="layer.area" class="layer"
            :class="{ on: layer.index === active, above: layer.index < active, low: active && layer.index >= active }" @click="pick(layer.index)"
          >
            <path class="left" :d="layer.left" /><path class="right" :d="layer.right" /><path class="top" :d="layer.top" />
            <text class="name" :transform="layer.label" x="10" y="14.5">{{ layer.area }}</text>
          </g>
          <!-- Drawn last, so the glass layers never cross the text. -->
          <g v-for="layer in layers" :key="layer.area" class="lid" :class="{ on: layer.index === active, low: active && layer.index >= active }">
            <g :transform="layer.lid">
              <g v-for="item in layer.items" :key="item.name" :transform="`translate(16 ${item.y})`">
                <rect width="178" :height="item.height" rx="8" />
                <image v-if="item.logo" :href="`/img/tech/${item.logo}.svg`" :class="{ light: light.includes(item.logo) }" x="12" :y="item.height / 2 - 10" width="20" height="20" />
                <text :x="item.logo ? 42 : 14" :y="item.height / 2 + 5.5">{{ item.name }}</text>
              </g>
            </g>
          </g>
        </svg>
        <p>Pick a layer to open it</p>
      </div>

      <!-- Roles keep the table readable to screen readers, since the rows use flex. -->
      <table role="table" :aria-label="`Skills of ${name}`" @mouseleave="held = false">
        <thead role="rowgroup">
          <tr role="row"><th v-for="column in columns" :key="column" role="columnheader" scope="col">{{ column }}</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr
            v-for="({ area, technologies }, i) in areas" :key="area" role="row" :class="{ active: i === active }"
            @mouseenter="held = true; active = i" @click="pick(i)"
          >
            <th role="rowheader" scope="row"><span class="tile" aria-hidden="true"><component :is="areaIcons[area] ?? CodeXml" :size="18" /></span> {{ area }}</th>
            <td role="cell">
              <ul class="chips">
                <li v-for="technology in technologies" :key="technology">
                  <img v-if="logos[technology]" :src="`/img/tech/${logos[technology]}.svg`" :class="{ light: light.includes(logos[technology]) }" alt="" width="16" height="16">{{ technology }}
                </li>
              </ul>
            </td>
          </tr>
        </tbody>
      </table>

      <div class="platforms">
        <div v-for="platform in platforms" :key="platform.name">
          <span class="tile" aria-hidden="true"><img :src="`/img/tech/${platform.logo}.svg`" :class="{ light: light.includes(platform.logo) }" alt="" width="20" height="20"></span>
          <div><h3>{{ platform.name }}</h3><p>{{ platform.note }}</p></div>
          <ul class="chips" :aria-label="`Tools for ${platform.name}`">
            <li v-for="tool in platform.tools" :key="tool"><img :src="`/img/tech/${logos[tool]}.svg`" alt="" width="16" height="16">{{ tool }}</li>
          </ul>
        </div>
      </div>
    </div>

    <div class="bar foot">
      <p>One Flutter codebase for Android and iOS</p>
      <ul class="chips" aria-label="Main tools">
        <li v-for="tool in stack" :key="tool"><img :src="`/img/tech/${logos[tool]}.svg`" alt="" width="16" height="16">{{ tool }}</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
h3, p, ul { margin: 0; }
ul { padding: 0; list-style: none; }
h3 { color: var(--ink); font-size: 16px; font-weight: 620; line-height: 1.3; }
table { width: 100%; border-spacing: 0; text-align: left; font-size: 15px; }
th, td { padding: 0; }
tbody th { color: var(--ink); font-weight: 620; }
/* The same panel as the packages, in the gold of the service cards. */
@media screen {
  .board { --ink: #f8efe5; --muted: #aba096; --line: #332b24; --edge: #44382d; padding: 4px; border: 1px solid var(--line); border-radius: 20px; background: #12100e; font-size: 14px; line-height: 1.45; }
  .bar { display: flex; align-items: center; flex-wrap: wrap; gap: 10px 13px; padding: 12px 16px; }
  .bar p, .platforms p { color: var(--muted); }
  .photo { border-radius: 50%; object-fit: cover; }
  .who { flex: 1; min-width: 0; }
  .count { display: flex; gap: 8px; }
  .count span { padding: 7px 13px; border: 1px solid var(--edge); border-radius: 10px; background: #1f1a15; }
  .count strong { font-weight: 620; }
  .foot { justify-content: space-between; }
  .tile { display: grid; flex: none; place-items: center; width: 38px; height: 38px; border: 1px solid var(--edge); border-radius: 10px; color: #e6bd94; background: #1f1a15; }
  .light { filter: brightness(0) invert(1); }

  .main { display: grid; grid-template: 1fr auto / minmax(0, 420px) minmax(0, 1fr); gap: 4px; }
  .stage, table, .platforms > div { border: 1px solid var(--line); border-radius: 14px; background: #0a0909; }
  .stage { grid-row: 1 / 3; display: flex; flex-direction: column; padding: 14px 16px; background: radial-gradient(ellipse 75% 60% at 50% 45%, #211913, #0a0909); }
  .stage svg { display: block; width: min(100%, 390px); height: auto; margin: auto; fill: none; stroke-width: 1.2; stroke-linejoin: round; }
  .stage p { color: var(--muted); font-size: 13px; }
  .layer { cursor: pointer; transition: transform .5s cubic-bezier(.2, .8, .25, 1); }
  .layer path { stroke: #6b5b4c; transition: fill .3s, stroke .3s, fill-opacity .3s; }
  .layer .top { fill: #1f1a16; }
  .layer .left { fill: #171310; }
  .layer .right { fill: #100d0b; }
  .layer text { fill: #d3c8bc; font-weight: 640; }
  .layer .name { font-size: 12.5px; }
  .layer:hover path { stroke: #a68c72; }
  .lid { opacity: 0; pointer-events: none; transition: transform .5s cubic-bezier(.2, .8, .25, 1), opacity .3s; }
  .lid.on { opacity: 1; }
  .lid rect { fill: #6e4f33; stroke: #d3a478; }
  .lid text { fill: white; font-size: 15px; font-weight: 640; }
  /* The stack opens at the picked layer. The ones above it turn to glass, so its lid can be read. */
  .layer.above { transform: translateY(-32px); }
  .low { transform: translateY(32px); }
  .layer.above path { stroke: #4a3e33; fill-opacity: .06; }
  .layer.above .name { fill: #968a7e; }
  .layer.on path { stroke: #e6bd94; }
  .layer.on .top { fill: #49341f; }
  .layer.on .left { fill: #372716; }
  .layer.on .right { fill: #261a0f; }
  .layer.on .name { fill: white; }

  table { display: block; padding: 12px; }
  tbody { display: grid; grid-auto-rows: 1fr; gap: 6px; height: 100%; }
  thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  tbody tr { display: flex; align-items: center; gap: 14px; min-height: 58px; padding: 8px 14px 8px 9px; border: 1px solid var(--line); border-radius: 12px; background: #100e0c; transition: background-color .3s, border-color .3s; }
  tbody tr.active { border-color: #92704f; background: #251b12; }
  tbody th { display: flex; flex: none; align-items: center; gap: 12px; width: 212px; }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .chips li { display: flex; align-items: center; gap: 7px; min-height: 30px; padding: 3px 11px; border: 1px solid var(--edge); border-radius: 9px; color: #e6ddd3; background: #1f1a15; font-size: 13.5px; font-weight: 560; transition: background-color .3s, border-color .3s; }
  .active .chips li { border-color: #745638; color: white; background: #3a2a1b; }

  .platforms { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
  .platforms > div { display: grid; grid-template-columns: auto 1fr; align-content: start; align-items: center; gap: 12px; padding: 14px; }
  .platforms ul { grid-column: 1 / -1; }
}
@media screen and (max-width: 1180px) {
  .main { grid-template-columns: minmax(0, 380px) minmax(0, 1fr); }
  tbody tr { flex-direction: column; align-items: flex-start; justify-content: center; gap: 9px; padding: 10px; }
  tbody th { width: auto; }
}
@media screen and (max-width: 940px) {
  .main { grid-template: none / minmax(0, 1fr); }
  .stage { grid-row: auto; }
}
@media screen and (max-width: 560px) {
  .bar { padding-inline: 12px; }
  .who { flex-basis: 60%; }
  .stage { padding: 10px 12px; }
  table { padding: 8px; }
  tbody { grid-auto-rows: auto; }
  .platforms { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) { .layer, .layer path, .lid, tbody tr, .chips li { transition: none !important; } }
@media print {
  .bar, .stage, .platforms, .tile, .chips img { display: none !important; }
  table { border-collapse: collapse; }
  table, thead th { font-size: 9pt; }
  thead th { color: var(--ink); }
  th, td { padding-block: 3px; vertical-align: top; }
  th:first-child { width: 35%; padding-right: 10px; }
  tbody tr { border-top: 1px solid var(--line); }
  .chips li { display: inline; }
  .chips li + li::before { content: ', '; }
}
</style>
