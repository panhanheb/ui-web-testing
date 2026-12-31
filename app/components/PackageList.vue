<script setup lang="ts">
import { ArrowUpRight, Bell, CalendarClock, Check, Copy, Layers, MessageSquare, Package, ScanLine, TextCursorInput } from '@lucide/vue'

defineProps<{ photos: Record<string, string | undefined> }>()

const icons: Record<string, typeof Package> = {
  mobileapp_scanner: ScanLine, typed_flavor_config: Layers, typed_fcm_config: Bell,
  dialog_smart: MessageSquare, datetime_smart: CalendarClock, tapform_widget_components: TextCursorInput,
}
const { data: releases } = await useFetch('/api/packages', { key: 'team-packages' })
const items = computed(() => teamPackages.map(item => ({ ...item, ...releases.value?.[item.name], command: `flutter pub add ${item.install ?? item.name}` })))

const copied = ref('')
/** Without clipboard access the command shows as text to select. */
const manual = ref('')
let timer: ReturnType<typeof setTimeout> | undefined
async function copy(name: string, command: string) {
  clearTimeout(timer)
  copied.value = manual.value = ''
  try {
    await navigator.clipboard.writeText(command)
    copied.value = name
    timer = setTimeout(() => { copied.value = '' }, 2400)
  }
  catch { manual.value = name }
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div>
    <ul class="packages">
      <li v-for="item in items" :key="item.name">
        <span class="tile" aria-hidden="true"><component :is="icons[item.name] ?? Package" :size="20" /></span>
        <div class="about">
          <h3>
            <a :href="`https://pub.dev/packages/${item.name}`" target="_blank" rel="noopener"><span><template v-for="(part, i) in item.name.split('_')" :key="i"><template v-if="i">_<wbr></template>{{ part }}</template></span> <ArrowUpRight :size="16" aria-hidden="true" /></a>
          </h3>
          <p>{{ item.summary }}</p>
          <p class="facts">
            <span class="owner"><img v-if="photos[item.owner]" :src="photos[item.owner]" alt="" width="20" height="20" loading="lazy"> {{ item.owner }}</span>
            <span v-if="item.version">Version {{ item.version }}</span>
            <span v-if="item.points && item.maxPoints">{{ item.points }}/{{ item.maxPoints }} pub points</span>
            <span v-if="item.platforms?.length">{{ item.platforms.length === 6 ? 'All platforms' : item.platforms.join(', ') }}</span>
          </p>
          <code v-if="manual === item.name" class="manual">{{ item.command }}</code>
        </div>
        <button type="button" :title="item.command" :aria-label="`Copy install command for ${item.name}`" @click="copy(item.name, item.command)">
          <component :is="copied === item.name ? Check : Copy" :size="15" aria-hidden="true" /> {{ copied === item.name ? 'Copied' : 'Install' }}
        </button>
      </li>
    </ul>
    <p class="sr-only" role="status">{{ copied ? `Install command for ${copied} copied.` : manual ? 'Clipboard access is blocked. Copy the command shown in the list.' : '' }}</p>
  </div>
</template>

<style scoped>
ul { margin: 0; padding: 0; list-style: none; }
h3, p { margin: 0; }
.packages { overflow: hidden; border: 1px solid var(--line); border-radius: var(--radius); background: var(--card); }
li { position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 18px; padding: 20px clamp(18px, 2.2vw, 28px); transition: background-color .18s; }
li + li { border-top: 1px solid var(--line); }
li:hover { background: #161621; }
.tile { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 12px; color: var(--accent); background: #1e1938; }
h3 { font-size: 17.5px; line-height: 1.3; letter-spacing: -.015em; }
h3 a { display: inline-flex; gap: 6px; color: var(--ink); font-size: inherit; font-weight: 660; white-space: normal; overflow-wrap: anywhere; }
h3 svg { flex: none; color: #8f92a6; }
/* The whole row opens the package. The install button stays above it. */
h3 a::after { content: ''; position: absolute; inset: 0; }
h3 a:focus-visible { outline: none; }
h3 a:focus-visible::after { outline: 3px solid var(--accent); outline-offset: -4px; border-radius: 14px; }
li:hover h3 svg { color: var(--accent); }
.about p { margin-top: 3px; font-size: 15px; line-height: 1.5; text-wrap: pretty; }
.about .facts { display: flex; flex-wrap: wrap; align-items: center; gap: 3px 16px; margin-top: 8px; color: #9c9fb3; font-size: 13px; }
.owner { display: inline-flex; align-items: center; gap: 7px; color: #dedfe5; }
.owner img { border-radius: 50%; }
.manual { position: relative; z-index: 1; display: block; margin-top: 8px; color: #dedfe5; font-family: ui-monospace, Consolas, Menlo, monospace; font-size: 13px; overflow-wrap: anywhere; user-select: all; }
button { position: relative; z-index: 1; min-width: 104px; min-height: 44px; padding: 0 14px; border-radius: 10px; color: white; background: #14141d; box-shadow: inset 0 0 0 1px var(--edge); }
button:hover { background: #1c1c2a; box-shadow: inset 0 0 0 1px #6a6a85; }
button:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (max-width: 700px) {
  li { grid-template-columns: auto minmax(0, 1fr); align-items: start; gap: 12px 14px; padding: 18px; }
  .tile { width: 38px; height: 38px; border-radius: 10px; }
  li button { grid-column: 2; justify-self: start; }
}
</style>
