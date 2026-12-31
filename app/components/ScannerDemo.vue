<script setup lang="ts">
import { ArrowUpRight, Check, Copy, ImagePlus, Keyboard, Package, ScanLine, X, Zap } from '@lucide/vue'

defineProps<{ label?: string, description?: string, url: string }>()

const repository = 'https://github.com/panhanheb/package_scan'
const command = 'flutter pub add mobileapp_scanner material_ui'
const { data: releases } = await useFetch('/api/packages', { key: 'team-packages' })
const release = computed(() => releases.value?.mobileapp_scanner)

// Names, sizes and defaults follow the package, so the code works as shown.
const screens = [
  { id: 'scanner', label: 'Full screen', widget: 'FlexibleScanner', title: 'Scan a code', hint: 'Align a code within the frame', code: scannerCodes.qr },
  { id: 'card', label: 'Card', widget: 'ScannerCardScreen', title: 'Scan', hint: '', code: scannerCodes.qr },
  { id: 'capture', label: 'Capture', widget: 'ScannerCaptureScreen', title: 'Scan a product', hint: 'Fit the code in the frame, then tap the button', code: scannerCodes.barcode },
]
const colors = [
  { name: 'Violet', hex: '#A896FF' }, { name: 'Mint', hex: '#5BE0B3' }, { name: 'Amber', hex: '#FFC453' }, { name: 'White', hex: '#FFFFFF' },
]
const animations = [
  { label: 'Laser', style: 'verticalLaser' }, { label: 'Sweep', style: 'gradientSweep' },
  { label: 'Corners', style: 'cornerPulse' }, { label: 'Off', style: '' },
]
const id = useId()
const selected = ref(0)
const screen = computed(() => screens[selected.value]!)
const color = shallowRef(colors[0]!)
const animation = shallowRef(animations[0]!)
const flash = ref(false)
const state = ref<'ready' | 'scanning' | 'found'>('ready')
let timer: ReturnType<typeof setTimeout> | undefined

function scan() {
  clearTimeout(timer)
  if (state.value === 'found') {
    state.value = 'ready'
    return
  }
  state.value = 'scanning'
  timer = setTimeout(() => { state.value = 'found' }, 1200)
}
watch(selected, () => {
  clearTimeout(timer)
  state.value = 'ready'
  flash.value = false
})
onBeforeUnmount(() => clearTimeout(timer))

const dart = computed(() => {
  const { widget, title } = screen.value
  const value = `Color(0xFF${color.value.hex.slice(1)})`
  const motion = animation.value.style
    ? ['animation: ScannerAnimationConfig(', '  enabled: true,', `  style: ScannerAnimationStyle.${animation.value.style},`, `  color: ${value},`, '),']
    // Only the capture screen animates by default, so only there it has to be turned off.
    : widget === 'ScannerCaptureScreen' ? ['animation: ScannerAnimationConfig(),'] : []
  const [config, overlay] = {
    FlexibleScanner: ['ScannerConfig(', 'ScannerOverlayConfig('],
    ScannerCardScreen: ['ScannerConfig(', 'ScannerCardScreen.defaultOverlay.copyWith('],
    ScannerCaptureScreen: ['ScannerCaptureScreen.defaultConfig.copyWith(', 'ScannerCaptureScreen.defaultOverlay.copyWith('],
  }[widget]!
  return [
    `final config = ${config}`, `  overlay: ${overlay}`,
    ...[`borderColor: ${value},`, ...motion].map(line => `    ${line}`),
    '  ),', ');', '', `${widget}(title: '${title}', config: config)`,
  ]
})

const commandText = useTemplateRef('commandText')
const copyState = ref<'ready' | 'copied' | 'manual'>('ready')
async function copyCommand() {
  try {
    await navigator.clipboard.writeText(command)
    copyState.value = 'copied'
  }
  catch {
    if (!commandText.value) return
    window.getSelection()?.selectAllChildren(commandText.value)
    copyState.value = 'manual'
  }
}
</script>

