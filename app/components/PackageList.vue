<script setup lang="ts">
import { ArrowUpRight, BadgeCheck, Bell, Boxes, CalendarClock, Check, Copy, FileCode, Layers, MessageSquare, Package, ScanLine, Terminal, TextCursorInput } from '@lucide/vue'

defineProps<{ photos: Record<string, string | undefined>, verified: string[] }>()

const icons: Record<string, typeof Package> = {
  mobileapp_scanner: ScanLine, typed_flavor_config: Layers, typed_fcm_config: Bell,
  dialog_smart: MessageSquare, datetime_smart: CalendarClock, tapform_widget_components: TextCursorInput,
}
/** The parts of a pub.dev score, by their names in its API. */
const checkLabels: Record<string, string> = {
  convention: 'File conventions', documentation: 'Documentation', platform: 'Platform support', analysis: 'Static analysis', dependency: 'Dependencies',
}
const allPlatforms = ['Android', 'iOS', 'Web', 'macOS', 'Windows', 'Linux']

const { packages, githubPage } = useCreator()
const { data: releases } = await useFetch('/api/packages', { key: 'team-packages' })
const items = computed(() => packages.map(item => ({ ...item, ...releases.value?.[item.name] })))
const selected = ref(packages[0]!.name)
const hovered = ref<string>()
const active = computed(() => items.value.find(item => item.name === selected.value) ?? items.value[0]!)
const published = computed(() => active.value.published
  && new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(active.value.published)))

const count = (value: number) => value.toLocaleString('en-US')

