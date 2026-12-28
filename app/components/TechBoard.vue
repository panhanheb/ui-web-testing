<script setup lang="ts">
import { CodeXml, Database, Folder, Layers, Smartphone, SquareTerminal, Workflow, Wrench } from '@lucide/vue'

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
  'Jetpack Compose': 'jetpackcompose', Android: 'android', 'Android Studio': 'androidstudio', iOS: 'apple',
}
/** Black logos, turned white for the dark cards. */
const light = ['GitHub', 'iOS']
const stack = ['Flutter', 'Dart', 'Git']
const platforms = [
  { name: 'Android', note: 'Native Android tools', tools: ['Android', 'Kotlin', 'Jetpack Compose', 'Android Studio'] },
  { name: 'iOS', note: 'Native Apple tools', tools: ['iOS', 'SwiftUI', 'Xcode'] },
]
const areas = props.rows.map(([area = '', technologies = '']) => ({ area, technologies: technologies.split(', ') }))
const total = areas.reduce((sum, { technologies }) => sum + technologies.length, 0)

const board = useTemplateRef('board')
/** The lifted row. It moves down the list until someone points at a row. */
const active = ref(0)
const held = ref(false)
const visible = ref(false)

onMounted(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const observer = new IntersectionObserver((entries) => { visible.value = !!entries.at(-1)?.isIntersecting })
  if (board.value) observer.observe(board.value)
  const timer = setInterval(() => {
    if (visible.value && !held.value && !motion.matches && !document.hidden) active.value = (active.value + 1) % areas.length
  }, 2400)
  onBeforeUnmount(() => {
    clearInterval(timer)
    observer.disconnect()
  })
})
</script>

<template>
  <div ref="board" class="board" :class="{ visible }">
    <div class="main">
      <p class="node role"><Wrench :size="16" aria-hidden="true" /> <strong>{{ role }}</strong> <span>{{ location }}</span></p>
      <span class="link" aria-hidden="true" />
      <div class="node person">
        <img v-if="photo" :src="photo" alt="" width="52" height="52">
        <div><h3>{{ name }}</h3><p>Builds for Android and iOS</p></div>
        <div class="stack">
          <span class="tag">Tech stack</span>
          <ul aria-label="Main tools"><li v-for="tool in stack" :key="tool" :title="tool"><img :src="`/img/tech/${logos[tool]}.svg`" :class="{ light: light.includes(tool) }" :alt="tool" width="18" height="18"></li></ul>
        </div>
      </div>
      <span class="link" aria-hidden="true" />
      <!-- Roles keep the table readable to screen readers, since the rows use flex. -->
      <div class="panel">
        <div class="panel-head">
          <h3 id="skills-overview">Skills overview</h3>
          <p><Folder :size="15" aria-hidden="true" /> {{ areas.length }} areas <CodeXml :size="15" aria-hidden="true" /> {{ total }} skills</p>
        </div>
        <table role="table" aria-labelledby="skills-overview" @mouseleave="held = false">
          <thead role="rowgroup">
            <tr role="row"><th v-for="column in columns" :key="column" role="columnheader" scope="col">{{ column }}</th></tr>
          </thead>
          <tbody role="rowgroup">
            <tr
              v-for="({ area, technologies }, i) in areas" :key="area" role="row" :class="{ active: i === active }"
              @mouseenter="held = true; active = i"
            >
              <th role="rowheader" scope="row"><component :is="areaIcons[area] ?? CodeXml" class="area-icon" :size="17" aria-hidden="true" /> {{ area }}</th>
              <td role="cell">
                <ul class="chips">
                  <li v-for="technology in technologies" :key="technology">
                    <img v-if="logos[technology]" :src="`/img/tech/${logos[technology]}.svg`" :class="{ light: light.includes(technology) }" alt="" width="14" height="14">{{ technology }}
                  </li>
                </ul>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="side">
      <template v-for="(platform, i) in platforms" :key="platform.name">
        <template v-if="i">
          <span class="link" aria-hidden="true" />
          <p class="node codebase">One Flutter codebase</p>
          <span class="elbow" aria-hidden="true" />
          <svg class="dashes" viewBox="0 0 60 100" aria-hidden="true"><path d="M4 2C44 6 40 34 26 50S20 84 50 86" /><path class="tip" d="m43 79 9 7-9 7" /></svg>
        </template>
        <div class="node platform" :class="{ tilted: i }">
          <h3>Platform: {{ platform.name }}</h3>
          <p>{{ platform.note }}</p>
          <div class="stack">
            <span class="tag">Tech stack</span>
            <ul :aria-label="`Tools for ${platform.name}`"><li v-for="tool in platform.tools" :key="tool" :title="tool"><img :src="`/img/tech/${logos[tool]}.svg`" :class="{ light: light.includes(tool) }" :alt="tool" width="18" height="18"></li></ul>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