<template>
  <div class="scanner-demo" :style="{ '--tone': color.hex }">
    <div class="copy">
      <p class="tag"><Package :size="16" aria-hidden="true" /> <span>{{ url.slice(8) }}</span></p>
      <h3>{{ label }}</h3>
      <p>{{ description }}</p>
      <ul class="facts" aria-label="Package details">
        <li v-if="release?.version">Version {{ release.version }}</li>
        <li v-if="release?.points && release.maxPoints">{{ release.points }}/{{ release.maxPoints }} pub points</li>
        <li>Android, iOS, macOS and web</li>
      </ul>

      <div class="controls">
        <div class="tabs" role="tablist" aria-label="Scanner screen" @keydown="moveTab">
          <button
            v-for="(item, i) in screens" :id="`${id}-${item.id}`" :key="item.id" type="button" role="tab"
            :aria-selected="i === selected" :aria-controls="`${id}-phone`" :tabindex="i === selected ? 0 : -1" @click="selected = i"
          >{{ item.label }}</button>
        </div>
        <div class="options">
          <fieldset>
            <legend>Frame color</legend>
            <button
              v-for="item in colors" :key="item.hex" type="button" class="swatch" :style="{ '--swatch': item.hex }"
              :aria-label="item.name" :title="item.name" :aria-pressed="color === item" @click="color = item"
            />
          </fieldset>
          <fieldset>
            <legend>Animation</legend>
            <button
              v-for="item in animations" :key="item.label" type="button" class="choice"
              :aria-pressed="animation === item" @click="animation = item"
            >{{ item.label }}</button>
          </fieldset>
        </div>
      </div>
    </div>

    <div class="code">
      <pre tabindex="0" aria-label="Dart code for this scanner"><code><template v-for="(line, i) in dart" :key="i"><span v-for="(token, n) in highlight(line)" :key="n" :class="token.kind">{{ token.text }}</span>{{ '\n' }}</template></code></pre>

      <div class="install">
        <code ref="commandText">{{ command }}</code>
        <button type="button" @click="copyCommand">
          <component :is="copyState === 'copied' ? Check : Copy" :size="15" aria-hidden="true" /> {{ copyState === 'copied' ? 'Copied' : 'Copy' }}
        </button>
      </div>
      <p role="status" class="note">{{ copyState === 'manual' ? 'Clipboard access is blocked. Copy the selected text manually.' : '' }}</p>
      <div class="links">
        <a class="main" :href="url" target="_blank" rel="noopener">View on pub.dev <ArrowUpRight :size="16" aria-hidden="true" /></a>
        <NuxtLink :to="githubPage(repository)">Repository <ArrowUpRight :size="16" aria-hidden="true" /></NuxtLink>
      </div>
    </div>

    <div class="stage">
      <div :id="`${id}-phone`" class="phone" role="tabpanel" :aria-labelledby="`${id}-${screen.id}`">
        <div class="screen" :class="[screen.id, state, { flash }]">
          <div class="camera">
            <div class="scene" aria-hidden="true">
              <svg v-if="screen.id === 'capture'" class="bag" viewBox="0 0 160 280">
                <defs><linearGradient :id="`${id}-bag`"><stop stop-color="#164a43" /><stop offset=".35" stop-color="#2c7b6e" /><stop offset="1" stop-color="#113a36" /></linearGradient></defs>
                <path :fill="`url(#${id}-bag)`" d="M15 0h130c1 34 5 60 15 84l-4 180q-1 16-16 16H20q-15 0-16-16L0 84C10 60 14 34 15 0Z" />
                <path fill="#0000002e" d="M15 0h130l1 19H14z" />
              </svg>
            </div>
            <div class="frame">
              <div class="label" :class="screen.id">
                <template v-if="screen.id === 'capture'"><b>HOUSE BLEND</b><small>Whole bean coffee</small></template>
                <svg :viewBox="`0 0 ${screen.code.width} ${screen.code.height}`" preserveAspectRatio="none" shape-rendering="crispEdges" role="img" :aria-label="`Example ${screen.code.type}`"><path :d="screen.code.path" /></svg>
                <small v-if="screen.id === 'capture'">5 901234 123457</small>
              </div>
              <i v-for="corner in 4" :key="corner" class="corner" :class="{ pulse: animation.style === 'cornerPulse' }" />
              <i v-if="animation.style && animation.style !== 'cornerPulse'" class="beam" :class="animation.style" />
            </div>
            <div class="top" :class="{ controls: screen.id === 'capture' }">
              <button v-if="screen.id === 'capture'" type="button" class="flash-switch" :aria-pressed="flash" aria-label="Flash" @click="flash = !flash">
                <Zap :size="13" fill="currentColor" aria-hidden="true" /><span :class="{ on: flash }">On</span><span :class="{ on: !flash }">Off</span>
              </button>
              <strong v-else>{{ screen.title }}</strong>
              <span class="close" aria-hidden="true"><X :size="17" /></span>
            </div>
            <p v-if="screen.id === 'scanner'" class="hint">{{ screen.hint }}</p>
          </div>
          <div v-if="screen.id === 'card'" class="bar">
            <button type="button" :aria-pressed="flash" @click="flash = !flash"><i><Zap :size="18" aria-hidden="true" /></i>Flash</button>
            <span aria-hidden="true"><i><ImagePlus :size="18" /></i>Upload</span>
          </div>
          <div v-if="screen.id === 'capture'" class="shutter-area">
            <strong>{{ screen.title }}</strong>
            <p>{{ screen.hint }}</p>
            <div>
              <span aria-hidden="true"><i><ImagePlus :size="16" /></i>Import</span>
              <button type="button" class="shutter" aria-label="Scan the code" :disabled="state !== 'ready'" @click="scan" />
              <span aria-hidden="true"><i><Keyboard :size="16" /></i>Enter code</span>
            </div>
          </div>
          <Transition name="sheet">
            <div v-if="state === 'found'" class="result">
              <i><Check :size="18" aria-hidden="true" /></i>
              <div>
                <strong>{{ screen.code.type }}</strong>
                <span>{{ screen.code.value.replace('https://', '') }}</span>
              </div>
            </div>
          </Transition>
        </div>
      </div>
      <button type="button" class="scan" :disabled="state === 'scanning'" @click="scan">
        <ScanLine :size="17" aria-hidden="true" /> {{ { ready: 'Try a scan', scanning: 'Scanning…', found: 'Scan again' }[state] }}
      </button>
      <p class="sr-only" role="status">{{ state === 'found' ? `Found ${screen.code.type}: ${screen.code.value}` : '' }}</p>
      <p class="note">A demo in your browser. It doesn’t use your camera.</p>
    </div>
  </div>
