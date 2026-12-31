<script setup lang="ts">
import { ArrowUpRight, Bell, Boxes, CalendarClock, Check, Copy, Layers, MessageSquare, Package, ScanLine, TextCursorInput } from '@lucide/vue'

defineProps<{ photos: Record<string, string | undefined> }>()

const icons: Record<string, typeof Package> = {
  mobileapp_scanner: ScanLine, typed_flavor_config: Layers, typed_fcm_config: Bell,
  dialog_smart: MessageSquare, datetime_smart: CalendarClock, tapform_widget_components: TextCursorInput,
}
/** The parts of a pub.dev score, by their names in its API. */
const checkLabels: Record<string, string> = {
  convention: 'File conventions', documentation: 'Documentation', platform: 'Platform support', analysis: 'Static analysis', dependency: 'Dependencies',
}
const allPlatforms = ['Android', 'iOS', 'Web', 'macOS', 'Windows', 'Linux']

const { data: releases } = await useFetch('/api/packages', { key: 'team-packages' })
const items = computed(() => teamPackages.map(item => ({ ...item, ...releases.value?.[item.name] })))
const selected = ref(teamPackages[0]!.name)
const hovered = ref<string>()
const active = computed(() => items.value.find(item => item.name === selected.value) ?? items.value[0]!)
const published = computed(() => active.value.published
  && new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(active.value.published)))

