<script setup lang="ts">
import { Check, ChevronDown, Clock, GitMerge, GitPullRequest, House, Store } from '@lucide/vue'

/** The loaded screen of the sample app. Each workflow has its own. */
defineProps<{ id: string }>()
/** The theme color, which the design screen can change. */
const tone = defineModel<string>('tone', { required: true })

const criteria = ref([
  { text: 'Newest order comes first', done: true },
  { text: 'Empty list explains why', done: true },
  { text: 'Errors offer a retry', done: false },
])
const met = computed(() => criteria.value.filter(item => item.done).length)
const approved = ref(false)
watch(met, () => { approved.value = false })

// The courier's way from the shop to the door, in the units of the map drawing.
const route = 'M42 138V96H128V52H226'
const arrived = ref(false)
const items = [{ name: 'Beef burger', photo: 'burger', price: '$4.50' }, { name: 'Fried noodles', photo: 'noodles', price: '$3.00' }]

const layers = [
  { title: 'Presentation', detail: 'Screens and Cubits', files: ['orders_screen.dart', 'orders_cubit.dart'] },
  { title: 'Domain', detail: 'Rules in plain Dart', files: ['order.dart', 'get_orders.dart'] },
  { title: 'Data', detail: 'API and SQLite', files: ['orders_api.dart', 'orders_database.dart'] },
]
const layer = ref(1)

const themes = [
  { name: 'Pink', color: '#b3286b' }, { name: 'Blue', color: '#0b63b8' },
  { name: 'Violet', color: '#5a40c9' }, { name: 'Green', color: '#1a7037' },
]
const rounded = ref(true)

const photos = [{ name: 'Courier', file: 'delivery' }, { name: 'Vegetables', file: 'vegetables' }, { name: 'Noodles', file: 'noodles' }]
const photo = ref(photos[0]!)
const edits = ['Original', 'Crop', 'Gray'] as const
const edit = ref<typeof edits[number]>('Crop')

const reviewed = ref(false)
const merged = ref(false)
const checks = computed(() => [
  { title: 'flutter analyze', detail: 'No issues', done: true },
  { title: 'flutter test', detail: 'All tests passed', done: true },
  { title: 'Review', detail: reviewed.value ? 'Approved' : 'Waiting for you', done: reviewed.value },
])
</script>