</template>

<style scoped>
h3, p, ul, pre, fieldset { margin: 0; }
ul { padding: 0; list-style: none; }
h3 { color: var(--ink); font-weight: 660; line-height: 1.2; }
@media screen {
  .scanner-demo { display: grid; grid-template-columns: minmax(0, 1fr) minmax(300px, 37%); grid-template-rows: auto 1fr; overflow: hidden; border: 1px solid var(--line); border-radius: var(--radius); background: var(--card); }
  .copy, .code { min-width: 0; padding: clamp(24px, 3vw, 44px); }
  .copy { padding-bottom: 0; }
  .code { padding-top: 18px; }
  .tag { display: flex; align-items: center; gap: 8px; color: var(--accent); font-size: 14px; font-weight: 600; }
  .tag span { min-width: 0; overflow-wrap: anywhere; }
  .tag svg { flex: none; }
  h3 { margin: 16px 0 8px; font-size: clamp(23px, 1.9vw, 27px); letter-spacing: -.025em; }
  h3 + p { max-width: 54ch; text-wrap: pretty; }
  .facts { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 16px; }
  .facts li { padding: 3px 11px; border: 1px solid var(--edge); border-radius: 20px; color: #dedfe5; font-size: 13px; }

  .controls { display: grid; gap: 16px; margin-top: 26px; }
  .tabs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px; padding: 4px; border-radius: 13px; background: #0b0b10; }
  .tabs button, .choice { min-height: 44px; padding: 0 10px; border-radius: 10px; color: #b4b7c7; }
  .tabs button:hover, .choice:hover { color: white; background: #1c1c2a; }
  .tabs [aria-selected='true'], .tabs [aria-selected='true']:hover { color: #17122e; background: var(--accent); }
  .options { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 14px 20px; }
  fieldset { display: flex; flex-wrap: wrap; gap: 2px; min-width: 0; padding: 0; border: 0; }
  legend { padding: 0; color: #9c9fb3; font-size: 13px; }
  .swatch { width: 44px; height: 44px; margin-left: -6px; border-radius: 50%; }
  .swatch + .swatch { margin-left: -4px; }
  .swatch::before { content: ''; width: 24px; height: 24px; border: 3px solid var(--card); border-radius: 50%; background: var(--swatch); box-shadow: 0 0 0 1.5px #55556c; }
  .swatch[aria-pressed='true']::before { box-shadow: 0 0 0 2.5px var(--swatch); }
  .choice[aria-pressed='true'] { color: white; background: #262538; }

  pre { min-height: 254px; padding: 15px 17px; overflow-x: auto; border-radius: 12px; background: #0b0b10; color: #d3cfe4; font-size: 12.5px; line-height: 1.55; scrollbar-width: thin; }
  code { font-family: ui-monospace, 'Cascadia Code', Consolas, Menlo, monospace; }
  .keyword { color: #c0b2ff; }
  .type { color: #9fd3ff; }
  .call { color: #f3d9ff; }
  .string { color: #a8e6c1; }
  .install { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 10px; padding: 4px 4px 4px 17px; border: 1px solid var(--line); border-radius: 12px; }
  .install code { min-width: 0; color: #dedfe5; font-size: 12.5px; line-height: 1.5; overflow-wrap: anywhere; }
  .install button { flex: none; min-height: 44px; padding: 0 14px; border-radius: 9px; color: white; }
  .install button:hover { background: #1c1c2a; }
  .links { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px; }
  .links a { min-height: 44px; padding: 0 16px; border-radius: 10px; color: white; background: #14141d; box-shadow: inset 0 0 0 1px var(--edge); }
  .links a:hover { background: #1c1c2a; box-shadow: inset 0 0 0 1px #6a6a85; }
  .links .main { color: #14141d; background: #f4f4f8; box-shadow: none; }
  .links .main:hover { background: #dedfe5; box-shadow: none; }

  .stage { grid-area: 1 / 2 / span 2; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 32px 20px 24px; border-left: 1px solid var(--line); background: radial-gradient(90% 60% at 70% 0, #a896ff29, transparent), #0e0e16; }
  .stage button:focus-visible, .scanner-demo :is(.copy, .code) :focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
  .note { color: #9c9fb3; font-size: 13px; text-align: center; }
  .code .note:empty { display: none; }
  .code .note { margin-top: 8px; text-align: left; }
  .scan { min-width: 150px; min-height: 44px; padding: 0 20px; border-radius: 22px; color: #17122e; background: var(--accent); }
  .scan:hover { background: #bdafff; }
  .scan:disabled { opacity: .75; cursor: default; }

  /* The phone is always lit the same way, whatever the page looks like. */
  .phone { width: 264px; padding: 7px; border-radius: 42px; background: #08080c; box-shadow: 0 0 0 1.5px #4b4b5c, 0 28px 50px -14px #000c; }
  .screen { position: relative; display: flex; flex-direction: column; height: 520px; overflow: hidden; border-radius: 35px; color: white; background: black; }
  .camera { position: relative; flex: 1; min-height: 0; overflow: hidden; background: #56606b; }
  .card .camera { border-radius: 0 0 24px 24px; }
  .scene { position: absolute; inset: 0; transition: filter .3s; filter: brightness(.82); background: radial-gradient(60% 30% at 85% 12%, #dfe5e0, transparent), radial-gradient(70% 45% at 15% 30%, #46535d, transparent), linear-gradient(#7c888f 62%, #a78661 64%, #7a5c40); }
  .flash .scene, .flash .label { filter: brightness(1.12); }
  .bag { position: absolute; left: 50%; top: 74px; width: 158px; transform: translateX(-50%); }

  .frame { position: absolute; left: 50%; top: 50%; display: grid; place-items: center; width: 186px; height: 146px; transform: translate(-50%, -50%); }
  .scanner .frame { border-radius: 14px; box-shadow: 0 0 0 400px #0009; }
  .card .frame { top: 56%; width: 166px; height: 166px; }
  .capture .frame { top: 188px; width: 176px; height: 176px; }
  .label { display: grid; justify-items: center; padding: 9px; border-radius: 7px; color: #17211f; background: #fbf8f0; box-shadow: 0 5px 16px #0005; transform: rotate(-3deg); transition: transform .5s cubic-bezier(.2, .8, .2, 1); }
  .label svg { display: block; width: 96px; height: 96px; }
  .label.capture { gap: 2px; padding: 11px 12px 7px; transform: none; }
  .label.capture svg { width: 95px; height: 50px; margin-block: 5px 2px; }
  .label b { font-size: 12.5px; font-weight: 750; line-height: 1.2; }
  .label small { font-size: 10px; line-height: 1.2; }
  .found .label, .scanning .label { transform: none; }

  .corner { position: absolute; width: 30px; height: 30px; border: solid var(--tone); border-width: 3px 0 0 3px; border-radius: 15px 0 0; transition: border-color .2s, inset .35s cubic-bezier(.2, .8, .2, 1); }
  .corner:nth-of-type(1) { left: 0; top: 0; }
  .corner:nth-of-type(2) { right: 0; top: 0; rotate: 90deg; }
  .corner:nth-of-type(3) { right: 0; bottom: 0; rotate: 180deg; }
  .corner:nth-of-type(4) { left: 0; bottom: 0; rotate: 270deg; }
  .found .corner { border-color: #4ade80; }
  .pulse { animation: pulse 1.6s ease-in-out infinite; }
  .beam { position: absolute; inset-inline: 2px; top: 0; height: 100%; pointer-events: none; animation: travel 1.6s ease-in-out infinite alternate; }
  .beam::before { content: ''; position: absolute; inset-inline: 0; }
  .verticalLaser::before { top: -1px; height: 2px; background: var(--tone); }
  .gradientSweep::before { top: -18px; height: 36px; background: linear-gradient(transparent, color-mix(in srgb, var(--tone) 60%, transparent), transparent); }
  .scanning :is(.beam, .pulse) { animation-duration: .6s; }
  .found :is(.beam, .pulse) { animation: none; }
  .found .beam { opacity: 0; }

  .top { position: absolute; inset: 0 0 auto; display: grid; place-items: center; height: 74px; padding: 18px 12px 0; }
  .top::before { content: ''; position: absolute; inset: 0; background: linear-gradient(#0009, transparent); }
  .top > * { position: relative; }
  .top strong { color: white; font-size: 14.5px; font-weight: 620; }
  .close { position: absolute; right: 12px; top: 31px; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; }
  .top.controls { display: flex; justify-content: space-between; margin: 0; }
  .top.controls .close { position: relative; right: auto; top: auto; background: #0006; }
  .flash-switch { gap: 3px; min-height: 36px; padding: 4px 5px 4px 11px; border-radius: 18px; color: white; background: #0007; font-size: 12px; }
  .flash-switch span { min-width: 34px; padding: 5px 0; border-radius: 14px; text-align: center; }
  .flash-switch .on { color: #111; background: white; }
  .hint { position: absolute; inset: auto 20px 92px; color: white; font-size: 13px; line-height: 1.4; text-align: center; }
  .bar { display: grid; grid-template-columns: 1fr 1fr; padding: 14px 24px 20px; }
  .bar > *, .shutter-area div > span { display: flex; flex-direction: column; align-items: center; gap: 5px; min-height: 0; color: white; font-size: 12px; font-weight: 560; }
  .bar i, .shutter-area i { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: #262626; }
  .bar [aria-pressed='true'] i { color: #111; background: white; }
  .shutter-area { position: absolute; inset: auto 0 0; padding: 40px 14px 18px; background: linear-gradient(transparent, #1d150ee0 45%); text-align: center; }
  .shutter-area strong { color: white; font-size: 14.5px; font-weight: 660; }
  .shutter-area p { font-size: 12px; line-height: 1.4; }
  .shutter-area div { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; margin-top: 12px; }
  .shutter-area i { width: 34px; height: 34px; background: #0006; }
  .shutter { width: 58px; height: 58px; border: 3px solid white; border-radius: 50%; background: white content-box; padding: 3px; transition: scale .15s; }
  .shutter:active, .scanning .shutter { scale: .9; }
  .shutter:disabled { cursor: default; }
  .result { position: absolute; inset: auto 10px 10px; display: flex; align-items: center; gap: 12px; padding: 14px; border-radius: 25px; color: #17171d; background: white; box-shadow: 0 10px 30px #0007; }
  .result > i { flex: none; display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; color: white; background: #15803d; }
  .result div { min-width: 0; }
  .result strong, .result span { display: block; color: inherit; font-size: 13.5px; line-height: 1.35; overflow-wrap: anywhere; }
  .result span { color: #55555f; font-size: 12.5px; }
  .sheet-enter-active, .sheet-leave-active { transition: transform .35s cubic-bezier(.2, .8, .2, 1), opacity .2s; }
  .sheet-enter-from, .sheet-leave-to { opacity: 0; transform: translateY(40px); }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
}
@keyframes travel { from { transform: none; } to { transform: translateY(100%); } }
@keyframes pulse { 50% { opacity: .35; } }
@media screen and (max-width: 940px) {
  .scanner-demo { grid-template-columns: minmax(0, 1fr); }
  .stage { grid-area: 2 / 1; margin-top: 22px; border: 0; border-block: 1px solid var(--line); }
  .code { padding-top: 24px; }
}
@media screen and (max-width: 700px) {
  .copy, .code { padding-inline: 20px; }
  .tabs button { padding: 0 4px; font-size: 13px; }
  pre { font-size: 11.5px; }
}
@media (prefers-reduced-motion: reduce) {
  .beam, .pulse { animation: none !important; }
  .verticalLaser { transform: translateY(50%); }
  .gradientSweep { transform: translateY(50%); }
  .label, .corner, .sheet-enter-active, .sheet-leave-active { transition: none !important; }
}
@media print {
  .facts, .controls, .code, .stage, .tag svg { display: none; }
  .copy { display: grid; gap: 3px; }
  .tag { order: 3; color: var(--accent); }
  h3 { font-size: 10pt; }
}
</style>