h3, p, ul { margin: 0; }
ul { padding: 0; list-style: none; }
h3 { color: var(--ink); font-size: 18px; font-weight: 600; letter-spacing: -.015em; line-height: 1.25; }
table { width: 100%; border-spacing: 0; text-align: left; font-size: 15px; }
th, td { padding: 0; }
tbody th { color: var(--ink); font-weight: 620; }
@media screen {
  .board {
    --wire: #7db4f5;
    --node: #15151a;
    --rim: #2a2a33;
    position: relative;
    isolation: isolate;
    display: grid;
    grid-template-columns: minmax(0, 1.75fr) minmax(0, 1fr);
    gap: 64px;
    padding: 12px 0 24px;
  }
  /* Dots that fade out toward the edges. */
  .board::before {
    content: '';
    position: absolute;
    z-index: -1;
    inset: -20px -30px;
    background: radial-gradient(circle, #3a3a48 1.2px, transparent 1.6px) 0 0 / 24px 24px;
    mask-image: radial-gradient(closest-side, black 30%, transparent);
  }
  .main, .side { display: flex; flex-direction: column; align-items: center; min-width: 0; }
  .side { padding-top: 76px; }
  .node, .panel { border: 1px solid var(--rim); border-radius: 16px; background: linear-gradient(#1a1a20, var(--node)); box-shadow: 0 18px 34px -14px #000; }
  .node p, .panel-head p { color: #a3a6b8; font-size: 14px; }
  .role { display: flex; align-items: center; gap: 9px; padding: 12px 18px; color: #a3a6b8; font-size: 14px; }
  .role strong { color: #d7d9e4; font-size: 16px; font-weight: 600; }
  .role span { margin-left: 8px; }
  .role svg { color: var(--accent); }

  /* A line with a ring where it leaves the card above, and a light that runs down it. */
  .link { position: relative; flex: none; width: 2px; height: 38px; background: var(--wire); }
  .link::before, .elbow::before { content: ''; position: absolute; z-index: 1; width: 11px; height: 11px; border: 2.5px solid var(--wire); border-radius: 50%; background: #0b0b10; }
  .link::before { left: -4.5px; top: -6px; }
  .link::after { content: ''; position: absolute; left: -2px; top: 0; width: 6px; height: 6px; border-radius: 50%; background: white; box-shadow: 0 0 10px 2px var(--wire); opacity: 0; }

  .person { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 14px; width: min(100%, 330px); padding: 18px; }
  .person > img { width: 52px; height: 52px; border-radius: 50%; object-fit: cover; }
  .stack { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
  .person .stack { grid-column: 1 / -1; }
  .stack ul { display: flex; gap: 8px; }
  .stack li { display: grid; place-items: center; width: 34px; height: 34px; border: 1px solid #33333e; border-radius: 9px; background: #0e0e12; transition: transform .25s, border-color .25s; }
  .stack li:hover { transform: translateY(-3px); border-color: #6a6a85; }
  .tag { padding: 4px 11px; border-radius: 14px; color: #f2bd45; background: #38290c; font-size: 12.5px; font-weight: 600; }
  img.light { filter: brightness(0) invert(1); }

  .panel { width: 100%; padding: 20px 14px 14px; }
  .panel-head { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 6px 16px; padding: 0 10px 14px; }
  .panel-head p { display: flex; align-items: center; gap: 6px; }
  .panel-head svg:not(:first-child) { margin-left: 8px; }
  table, tbody { display: block; }
  thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  tbody tr {
    position: relative;
    display: flex;
    align-items: center;
    gap: 16px;
    min-height: 56px;
    padding: 10px 14px;
    border: 1px solid #22222a;
    border-radius: 11px;
    background: #121217;
    transition: transform .6s cubic-bezier(.2, .8, .2, 1), background-color .4s, border-color .4s, box-shadow .6s;
  }
  tbody tr + tr { margin-top: 7px; }
  /* Lifted and slightly turned, as if someone were dragging it. */
  tbody tr.active { z-index: 1; border-color: #3f3f4c; background: #212129; box-shadow: 0 16px 26px -8px #000; transform: translateY(-3px) rotate(.8deg) scale(1.012); }
  tbody th { flex: none; display: flex; align-items: center; gap: 11px; width: 198px; border-right: 1px solid #3a3a46; }
  .area-icon { color: #8f92a8; transition: color .4s; }
  .active .area-icon { color: #f2bd45; }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .chips li { display: flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 13px; color: #cfd1de; background: #25252e; font-size: 13px; font-weight: 560; transition: color .4s, background-color .4s; }
  .active .chips li { color: #f7cf74; background: #38290c; }

  .platform { width: min(100%, 330px); padding: 18px; }
  .platform .stack { margin-top: 13px; }
  .codebase { padding: 10px 18px; border-radius: 11px; }
  .node.codebase { color: #d7d9e4; font-size: 14px; }
  /* From the pill, down and around to the panel on the left. */
  .elbow { position: relative; align-self: flex-start; width: calc(50% + 65px); height: 62px; margin-left: -64px; border: solid var(--wire); border-width: 0 2px 2px 0; border-radius: 0 0 18px; }
  .elbow::before { left: -6px; bottom: -6.5px; }
  .dashes { align-self: flex-start; width: 60px; height: 100px; margin: -2px 0 -34px calc(50% - 22px); fill: none; stroke: var(--wire); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
  .dashes path:first-child { stroke-dasharray: 5 6; }
  .platform.tilted { align-self: flex-end; margin-top: 30px; transform: rotate(4deg); transition: transform .5s cubic-bezier(.2, .8, .2, 1); }
  .platform.tilted:hover { transform: none; }
}
@media screen and (prefers-reduced-motion: no-preference) {
  .visible .link::after { animation: run 2.4s ease-in infinite; }
  .visible .dashes path:first-child { animation: march 1.2s linear infinite; }
}
@keyframes run { 0% { top: 0; opacity: 0; } 8% { opacity: 1; } 32% { top: calc(100% - 4px); opacity: 1; } 38%, 100% { top: calc(100% - 4px); opacity: 0; } }
@keyframes march { to { stroke-dashoffset: -22; } }
@media (prefers-reduced-motion: reduce) { tbody tr, .stack li, .platform.tilted { transition: none !important; } }
@media screen and (max-width: 940px) {
  .board { grid-template-columns: minmax(0, 1fr); gap: 0; }
  .side { padding-top: 0; }
  /* One column: a straight line joins the two halves. */
  .side::before { content: ''; width: 2px; height: 38px; background: var(--wire); }
  .elbow, .dashes { display: none; }
  .platform.tilted { position: relative; align-self: center; margin-top: 38px; transform: none; }
  .platform.tilted::before { content: ''; position: absolute; left: 50%; bottom: 100%; width: 2px; height: 39px; background: var(--wire); }
}
@media screen and (max-width: 560px) {
  .panel { padding-inline: 9px; }
  tbody tr { flex-direction: column; align-items: flex-start; gap: 9px; padding: 13px; }
  tbody th { width: auto; border: 0; }
}
@media print {
  .role, .link, .person, .side, .panel-head, .area-icon, .chips img { display: none; }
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