/** The code to add a package, in colored parts. Lines break between parts, not inside a name. */
const steps = computed(() => {
  const { name } = active.value
  const install = active.value.install || name
  return [
    { id: 'command', label: 'Terminal', icon: Terminal, parts: [['flutter pub add', 'word'], [` ${install}`]] },
    { id: 'import', label: 'Dart', icon: FileCode, parts: [['import', 'word'], [' '], ['\'package:', 'text'], [`${name}/`, 'text'], [`${name}.dart'`, 'text'], [';']] },
  ]
})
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
            <span class="row-text"><strong><template v-for="(part, i) in item.name.split('_')" :key="i"><template v-if="i">_<wbr></template>{{ part }}</template> <BadgeCheck v-if="verified.includes(item.name)" class="verified" role="img" aria-label="Verified" :aria-hidden="false" /></strong> <span>{{ item.owner }}<template v-if="item.version"> <i aria-hidden="true" /> Version {{ item.version }}</template></span></span>
            <span v-if="item.downloads !== undefined" class="row-downloads"><strong>{{ count(item.downloads) }}</strong> downloads</span>
            <span v-if="item.points && item.maxPoints" class="row-score">{{ item.points }} points <span class="meter" aria-hidden="true"><span :style="{ width: `${item.points / item.maxPoints * 100}%` }" /></span></span>
          </button>
        </li>
      </ul>

      <div id="package-details" class="details">
        <div class="title">
          <span class="tile" aria-hidden="true"><component :is="icons[active.name] ?? Package" :size="19" /></span>
          <div>
            <h3><template v-for="(part, i) in active.name.split('_')" :key="i"><template v-if="i">_<wbr></template>{{ part }}</template> <BadgeCheck v-if="verified.includes(active.name)" class="verified" role="img" aria-label="Verified" :aria-hidden="false" /></h3>
            <p v-if="active.version">Version {{ active.version }}<template v-if="active.license"> <i aria-hidden="true" /> {{ active.license }} license</template></p>
          </div>
        </div>
        <p class="summary">{{ active.summary }}</p>

        <div>
          <h4>Install</h4>
          <div class="install">
            <div v-for="step in steps" :key="step.id" class="step">
              <div class="step-head">
                <p><component :is="step.icon" :size="14" aria-hidden="true" /> {{ step.label }}</p>
                <button type="button" :aria-label="`Copy ${step.label} code`" @click="copy(step.id, step.parts.map(([text]) => text).join(''))"><component :is="notice?.id === step.id && notice.text === 'Copied' ? Check : Copy" :size="14" aria-hidden="true" /> {{ notice?.id === step.id ? notice.text : 'Copy' }}</button>
              </div>
              <code :id="`package-${step.id}`" :class="step.id"><template v-for="([text, kind], i) in step.parts" :key="i"><span :class="kind">{{ text }}</span><wbr v-if="step.parts[i + 1]?.[0] !== ';'"></template></code>
            </div>
          </div>
          <p class="sr-only" role="status">{{ notice?.text === 'Copied' ? 'Code copied.' : notice ? 'Clipboard access is blocked. The code is selected, so you can copy it.' : '' }}</p>
        </div>

        <div v-if="active.points && active.maxPoints">
          <div class="stats">
            <p><strong>{{ active.points }}</strong> of {{ active.maxPoints }} pub points</p>
            <p v-if="active.downloads !== undefined" class="downloads"><strong>{{ count(active.downloads) }}</strong> downloads in 30 days</p>
          </div>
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
.panel { --ink: #f8efe5; --muted: #aba096; padding: 4px; border: 1px solid var(--line); border-radius: 20px; background: #12100e; font-size: 14px; line-height: 1.45; }
ul, dl, dd, h3, h4, p { margin: 0; padding: 0; list-style: none; }
strong, h3, h4 { color: var(--ink); font-weight: 620; }
button, a { font-size: 14px; }
button { padding: 0; color: inherit; background: none; box-shadow: none; }
button:hover { box-shadow: none; }
:is(button, a):focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
i { display: inline-block; width: 3px; height: 3px; margin-inline: 5px; border-radius: 50%; background: #7a6857; vertical-align: middle; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.verified { display: inline-block; width: 1em; height: 1em; vertical-align: -.14em; fill: #0866ff; stroke: #0866ff; }
.verified :deep(path:last-child) { fill: none; stroke: white; stroke-width: 2.6; }
.tile { display: grid; flex: none; place-items: center; width: 38px; height: 38px; border: 1px solid var(--edge); border-radius: 10px; color: #e6bd94; background: #1f1a15; }

.bar { display: flex; align-items: center; gap: 13px; padding: 12px 16px; }
.bar > p { flex: 1; min-width: 0; color: var(--muted); }
.bar:not(.foot) > p > * { display: block; }
.bar:not(.foot) strong { font-size: 16px; }
.count { flex: none; padding: 7px 13px; border: 1px solid var(--edge); border-radius: 10px; color: var(--ink); background: #1f1a15; font-weight: 620; }
.count span { color: var(--muted); font-weight: 500; }
.foot { flex-wrap: wrap; gap: 11px; }
.foot img { border-radius: 50%; }
.links { display: flex; flex-wrap: wrap; gap: 8px; }
.links a { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 44px; padding: 0 15px; border: 1px solid var(--edge); border-radius: 10px; color: var(--ink); background: #1f1a15; font-weight: 620; }
.links a:hover { border-color: #8a7259; background: #2a221a; }
.links .primary { border-color: transparent; color: #17120d; background: #f8efe5; }
.links .primary:hover { border-color: transparent; background: #ecd3b5; }

.main { display: grid; grid-template: auto 1fr / minmax(0, 1fr) 352px; gap: 4px; }
.stage, .list, .details { min-width: 0; border: 1px solid var(--line); border-radius: 14px; background: #0a0909; }
.stage { padding: 14px 16px; background: radial-gradient(ellipse 70% 65% at 50% 42%, #211913, #0a0909); }
.stage .boxes { width: min(100%, 640px); margin-inline: auto; }
.caption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 2px 16px; color: var(--muted); font-size: 13px; }
.list { display: grid; align-content: start; gap: 6px; padding: 12px; }
.list button { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 58px; padding: 8px 14px 8px 9px; border: 1px solid var(--line); border-radius: 12px; background: #100e0c; text-align: left; white-space: normal; transition: background-color .18s, border-color .18s; }
.list button:hover { border-color: var(--edge); background: #1a1612; }
.list button[aria-pressed=true] { border-color: #92704f; background: #251b12; }
.row-text { flex: 1; min-width: 0; color: var(--muted); font-size: 13px; font-weight: 450; }
.row-text strong { display: block; font-size: 15px; overflow-wrap: anywhere; }
.row-score { flex: none; width: 82px; color: var(--ink); font-size: 13px; font-weight: 560; text-align: right; }
.row-downloads { flex: none; width: 104px; padding-right: 18px; border-right: 1px solid var(--edge); color: var(--muted); font-size: 13px; font-weight: 450; line-height: 1.3; text-align: right; }
.row-downloads strong { display: block; color: var(--accent); font-size: 17px; font-variant-numeric: tabular-nums; }
.meter { display: block; height: 4px; margin-top: 5px; overflow: hidden; border-radius: 4px; background: #3f342a; }
.meter span { display: block; height: 100%; border-radius: inherit; background: #e0d0be; }
[aria-pressed=true] .meter span { background: var(--accent); }

.details { grid-area: 1 / 2 / 3 / 3; display: flex; flex-direction: column; gap: 22px; padding: 18px; }
.title { display: flex; align-items: center; gap: 12px; }
.title > div { min-width: 0; }
.title p, .note { color: var(--muted); font-size: 13px; }
h3 { font-size: 16.5px; line-height: 1.3; overflow-wrap: anywhere; }
h4 { margin-bottom: 9px; font-size: 14px; }
.summary { margin-top: -8px; font-size: 15px; line-height: 1.5; text-wrap: pretty; }
.stats { display: grid; grid-auto-columns: 1fr; grid-auto-flow: column; color: var(--muted); font-size: 13px; }
.stats .downloads { padding-left: 16px; border-left: 1px solid var(--edge); }
.stats .downloads strong { color: var(--accent); }
.stats strong { display: block; margin-bottom: 3px; font-size: 32px; font-weight: 680; line-height: 1.1; letter-spacing: -.03em; }
.checks { display: flex; gap: 3px; height: 6px; margin-block: 10px 12px; }
.checks > span { flex-basis: 0; overflow: hidden; border-radius: 3px; background: #44382d; }
.checks > span > span { display: block; height: 100%; background: var(--accent); transition: width .3s; }
dl > div { display: flex; justify-content: space-between; gap: 12px; padding-block: 2px; font-size: 13.5px; }
dt { color: var(--muted); }
dd { color: var(--ink); font-variant-numeric: tabular-nums; }
.platforms { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.platforms li { display: flex; align-items: center; justify-content: center; gap: 5px; min-height: 34px; border: 1px solid var(--edge); border-radius: 9px; color: var(--ink); background: #1f1a15; font-size: 13px; font-weight: 540; }
.platforms svg { color: var(--accent); }
.platforms .off { border-style: dashed; color: #968a7e; background: none; text-decoration: line-through; }
.note { margin-top: 9px; }
.install { overflow: hidden; border: 1px solid var(--edge); border-radius: 12px; background: #080706; }
.step + .step { border-top: 1px solid var(--line); }
.step-head { display: flex; align-items: center; justify-content: space-between; padding: 2px 4px 0 14px; color: var(--muted); }
.step-head p { display: flex; align-items: center; gap: 7px; font-size: 12.5px; font-weight: 540; }
.step button { display: inline-flex; align-items: center; justify-content: flex-end; gap: 6px; min-height: 40px; padding-inline: 10px; border-radius: 8px; color: var(--muted); font-size: 12.5px; font-weight: 560; }
.step button:hover { color: var(--ink); }
.step code { display: block; padding: 0 12px 14px calc(14px + 2ch); color: var(--ink); font-family: ui-monospace, Consolas, Menlo, monospace; font-size: 12px; line-height: 1.7; text-indent: -2ch; white-space: pre-wrap; overflow-wrap: break-word; }
.step .command::before { color: #968a7e; content: '$ '; }
.step .word { color: #e6bd94; }
.step .text { color: #c9e3c4; }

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
  .row-downloads { display: none; }
  .row-score { width: 70px; }
  .details { padding: 16px 14px; }
}
@media (max-width: 360px) {
  .row-score { display: none; }
  .step code { padding-right: 4px; }
}
@media (prefers-reduced-motion: reduce) { .checks span, .list button { transition: none; } }
</style>
