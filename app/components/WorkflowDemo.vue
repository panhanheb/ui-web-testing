<script setup lang="ts">
import { ArrowRight, CircleAlert, Inbox, RotateCw } from '@lucide/vue'

defineProps<{ intro?: string }>()

const states = ['Loading', 'Success', 'Empty', 'Error'] as const
type State = typeof states[number]

const id = useId()
const selected = ref(0)
const state = ref<State>('Success')
const tab = ref(0)
const tone = ref(workflows[0]?.tone ?? '')
const workflow = computed(() => workflows[selected.value]!)
const list = computed(() => workflow.value.tabs[tab.value])
const code = computed(() => {
  const name = workflow.value.screen
  return highlight({
    Loading: `emit(const ${name}Loading());`,
    Success: `emit(${name}Loaded(${name.toLowerCase()}));`,
    Empty: `emit(const ${name}Empty());`,
    Error: `emit(const ${name}Failure());`,
  }[state.value])
})

let timer: ReturnType<typeof setTimeout> | undefined
function show(next: State) {
  clearTimeout(timer)
  state.value = next
}
function load() {
  show('Loading')
  timer = setTimeout(() => { state.value = 'Success' }, 1100)
}
function pick(index: number) {
  if (index === selected.value) return
  selected.value = index
  tone.value = workflow.value.tone
  tab.value = 0
  load()
}
function openTab(index: number) {
  tab.value = index
  show('Success')
}
const refresh = useTemplateRef('refresh')
function retry() {
  // Retry disappears with the error, so keep the focus in the phone.
  refresh.value?.focus({ preventScroll: true })
  load()
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="demo">
    <div class="choose">
      <p>{{ intro }}</p>
      <div class="tabs" role="tablist" aria-label="Workflows" aria-orientation="vertical" @keydown="moveTab">
        <button
          v-for="(item, i) in workflows" :id="`${id}-${i}`" :key="item.id" type="button" role="tab"
          :aria-selected="i === selected" :aria-controls="`${id}-panel`" :tabindex="i === selected ? 0 : -1" @click="pick(i)"
        >
          <span class="tile"><component :is="item.icon" :size="17" aria-hidden="true" /></span>
          {{ item.label }}
        </button>
      </div>
    </div>

    <div :id="`${id}-panel`" class="stage" role="tabpanel" :aria-labelledby="`${id}-${selected}`" :style="{ '--tone': tone }">
      <div class="phone">
        <div class="screen">
          <div class="status-bar" aria-hidden="true"><span>9:41</span><i /><span class="battery" /></div>
          <div class="app-bar">
            <h3>{{ workflow.screen }}</h3>
            <button ref="refresh" type="button" aria-label="Reload the sample screen" @click="load">
              <RotateCw :size="18" :class="{ spin: state === 'Loading' }" aria-hidden="true" />
            </button>
          </div>
          <div class="body">
            <Transition name="swap" mode="out-in">
              <div v-if="state === 'Loading'" key="loading" class="rows" aria-hidden="true">
                <div v-for="n in 3" :key="n" class="row ghost"><i /><div><b /><b /></div></div>
              </div>
              <ul v-else-if="state === 'Success' && list?.rows" :key="`${workflow.id}-${tab}`" class="rows">
                <li v-for="row in list.rows" :key="row.title + row.detail" class="row">
                  <i><component :is="list.icon" :size="17" aria-hidden="true" /></i>
                  <div><strong>{{ row.title }}</strong><span>{{ row.detail }}</span><em>{{ row.status }}</em></div>
                </li>
              </ul>
              <WorkflowScreen v-else-if="state === 'Success'" :id="workflow.id" :key="workflow.id" v-model:tone="tone" />
              <div v-else-if="state === 'Empty'" key="empty" class="message">
                <i><Inbox :size="26" aria-hidden="true" /></i>
                <strong>Nothing here yet</strong>
                <p>{{ workflow.empty }}</p>
              </div>
              <div v-else key="error" class="message failed">
                <i><CircleAlert :size="26" aria-hidden="true" /></i>
                <strong>Something went wrong</strong>
                <p>{{ workflow.error }}</p>
                <button type="button" @click="retry">Try again</button>
              </div>
            </Transition>
          </div>
          <div class="menu" role="group" :aria-label="`Menu of the ${workflow.screen} app`">
            <button v-for="(item, i) in workflow.tabs" :key="item.label" type="button" :aria-pressed="i === tab" @click="openTab(i)">
              <span><component :is="item.icon" :size="19" aria-hidden="true" /></span>{{ item.label }}
            </button>
          </div>
        </div>
      </div>

      <div class="about">
        <h3>{{ workflow.label }}</h3>
        <p>{{ workflow.description }}</p>
        <div class="states" role="group" aria-label="State of the sample screen">
          <button v-for="item in states" :key="item" type="button" :aria-pressed="item === state" @click="show(item)">{{ item }}</button>
        </div>
        <p class="code"><code><span v-for="(token, i) in code" :key="i" :class="token.kind">{{ token.text }}</span></code></p>
        <h4>A rule the agent follows</h4>
        <p class="rule">{{ workflow.rule }}</p>
        <NuxtLink class="more" :to="`/skills#${workflow.id}`">Read the example rules <ArrowRight :size="16" aria-hidden="true" /></NuxtLink>
        <p class="sr-only" role="status">{{ workflow.screen }}: {{ state }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
h3, h4, p, ul { margin: 0; }
ul { padding: 0; list-style: none; }
.demo { display: grid; grid-template-columns: minmax(0, 37fr) minmax(0, 63fr); gap: clamp(24px, 3.4vw, 44px); }
.choose { display: flex; flex-direction: column; justify-content: space-between; gap: 26px; }
.choose > p { line-height: 1.7; text-wrap: pretty; }
.tabs { display: grid; gap: 4px; }
.tabs button { justify-content: flex-start; gap: 13px; min-height: 52px; padding: 7px 14px 7px 8px; border-radius: 14px; color: #b4b7c7; font-size: 15.5px; line-height: 1.25; text-align: left; white-space: normal; }
.tabs button:hover { color: white; background: #14141d; }
.tile { flex: none; display: grid; place-items: center; width: 36px; height: 36px; border-radius: 10px; background: #1a1a24; transition: background-color .18s, color .18s; }
.tabs [aria-selected='true'] { color: white; background: #1c1930; }
[aria-selected='true'] .tile { color: #17122e; background: var(--accent); }

.stage {
  --soft: color-mix(in srgb, var(--tone) 15%, white);
  display: grid;
  grid-template-columns: 288px minmax(0, 1fr);
  align-items: center;
  gap: clamp(22px, 2.8vw, 38px);
  min-width: 0;
  padding: 34px clamp(20px, 2.6vw, 34px);
  border-radius: 26px;
  background:
    radial-gradient(80% 80% at 6% 4%, color-mix(in srgb, var(--tone) 75%, #1b1830), transparent),
    radial-gradient(70% 80% at 100% 100%, color-mix(in srgb, var(--tone) 45%, #2a2138), transparent),
    #1b1830;
}
.phone { width: 288px; margin-inline: auto; padding: 8px; border-radius: 44px; background: #0a0a0e; box-shadow: 0 0 0 1.5px #55506e, 0 28px 50px -14px #0009; }
.screen { display: flex; flex-direction: column; height: 584px; overflow: hidden; border-radius: 36px; color: #1d1a2b; background: linear-gradient(color-mix(in srgb, var(--tone) 13%, white), #fbfaff 45%); }
.status-bar { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; padding: 11px 24px 0; font-size: 12.5px; font-weight: 660; }
.status-bar i { width: 74px; height: 21px; border-radius: 11px; background: #0a0a0e; }
.battery { justify-self: end; width: 21px; height: 10px; border: 1.5px solid; border-radius: 3px; background: linear-gradient(currentcolor 0 0) 1px / 13px 5px no-repeat; }
.app-bar { display: flex; align-items: center; justify-content: space-between; padding: 10px 12px 6px 20px; }
.app-bar h3 { color: inherit; font-size: 25px; font-weight: 680; line-height: 1.2; letter-spacing: -.03em; }
.app-bar button { width: 44px; height: 44px; border-radius: 50%; color: var(--tone); }
.app-bar button:hover { background: var(--soft); }
.spin { animation: spin .9s linear infinite; }
.body { flex: 1; display: grid; min-height: 0; padding: 4px 14px 14px; overflow: hidden; }
.menu { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); padding: 7px 8px 12px; border-top: 1px solid #e8e5ef; background: white; }
.menu button { flex-direction: column; gap: 2px; min-height: 48px; border-radius: 12px; color: #5d596d; font-size: 12px; }
.menu span { display: grid; place-items: center; width: 52px; height: 27px; border-radius: 14px; transition: background-color .2s; }
.menu button:hover { color: #1d1a2b; }
.menu [aria-pressed='true'] { color: var(--tone); }
.menu [aria-pressed='true'] span { background: var(--soft); }
.rows { display: grid; align-content: start; gap: 10px; }
.row { display: flex; gap: 12px; min-height: 100px; padding: 14px; border-radius: 20px; background: white; box-shadow: 0 1px 2px #2c1e6614, 0 6px 16px #2c1e660d; }
.row > i { flex: none; display: grid; place-items: center; width: 38px; height: 38px; border-radius: 12px; color: var(--tone); background: var(--soft); }
.row > div { display: grid; justify-items: start; align-content: start; min-width: 0; }
.row strong { color: inherit; font-size: 14.5px; font-weight: 660; line-height: 1.3; overflow-wrap: anywhere; }
.row span { color: #5d596d; font-size: 13px; line-height: 1.4; }
.row em { margin-top: 7px; padding: 2px 10px; border-radius: 11px; color: var(--tone); background: var(--soft); font-size: 12px; font-style: normal; font-weight: 620; line-height: 1.5; }
.ghost > i, .ghost b { background: linear-gradient(100deg, #ebe7f5 35%, #f8f6fd 50%, #ebe7f5 65%) 0 / 300% 100%; animation: shimmer 1.3s linear infinite; }
.ghost > div { flex: 1; gap: 10px; padding-top: 3px; }
.ghost b { width: 75%; height: 12px; border-radius: 6px; }
.ghost b + b { width: 95%; }
.message { display: grid; justify-items: center; align-content: center; gap: 6px; padding: 0 14px 40px; text-align: center; }
.message i { display: grid; place-items: center; width: 64px; height: 64px; margin-bottom: 10px; border-radius: 22px; color: var(--tone); background: var(--soft); }
.message strong { color: inherit; font-size: 17px; font-weight: 670; }
.message p { color: #625e74; font-size: 14px; line-height: 1.45; text-wrap: balance; }
.failed i { color: #a92d38; background: #ffe0e0; }
.message button { min-height: 44px; margin-top: 12px; padding: 0 22px; border-radius: 22px; color: white; background: var(--tone); }
.message button:hover { background: color-mix(in srgb, var(--tone) 85%, black); }
.swap-enter-active, .swap-leave-active { transition: opacity .16s; }
.swap-enter-from, .swap-leave-to { opacity: 0; }

.about { min-width: 0; color: #d3cfe4; }
.about h3 { color: white; font-size: 24px; font-weight: 670; line-height: 1.2; letter-spacing: -.025em; }
.about h3 + p { min-height: 3.1em; margin-top: 8px; font-size: 15px; line-height: 1.55; text-wrap: pretty; }
.states { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; margin-top: 20px; padding: 4px; border-radius: 15px; background: #0f0c1f80; }
.states button { min-height: 44px; border-radius: 11px; color: #d3cfe4; }
.states button:hover { color: white; background: #ffffff14; }
.states [aria-pressed='true'], .states [aria-pressed='true']:hover { color: #1d1735; background: white; }
.code { margin-top: 8px; padding: 11px 13px; border-radius: 12px; background: #0f0c1fb0; font-size: 12px; font-weight: 400; line-height: 1.5; }
.code code { font-family: ui-monospace, 'Cascadia Code', Consolas, Menlo, monospace; overflow-wrap: anywhere; }
.keyword { color: #c0b2ff; }
.type { color: #9fd3ff; }
.call { color: #f3d9ff; }
.about h4 { margin-top: 24px; color: white; font-size: 14px; font-weight: 640; }
.rule { min-height: 4.65em; margin-top: 5px; font-size: 15px; line-height: 1.55; text-wrap: pretty; }
.more { min-height: 44px; margin-top: 8px; color: white; text-decoration: underline; text-decoration-color: #ffffff66; text-underline-offset: 5px; }
.more:hover { text-decoration-color: white; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

@keyframes spin { to { rotate: 1turn; } }
@keyframes shimmer { from { background-position: 100% 0; } to { background-position: 0 0; } }
@media (max-width: 1040px) {
  .demo { grid-template-columns: minmax(0, 1fr); }
  .tabs { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 700px) {
  .tabs button { gap: 9px; padding: 6px; font-size: 14px; }
  .stage { grid-template-columns: minmax(0, 1fr); padding: 26px 18px; }
  .phone { width: min(288px, 100%); }
}
@media (max-width: 355px) {
  .tile { display: none; }
  .tabs button { padding-inline: 12px; }
  .stage { padding-inline: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .spin, .ghost > i, .ghost b { animation: none; }
  .swap-enter-active, .swap-leave-active { transition: none; }
}
@media print { .demo { display: none; } }
</style>