const steps = computed(() => [
  { id: 'command', label: 'Run this in your project', code: `flutter pub add ${active.value.install ?? active.value.name}` },
  { id: 'import', label: 'Import it in your Dart code', code: `import 'package:${active.value.name}/${active.value.name}.dart';` },
])
const notice = ref<{ id: string, text: 'Copied' | 'Selected' }>()
let timer: ReturnType<typeof setTimeout> | undefined
async function copy(id: string, code: string) {
  clearTimeout(timer)
  try {
    await navigator.clipboard.writeText(code)
    notice.value = { id, text: 'Copied' }
  }
  catch {
    // Without clipboard access the code is selected, ready to copy by hand.
    const text = document.getElementById(`package-${id}`)
    if (text) window.getSelection()?.selectAllChildren(text)
    notice.value = { id, text: 'Selected' }
  }
  timer = setTimeout(() => { notice.value = undefined }, 2400)
}
watch(selected, () => { notice.value = undefined })
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="panel">
    <div class="bar">
      <span class="tile" aria-hidden="true"><Boxes :size="19" /></span>
      <p><strong>Flutter packages</strong> <span>Open source on pub.dev</span></p>
      <span class="count">{{ items.length }} <span>packages</span></span>
    </div>

    <div class="main">
      <div class="stage">
        <PackageBoxes v-model="selected" :names="items.map(item => item.name)" :hovered="hovered" />
        <p class="caption"><span>Pick a box to see what is inside</span> <span><strong>{{ active.name }}</strong> <span v-if="active.version">{{ active.version }}</span></span></p>
      </div>

      <ul class="list">
        <li v-for="item in items" :key="item.name">
          <button
            type="button" :aria-pressed="item.name === selected" aria-controls="package-details"
            @click="selected = item.name" @mouseenter="hovered = item.name" @mouseleave="hovered = undefined"
          >
            <span class="tile" aria-hidden="true"><component :is="icons[item.name] ?? Package" :size="18" /></span>
            <span class="row-text"><strong><template v-for="(part, i) in item.name.split('_')" :key="i"><template v-if="i">_<wbr></template>{{ part }}</template></strong> <span>{{ item.owner }}<template v-if="item.version"> <i aria-hidden="true" /> Version {{ item.version }}</template></span></span>
            <span v-if="item.points && item.maxPoints" class="row-score">{{ item.points }} points <span class="meter" aria-hidden="true"><span :style="{ width: `${item.points / item.maxPoints * 100}%` }" /></span></span>
          </button>
        </li>
      </ul>

      <div id="package-details" class="details">
        <div class="title">
          <span class="tile" aria-hidden="true"><component :is="icons[active.name] ?? Package" :size="19" /></span>
          <div>
            <h3>{{ active.name }}</h3>
            <p v-if="active.version">Version {{ active.version }}<template v-if="active.license"> <i aria-hidden="true" /> {{ active.license }} license</template></p>
          </div>
        </div>
        <p class="summary">{{ active.summary }}</p>

        <div>
          <h4>Install</h4>
          <ol class="steps">
            <li v-for="(step, i) in steps" :key="step.id">
              <div class="step">
                <p><span aria-hidden="true">{{ i + 1 }}</span> {{ step.label }}</p>
                <button type="button" :aria-label="`Copy step ${i + 1}`" @click="copy(step.id, step.code)"><component :is="notice?.id === step.id && notice.text === 'Copied' ? Check : Copy" :size="14" aria-hidden="true" /> {{ notice?.id === step.id ? notice.text : 'Copy' }}</button>
              </div>
              <code :id="`package-${step.id}`">{{ step.code }}</code>
            </li>
          </ol>
          <p class="sr-only" role="status">{{ notice?.text === 'Copied' ? 'Code copied.' : notice ? 'Clipboard access is blocked. The code is selected, so you can copy it.' : '' }}</p>
        </div>

        <div v-if="active.points && active.maxPoints">
          <p class="score"><strong>{{ active.points }}</strong> <span>of {{ active.maxPoints }} pub points</span></p>
          <template v-if="active.checks?.length">
            <div class="checks" aria-hidden="true"><span v-for="check in active.checks" :key="check.id" :style="{ flexGrow: check.max }"><span :style="{ width: `${check.points / check.max * 100}%` }" /></span></div>
            <dl><div v-for="check in active.checks" :key="check.id"><dt>{{ checkLabels[check.id] ?? check.id }}</dt><dd>{{ check.points }}/{{ check.max }}</dd></div></dl>
          </template>
        </div>

        <div v-if="active.platforms?.length">
          <h4>Platforms</h4>
          <ul class="platforms">
            <li v-for="platform in allPlatforms" :key="platform" :class="{ off: !active.platforms.includes(platform) }">
              <Check v-if="active.platforms.includes(platform)" :size="14" aria-hidden="true" />{{ platform }}<span v-if="!active.platforms.includes(platform)" class="sr-only">, not supported</span>
            </li>
          </ul>
          <p v-if="active.flutter" class="note">Needs Flutter {{ active.flutter }} or later</p>
        </div>
      </div>
    </div>

    <div class="bar foot">
      <img v-if="photos[active.owner]" :src="photos[active.owner]" alt="" width="26" height="26" loading="lazy">
      <p>Latest version by <strong>{{ active.owner }}</strong><template v-if="published">, {{ published }}</template></p>
      <div class="links">
        <NuxtLink v-if="active.repository" :to="githubPage(active.repository)">Repository</NuxtLink>
        <a class="primary" :href="`https://pub.dev/packages/${active.name}`" target="_blank" rel="noopener">View on pub.dev <ArrowUpRight :size="16" aria-hidden="true" /></a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.panel { --muted: #9c9fb3; padding: 4px; border: 1px solid var(--line); border-radius: 20px; background: #14141d; font-size: 14px; line-height: 1.45; }
ul, ol, dl, dd, h3, h4, p { margin: 0; padding: 0; list-style: none; }
strong, h3, h4 { color: var(--ink); font-weight: 620; }
button, a { font-size: 14px; }
button { padding: 0; color: inherit; background: none; box-shadow: none; }
button:hover { box-shadow: none; }
:is(button, a):focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
i { display: inline-block; width: 3px; height: 3px; margin-inline: 5px; border-radius: 50%; background: #5d5d78; vertical-align: middle; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.tile { display: grid; flex: none; place-items: center; width: 38px; height: 38px; border: 1px solid var(--edge); border-radius: 10px; color: #cfc6ff; background: #1c1c28; }

.bar { display: flex; align-items: center; gap: 13px; padding: 12px 16px; }
.bar > p { flex: 1; min-width: 0; color: var(--muted); }
.bar:not(.foot) > p > * { display: block; }
.bar:not(.foot) strong { font-size: 16px; }
.count { flex: none; padding: 7px 13px; border: 1px solid var(--edge); border-radius: 10px; color: var(--ink); background: #1c1c28; font-weight: 620; }
.count span { color: var(--muted); font-weight: 500; }
.foot { flex-wrap: wrap; gap: 11px; }
.foot img { border-radius: 50%; }
.links { display: flex; flex-wrap: wrap; gap: 8px; }
.links a { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 44px; padding: 0 15px; border: 1px solid var(--edge); border-radius: 10px; color: var(--ink); background: #1c1c28; font-weight: 620; }
.links a:hover { border-color: #6a6a85; background: #262636; }
.links .primary { border-color: transparent; color: #111119; background: #f4f2ff; }
.links .primary:hover { border-color: transparent; background: #d9d0ff; }

.main { display: grid; grid-template: auto 1fr / minmax(0, 1fr) 352px; gap: 4px; }
.stage, .list, .details { min-width: 0; border: 1px solid var(--line); border-radius: 14px; background: #0e0e16; }
.stage { padding: 14px 16px; background: radial-gradient(ellipse 70% 65% at 50% 42%, #1b1930, #0e0e16); }
.stage .boxes { width: min(100%, 640px); margin-inline: auto; }
.caption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 2px 16px; color: var(--muted); font-size: 13px; }
.list { display: grid; align-content: start; gap: 6px; padding: 12px; }
.list button { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 58px; padding: 8px 14px 8px 9px; border: 1px solid var(--line); border-radius: 12px; background: #12121b; text-align: left; white-space: normal; transition: background-color .18s, border-color .18s; }
.list button:hover { border-color: var(--edge); background: #181824; }
.list button[aria-pressed=true] { border-color: #6d62a8; background: #211e36; }
.row-text { flex: 1; min-width: 0; color: var(--muted); font-size: 13px; font-weight: 450; }
.row-text strong { display: block; font-size: 15px; overflow-wrap: anywhere; }
.row-score { flex: none; width: 82px; color: var(--ink); font-size: 13px; font-weight: 560; text-align: right; }
.meter { display: block; height: 4px; margin-top: 5px; overflow: hidden; border-radius: 4px; background: #34344a; }
.meter span { display: block; height: 100%; border-radius: inherit; background: #d9d5f2; }
[aria-pressed=true] .meter span { background: var(--accent); }

.details { grid-area: 1 / 2 / 3 / 3; display: flex; flex-direction: column; gap: 22px; padding: 18px; }
.title { display: flex; align-items: center; gap: 12px; }
.title > div { min-width: 0; }
.title p, .note { color: var(--muted); font-size: 13px; }
h3 { font-size: 16.5px; line-height: 1.3; overflow-wrap: anywhere; }
h4 { margin-bottom: 9px; font-size: 14px; }
.summary { margin-top: -8px; font-size: 15px; line-height: 1.5; text-wrap: pretty; }
.score { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; color: var(--muted); }
.score strong { font-size: 32px; font-weight: 680; line-height: 1.1; letter-spacing: -.03em; }
.checks { display: flex; gap: 3px; height: 6px; margin-block: 10px 12px; }
.checks > span { flex-basis: 0; overflow: hidden; border-radius: 3px; background: #3a3a4e; }
.checks > span > span { display: block; height: 100%; background: var(--accent); transition: width .3s; }
dl > div { display: flex; justify-content: space-between; gap: 12px; padding-block: 2px; font-size: 13.5px; }
dt { color: var(--muted); }
dd { color: var(--ink); font-variant-numeric: tabular-nums; }
.platforms { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.platforms li { display: flex; align-items: center; justify-content: center; gap: 5px; min-height: 34px; border: 1px solid var(--edge); border-radius: 9px; color: var(--ink); background: #1c1c28; font-size: 13px; font-weight: 540; }
.platforms svg { color: var(--accent); }
.platforms .off { border-style: dashed; color: #85889c; background: none; text-decoration: line-through; }
.note { margin-top: 9px; }
.steps { display: grid; gap: 8px; }
.steps li { padding: 6px 6px 12px 12px; border: 1px solid var(--line); border-radius: 12px; background: #08080d; }
.step { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.step p { color: var(--muted); font-size: 13px; }
.step p span { margin-right: 4px; color: var(--accent); font-weight: 680; }
.step button { display: inline-flex; flex: none; align-items: center; justify-content: center; gap: 6px; min-width: 88px; min-height: 40px; padding-inline: 10px; border: 1px solid var(--edge); border-radius: 9px; color: var(--ink); background: #1c1c28; font-size: 13px; font-weight: 620; }
.step button:hover { border-color: #6a6a85; background: #262636; }
.steps code { display: block; margin-top: 8px; padding-right: 6px; color: #dedfe5; font-family: ui-monospace, Consolas, Menlo, monospace; font-size: 13px; line-height: 1.55; overflow-wrap: anywhere; }

@media (max-width: 900px) {
  .main { grid-template: none / minmax(0, 1fr); }
  .details { grid-area: auto; }
}
@media (max-width: 520px) {
  .bar { padding-inline: 12px; }
  .foot > p { flex-basis: 70%; }
  .links { width: 100%; }
  .links a { flex: 1 1 130px; padding-inline: 10px; }
  .stage { padding: 8px 12px 12px; }
  .list { padding: 8px; }
  .list button { gap: 10px; padding-right: 10px; }
  .row-score { width: 70px; }
  .details { padding: 16px 14px; }
}
@media (max-width: 360px) { .row-score { display: none; } }
@media (prefers-reduced-motion: reduce) { .checks span, .list button { transition: none; } }
</style>