<template>
  <div v-if="id === 'requirements-analysis'" class="view">
    <div class="note">
      <small>User story</small>
      <p>As a customer, I want to <mark>follow my order</mark> so that I know when to be home.</p>
    </div>
    <h4>Acceptance criteria <span>{{ met }} of {{ criteria.length }}</span></h4>
    <div class="meter" aria-hidden="true"><i :style="{ width: `${met / criteria.length * 100}%` }" /></div>
    <div class="card list">
      <label v-for="item in criteria" :key="item.text"><input v-model="item.done" type="checkbox"><i><Check :size="14" aria-hidden="true" /></i>{{ item.text }}</label>
    </div>
    <button class="main" type="button" :disabled="met < criteria.length || approved" @click="approved = true">
      {{ approved ? 'Story approved' : met < criteria.length ? 'Meet all criteria to approve' : 'Approve story' }}
    </button>
  </div>

  <div v-else-if="id === 'flutter-development'" class="view track">
    <div class="map" role="img" aria-label="Map with the courier’s route from the shop to your door">
      <svg viewBox="0 0 272 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path class="park" d="M150 74h52v46h-52z" />
        <path class="water" d="M-10 8C40 4 60 30 96 26S150-4 190-10H-10z" />
        <g class="blocks"><path d="M4 106h26v42H4zM56 110h58v36H56zM56 46h58v36H56zM142 134h60v52h-60zM142 6h70v32h-70zM240 66h40v54h-40zM4 46h26v36H4z" /></g>
        <path class="roads" d="M42 -10V200M128 -10V200M226 -10V200M-10 96H290M-10 160H290M-10 52H290" />
        <path class="route" :d="route" />
        <path class="driven" :d="route" pathLength="1" />
        <circle class="pin" cx="42" cy="138" r="13" /><Store :x="35" :y="131" :size="14" color="white" />
        <circle class="pin home" cx="226" cy="52" r="15" /><House :x="218" :y="44" :size="16" color="white" />
        <g class="courier" :style="{ offsetPath: `path('${route}')` }" @animationend="arrived = true">
          <circle r="17" class="halo" /><circle r="10" fill="white" /><circle r="6.5" class="dot" />
        </g>
      </svg>
    </div>
    <div class="sheet">
      <div class="courier-row">
        <img src="/img/phone/delivery.webp" alt="" width="44" height="44">
        <div><strong>{{ arrived ? 'Your courier is here' : 'On the way to you' }}</strong><span>{{ arrived ? 'Meet them at the door' : 'Order 1042, Phnom Penh' }}</span></div>
      </div>
      <ul>
        <li v-for="item in items" :key="item.name"><img :src="`/img/phone/${item.photo}.webp`" alt="" width="36" height="36">{{ item.name }}<b>{{ item.price }}</b></li>
      </ul>
      <p class="total"><strong>Total</strong><strong>$7.50</strong></p>
    </div>
  </div>

  <div v-else-if="id === 'clean-architecture'" class="view layers">
    <div v-for="(item, i) in layers" :key="item.title" :class="{ core: i === 1 }">
      <button type="button" :aria-expanded="layer === i" @click="layer = i">
        <span><strong>{{ item.title }}</strong><span>{{ item.detail }}</span></span>
        <ChevronDown :size="18" aria-hidden="true" />
      </button>
      <ul v-if="layer === i"><li v-for="file in item.files" :key="file">{{ file }}</li></ul>
    </div>
    <p>Presentation and Data both depend on Domain. Tap a layer to see its files.</p>
  </div>

  <div v-else-if="id === 'ui-ux-design'" class="view">
    <div class="swatches" role="group" aria-label="Theme color">
      <button
        v-for="theme in themes" :key="theme.name" type="button" :aria-label="theme.name" :aria-pressed="tone === theme.color"
        :style="{ '--swatch': theme.color }" @click="tone = theme.color"
      ><Check v-if="tone === theme.color" :size="18" aria-hidden="true" /></button>
    </div>
    <label class="card switch">Rounded corners<input v-model="rounded" type="checkbox" role="switch"><i /></label>
    <h4>Preview</h4>
    <div class="card sample" :class="{ square: !rounded }">
      <img src="/img/phone/vegetables.webp" alt="" width="240" height="96">
      <div>
        <strong>Fresh vegetables</strong><span>Delivered this afternoon</span>
        <span class="fake-button">Add to order</span>
      </div>
    </div>
  </div>

  <div v-else-if="id === 'image-processing'" class="view">
    <div class="photo" :data-edit="edit"><img :src="`/img/phone/${photo.file}.webp`" :alt="photo.name" width="240" height="240"><i aria-hidden="true" /></div>
    <div class="edits" role="group" aria-label="Edit">
      <button v-for="item in edits" :key="item" type="button" :aria-pressed="edit === item" @click="edit = item">{{ item }}</button>
    </div>
    <div class="strip" role="group" aria-label="Photo">
      <button v-for="item in photos" :key="item.file" type="button" :aria-label="item.name" :aria-pressed="photo === item" @click="photo = item">
        <img :src="`/img/phone/${item.file}.webp`" alt="" width="60" height="60">
      </button>
    </div>
  </div>

  <div v-else-if="id === 'github-workflows'" class="view">
    <div class="card request">
      <i><component :is="merged ? GitMerge : GitPullRequest" :size="18" aria-hidden="true" /></i>
      <div><strong>Add orders screen</strong><span>{{ merged ? 'Merged into main' : 'feature/orders into main' }}</span></div>
    </div>
    <div class="card diff" role="img" aria-label="Code change: the old list is replaced by an orders screen"><code class="old">- home: OrderList(),</code><code class="new">+ home: OrdersScreen(),</code></div>
    <ol class="timeline">
      <li v-for="check in checks" :key="check.title" :class="{ done: check.done }">
        <i><component :is="check.done ? Check : Clock" :size="15" aria-hidden="true" /></i>
        <div><strong>{{ check.title }}</strong><span>{{ check.detail }}</span></div>
      </li>
    </ol>
    <button class="main" type="button" :disabled="merged" @click="reviewed ? merged = true : reviewed = true">
      {{ merged ? 'Merged' : reviewed ? 'Merge pull request' : 'Approve changes' }}
    </button>
  </div>
</template>

