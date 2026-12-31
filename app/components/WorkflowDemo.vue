<script setup lang="ts">
import { ArrowRight, Bot, CircleAlert, Inbox, RotateCw } from '@lucide/vue'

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
    <p class="intro">{{ intro }}</p>
    <div class="panel">
      <div class="bar">
        <span class="tile" aria-hidden="true"><Bot :size="19" /></span>
        <p><strong>Agent workflows</strong> <span>Pick one to try its sample app</span></p>
        <span class="count"><strong>{{ workflows.length }}</strong> workflows</span>
      </div>

      <div class="main">
        <div class="tabs" role="tablist" aria-label="Workflows" aria-orientation="vertical" @keydown="moveTab">
          <button
            v-for="(item, i) in workflows" :id="`${id}-${i}`" :key="item.id" type="button" role="tab"
            :aria-selected="i === selected" :aria-controls="`${id}-panel`" :tabindex="i === selected ? 0 : -1" @click="pick(i)"
          >
            <span class="tile"><component :is="item.icon" :size="18" aria-hidden="true" /></span>
            <span class="tab-text"><strong>{{ item.label }}</strong> <span>{{ item.description }}</span></span>
          </button>
        </div>

        <div :id="`${id}-panel`" class="result" role="tabpanel" :aria-labelledby="`${id}-${selected}`" :style="{ '--tone': tone }">
          <div class="stage">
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
          </div>

          <div class="about">
            <div class="title">
              <span class="tile" aria-hidden="true"><component :is="workflow.icon" :size="19" /></span>
              <div><h3>{{ workflow.label }}</h3><p>Sample app: {{ workflow.screen }}</p></div>
            </div>
            <p class="description">{{ workflow.description }}</p>
            <div>
              <h4 :id="`${id}-states`">State of the app</h4>
              <div class="states" role="group" :aria-labelledby="`${id}-states`">
                <button v-for="item in states" :key="item" type="button" :aria-pressed="item === state" @click="show(item)">{{ item }}</button>
              </div>
            </div>
            <div>
              <h4>The code for this state</h4>
              <p class="code"><code><span v-for="(token, i) in code" :key="i" :class="token.kind">{{ token.text }}</span></code></p>
            </div>
            <div>
              <h4>A rule the agent follows</h4>
              <p class="rule">{{ workflow.rule }}</p>
            </div>
            <p class="sr-only" role="status">{{ workflow.screen }}: {{ state }}</p>
          </div>
        </div>
      </div>

      <div class="bar foot">
        <p>Each workflow comes with rules an agent can read</p>
        <NuxtLink class="more" :to="`/skills#${workflow.id}`">Read the example rules <ArrowRight :size="16" aria-hidden="true" /></NuxtLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