<style scoped>
h4, p, ol, ul { margin: 0; }
ol, ul { padding: 0; list-style: none; }
i { font-style: normal; }
.view { display: grid; align-content: start; gap: 12px; color: #1d1a2b; font-size: 13.5px; line-height: 1.4; animation: rise .4s cubic-bezier(.2, .8, .3, 1); }
strong { color: inherit; font-weight: 660; }
span { color: #5d596d; }
small { font-size: 12.5px; font-weight: 600; }
h4 { display: flex; justify-content: space-between; margin-top: 4px; padding-inline: 4px; color: inherit; font-size: 14px; font-weight: 660; }
h4 span { font-weight: 560; }
.card { border-radius: 18px; background: white; box-shadow: 0 1px 2px #1e1a3314, 0 6px 16px #1e1a330d; }
.list > * { display: flex; align-items: center; gap: 10px; min-height: 46px; padding: 6px 14px; }
.list > * + * { border-top: 1px solid #eceaf2; }
.main { width: 100%; min-height: 46px; border-radius: 23px; color: white; background: var(--tone); }
.main:hover { background: color-mix(in srgb, var(--tone) 85%, black); }
.main:disabled { color: #4d495c; background: #e6e4ec; cursor: default; }

.note { padding: 14px 16px; border-radius: 4px 18px 18px; background: var(--soft); }
.note small { color: var(--tone); }
.note p { margin-top: 4px; font-size: 15.5px; font-weight: 560; line-height: 1.4; }
mark { color: inherit; background: linear-gradient(transparent 62%, color-mix(in srgb, var(--tone) 34%, white) 0); }
.meter { height: 6px; margin-block: -4px 0; overflow: hidden; border-radius: 3px; background: var(--soft); }
.meter i { display: block; height: 100%; border-radius: 3px; background: var(--tone); transition: width .3s; }
label { position: relative; cursor: pointer; }
input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.list label i { flex: none; display: grid; place-items: center; width: 22px; height: 22px; border: 2px solid #8d899c; border-radius: 7px; color: transparent; }
.list input:checked + i { border-color: var(--tone); color: white; background: var(--tone); }
label:has(:focus-visible) { outline: 3px solid var(--tone); outline-offset: 2px; border-radius: 12px; }

/* The map reaches the edges of the screen. */
.track { grid-template-rows: minmax(0, 1fr) auto; align-content: stretch; gap: 0; margin: 0 -14px -14px; }
.map { position: relative; min-height: 0; }
.map svg { position: absolute; width: 100%; height: 100%; background: #e9eef3; }
.map path { fill: none; }
.map .park { fill: #cde8cf; }
.map .water { fill: #b9dcf2; }
.map .blocks path { fill: #dbe2e9; }
.roads { stroke: white; stroke-width: 11; }
.route, .driven { stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; }
.route { stroke: color-mix(in srgb, var(--tone) 38%, white); }
.driven { stroke: var(--tone); stroke-dasharray: 1 1; animation: driven 6s .5s cubic-bezier(.4, .1, .4, 1) both; }
.pin { fill: #1d1a2b; stroke: white; stroke-width: 2.5; }
.pin.home { fill: var(--tone); }
.courier { offset-rotate: 0deg; animation: drive 6s .5s cubic-bezier(.4, .1, .4, 1) both; }
.halo { fill: var(--tone); opacity: .22; }
.dot { fill: var(--tone); }
.sheet { position: relative; margin-top: -20px; padding: 14px 16px; border-radius: 22px 22px 0 0; background: white; box-shadow: 0 -6px 18px #1e1a3314; }
.courier-row { display: flex; align-items: center; gap: 11px; padding-bottom: 11px; }
.courier-row div { display: grid; }
.courier-row strong { font-size: 15.5px; }
.courier-row img { border-radius: 50%; object-fit: cover; }
.sheet li { display: flex; align-items: center; gap: 10px; padding-block: 6px; border-top: 1px solid #eceaf2; font-weight: 560; }
.sheet li img { border-radius: 9px; object-fit: cover; background: #f3f1f7; }
.sheet b { margin-left: auto; font-weight: 600; }
.total { display: flex; justify-content: space-between; padding-top: 10px; border-top: 1px solid #eceaf2; }

.layers { gap: 9px; }
.layers > div { overflow: hidden; border: 2px solid color-mix(in srgb, var(--tone) 35%, white); border-radius: 18px; background: white; }
.layers button { justify-content: space-between; width: 100%; min-height: 62px; padding: 8px 14px; text-align: left; }
.layers button > span { display: grid; font-size: 13px; font-weight: 500; }
.layers strong { font-size: 15.5px; color: #1d1a2b; }
.layers button svg { transition: rotate .2s; }
.layers [aria-expanded='true'] svg { rotate: 180deg; }
.layers button:focus-visible { outline-offset: -4px; }
.layers ul { display: grid; gap: 5px; padding: 0 12px 12px; animation: rise .25s; }
.layers li { padding: 8px 11px; border-radius: 9px; background: var(--soft); font: 500 12px/1.4 ui-monospace, 'Cascadia Code', Consolas, Menlo, monospace; }
.layers .core { border-color: var(--tone); background: var(--tone); }
.core button, .core button span, .core strong { color: white; }
.core li { color: white; background: #ffffff24; }
.layers p { padding-inline: 6px; color: #5d596d; font-size: 13px; text-align: center; text-wrap: balance; }

.swatches { display: flex; justify-content: space-between; padding: 4px 4px 2px; }
.swatches button { width: 44px; height: 44px; border-radius: 50%; color: white; background: var(--swatch); }
.swatches [aria-pressed='true'] { box-shadow: 0 0 0 3px white, 0 0 0 5px var(--swatch); }
.switch { display: flex; align-items: center; justify-content: space-between; min-height: 52px; padding: 0 16px; font-weight: 600; }
.switch i { width: 46px; height: 26px; padding: 3px; border-radius: 13px; background: #777386; transition: background-color .2s; }
.switch i::before { content: ''; display: block; width: 20px; height: 20px; border-radius: 50%; background: white; transition: translate .2s; }
.switch input:checked + i { background: var(--tone); }
.switch input:checked + i::before { translate: 20px; }
.sample { overflow: hidden; transition: border-radius .2s; }
.sample img { display: block; width: 100%; height: 96px; object-fit: cover; }
.sample div { display: grid; padding: 12px 14px 14px; }
.sample strong { font-size: 15px; }
.fake-button { display: grid; place-items: center; height: 42px; margin-top: 10px; border-radius: 21px; color: white; background: var(--tone); font-weight: 640; transition: border-radius .2s; }
.square, .square .fake-button { border-radius: 3px; }

.photo { position: relative; aspect-ratio: 1.04; overflow: hidden; border-radius: 20px; background: #16292d; }
.photo img { display: block; width: 100%; height: 100%; object-fit: cover; transition: filter .35s; }
.photo i { position: absolute; inset: 13%; border: 2px solid white; border-radius: 8px; opacity: 0; box-shadow: 0 0 0 200px #0008; transition: opacity .35s; }
.photo[data-edit='Crop'] i { opacity: 1; }
.photo[data-edit='Gray'] img { filter: grayscale(1) contrast(1.15); }
.edits { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.edits button { min-height: 44px; border-radius: 22px; color: var(--tone); background: var(--soft); font-size: 13px; }
.edits [aria-pressed='true'] { color: white; background: var(--tone); }
.strip { display: flex; gap: 10px; }
.strip button { border-radius: 14px; }
.strip img { display: block; width: 60px; height: 60px; border-radius: 14px; object-fit: cover; background: var(--soft); }
.strip [aria-pressed='true'] { box-shadow: 0 0 0 2px white, 0 0 0 4px var(--tone); }

.request { display: flex; align-items: center; gap: 11px; padding: 12px 14px; }
.request i { flex: none; display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; color: white; background: var(--tone); }
.request div, .timeline div { display: grid; min-width: 0; }
.request strong { font-size: 15px; }
.request span { font-size: 12.5px; }
.diff { display: grid; overflow: hidden; padding-block: 7px; }
.diff code { padding: 5px 12px; font: 500 12px/1.4 ui-monospace, 'Cascadia Code', Consolas, Menlo, monospace; white-space: nowrap; }
.old { color: #8f1f2b; background: #ffe9ea; }
.new { color: #14582b; background: #e0f6e5; }
.timeline { padding: 4px 0 0 6px; }
.timeline li { position: relative; display: flex; gap: 13px; padding-bottom: 13px; }
.timeline li:last-child { padding-bottom: 0; }
.timeline li:not(:last-child)::before { content: ''; position: absolute; top: 28px; bottom: 0; left: 13px; width: 2px; background: color-mix(in srgb, var(--tone) 35%, white); }
.timeline i { flex: none; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; color: #7a4a00; background: #ffe7b8; }
.timeline .done i { color: white; background: var(--tone); }

@keyframes rise { from { opacity: 0; translate: 0 12px; } }
@keyframes drive { from { offset-distance: 0%; } to { offset-distance: 100%; } }
@keyframes driven { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@media (prefers-reduced-motion: reduce) {
  .view, .layers ul { animation: none; }
  .view * { transition: none; }
  /* The courier waits halfway instead of driving. */
  .courier { animation: none; offset-distance: 52%; }
  .driven { animation: none; stroke-dashoffset: .48; }
}
</style>