h3, h4, p, ul { margin: 0; }
ul { padding: 0; list-style: none; }
strong { color: var(--ink); font-weight: 620; }
.intro { max-width: 74ch; margin-bottom: 26px; line-height: 1.7; text-wrap: pretty; }
/* The same panel as the packages and technical skills. */
.panel { --ink: #f8efe5; --muted: #aba096; padding: 4px; border: 1px solid var(--line); border-radius: 20px; background: #12100e; font-size: 14px; line-height: 1.45; }
.bar { display: flex; align-items: center; flex-wrap: wrap; gap: 10px 13px; padding: 12px 16px; }
.bar p { flex: 1; min-width: 0; color: var(--muted); }
.bar p > * { display: block; }
.bar p strong { font-size: 16px; }
.count { padding: 7px 13px; border: 1px solid var(--edge); border-radius: 10px; color: var(--muted); background: #1f1a15; }
.tile { display: grid; flex: none; place-items: center; width: 38px; height: 38px; border: 1px solid var(--edge); border-radius: 10px; color: #e6bd94; background: #1f1a15; }
.main { display: grid; grid-template-columns: 318px minmax(0, 1fr); gap: 4px; }
.result { display: grid; grid-template-columns: minmax(0, 1fr) 330px; gap: 4px; min-width: 0; }
.tabs, .stage, .about { min-width: 0; border: 1px solid var(--line); border-radius: 14px; background: #0a0909; }
.tabs { display: grid; grid-auto-rows: 1fr; gap: 6px; padding: 12px; }
.tabs button { justify-content: flex-start; gap: 12px; min-height: 58px; padding: 8px 12px 8px 9px; border: 1px solid var(--line); border-radius: 12px; color: var(--muted); background: #100e0c; box-shadow: none; text-align: left; white-space: normal; transition: background-color .18s, border-color .18s; }
.tabs button:hover { border-color: var(--edge); background: #1a1612; }
.tabs [aria-selected='true'], .tabs [aria-selected='true']:hover { border-color: #92704f; background: #251b12; }
.tab-text { min-width: 0; font-size: 13px; font-weight: 450; line-height: 1.4; }
.tab-text > * { display: block; }
.tab-text strong { font-size: 15px; }
.stage { --soft: color-mix(in srgb, var(--tone) 15%, white); display: grid; place-items: center; padding: 26px 14px; background: radial-gradient(ellipse 80% 60% at 50% 45%, #2a1f15, #0a0909); }
.phone { width: 288px; margin-inline: auto; padding: 8px; border-radius: 44px; background: #0a0a0e; box-shadow: 0 0 0 1.5px #6b5b4c, 0 28px 50px -14px #0009; }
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

.about { display: flex; flex-direction: column; gap: 22px; padding: 18px; }
.title { display: flex; align-items: center; gap: 12px; }
.title p { color: var(--muted); font-size: 13px; }
.about h3 { color: var(--ink); font-size: 16.5px; font-weight: 620; line-height: 1.3; }
.about h4 { margin-bottom: 9px; color: var(--ink); font-size: 14px; font-weight: 620; }
.description { display: none; }
.states { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 3px; padding: 3px; border: 1px solid var(--edge); border-radius: 12px; }
.states button { min-height: 42px; border-radius: 8px; color: var(--muted); background: none; box-shadow: none; font-size: 14px; font-weight: 560; }
.states button:hover { color: var(--ink); }
.states [aria-pressed='true'] { color: var(--ink); background: #3a2a1b; }
.code { min-height: 62px; padding: 12px; border-radius: 11px; color: #e6ddd3; background: #080706; font-size: 12.5px; font-weight: 400; line-height: 1.5; }
.code code { font-family: ui-monospace, 'Cascadia Code', Consolas, Menlo, monospace; overflow-wrap: anywhere; }
.rule { min-height: 5.9em; padding: 12px 14px; border: 1px solid #5a4431; border-radius: 11px; color: #e6ddd3; background: #1c1510; font-size: 15px; line-height: 1.5; text-wrap: pretty; }
.keyword { color: #e6bd94; }
.type { color: #9fd3ff; }
.call { color: #f2dcc4; }
.more { display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 15px; border-radius: 10px; color: #17120d; background: #f8efe5; font-size: 14px; font-weight: 620; }
.more:hover { background: #ecd3b5; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

@keyframes spin { to { rotate: 1turn; } }
@keyframes shimmer { from { background-position: 100% 0; } to { background-position: 0 0; } }
@media (max-width: 1180px) {
  .main { grid-template-columns: minmax(0, 1fr); }
  .tabs { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .tab-text > span { display: none; }
  .description { display: block; margin-top: -8px; font-size: 15px; line-height: 1.5; }
}
@media (max-width: 800px) { .tabs { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 700px) {
  .result { grid-template-columns: minmax(0, 1fr); }
  .phone { width: min(288px, 100%); }
  .bar { padding-inline: 12px; }
  .foot p { flex-basis: 100%; }
  .more { flex: 1; }
  .tabs { padding: 8px; }
  .tabs button { gap: 9px; padding: 6px; }
  .tab-text strong { font-size: 14px; }
  .about { padding: 16px 14px; }
}
@media (max-width: 380px) {
  .tabs { grid-template-columns: minmax(0, 1fr); }
  .stage { padding-inline: 8px; }
}
@media (prefers-reduced-motion: reduce) {
  .spin, .ghost > i, .ghost b { animation: none; }
  .swap-enter-active, .swap-leave-active { transition: none; }
}
@media print { .demo { display: none; } }
</style>
