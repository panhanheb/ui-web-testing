<script setup lang="ts">
import { BadgeCheck } from '@lucide/vue'

const props = defineProps<{
  members: { label?: string, description?: string, photo?: string, socials: { label: string, url: string }[] }[]
}>()
const bots = [
  { type: 'star', color: '#FFC453' },
  { type: 'clover', color: '#9872FA' },
  { type: 'flower', color: '#50DDB5' },
] as const

/** More than four people wrap into rows of three, so the cards stay wide enough for a face. */
const columns = props.members.length > 4 ? 3 : props.members.length
const middle = (columns - 1) / 2
/** The raised card in full color. It moves along the row until someone points at a card. */
const active = ref(Math.floor(middle))
const row = useTemplateRef('row')
/** Pictures that did not load. A bot takes their place. */
const missing = ref<string[]>([])
const held = ref(false)
const swiped = ref(false)

/** On phones and tablets the row scrolls sideways, and the card in the center is the active one. */
function scrolls() {
  return !!row.value && getComputedStyle(row.value).overflowX === 'auto'
}
function show(index: number, behavior: ScrollBehavior = 'smooth') {
  const card = row.value?.children[index] as HTMLElement | undefined
  if (!row.value || !card) return
  if (scrolls()) row.value.scrollTo({ left: card.offsetLeft - (row.value.clientWidth - card.offsetWidth) / 2, behavior })
  else active.value = index
}
function followScroll() {
  if (!row.value || !scrolls()) return
  const center = row.value.scrollLeft + row.value.clientWidth / 2
  const distances = Array.from(row.value.children, card => Math.abs((card as HTMLElement).offsetLeft + (card as HTMLElement).offsetWidth / 2 - center))
  active.value = distances.indexOf(Math.min(...distances))
}
function hold(index: number) {
  held.value = true
  if (!scrolls()) active.value = index
}

onMounted(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const reduced = ref(motion.matches)
  const visible = ref(false)
  // A picture can fail before Vue is listening.
  row.value?.querySelectorAll('img').forEach((img) => { if (img.complete && !img.naturalWidth) missing.value.push(img.src) })
  const updateMotion = () => { reduced.value = motion.matches }
  motion.addEventListener('change', updateMotion)
  const observer = new IntersectionObserver(([entry]) => { visible.value = entry?.isIntersecting ?? false }, { threshold: .4 })
  if (row.value) observer.observe(row.value)
  show(active.value, 'instant')
  watchEffect((onCleanup) => {
    if (!visible.value || held.value || swiped.value || reduced.value) return
    const timer = setInterval(() => show((active.value + 1) % props.members.length), 2600)
    onCleanup(() => clearInterval(timer))
  })
  onBeforeUnmount(() => {
    observer.disconnect()
    motion.removeEventListener('change', updateMotion)
  })
})
</script>

<template>
  <ul
    ref="row" class="team" :style="{ '--columns': columns }" @scroll.passive="followScroll" @touchstart.passive="swiped = true" @wheel.passive="swiped = scrolls()"
    @mouseleave="held = false" @focusout="held = false"
  >
    <li
      v-for="(member, i) in members" :key="member.label" :style="{ '--i': i % columns, '--off': Math.abs(i % columns - middle) }"
      @mouseenter="hold(i)" @focusin="hold(i)"
    >
      <div class="team-card" :class="{ active: i === active }">
        <div class="photo" aria-hidden="true">
          <img v-if="member.photo && !missing.includes(member.photo)" :src="member.photo" alt="" width="460" height="460" @error="missing.push(member.photo)">
          <LazyBotCanvas
            v-else
            theme="dark"
            :options="{
              ...bots[i % bots.length]!, shading: 'smooth', face: 'mouth',
              seed: i / members.length, jumpEvery: 0, jumpHeight: 14,
            }"
          />
        </div>
        <div class="member">
          <h3>{{ member.label }} <BadgeCheck class="verified" role="img" aria-label="Verified" :aria-hidden="false" /></h3>
          <p v-if="member.description">{{ member.description }}</p>
        </div>
        <SocialMenu class="menu" :name="member.label ?? ''" :links="member.socials" />
      </div>
    </li>
  </ul>
</template>

<style scoped>
ul { list-style: none; margin: 0; padding: 0; }
h3, p { margin: 0; }
h3 { color: var(--ink); font-weight: 660; letter-spacing: -.015em; line-height: 1.25; }
@media screen {
  .team { display: grid; grid-template-columns: repeat(var(--columns), minmax(0, 256px)); justify-content: center; gap: 40px clamp(14px, 2vw, 24px); padding-block: 22px 44px; }
  li { min-width: 0; }
  .team-card {
    position: relative;
    aspect-ratio: 256 / 300;
    border-radius: 18px;
    /* Cards sit lower the farther they are from the middle, like an arc. */
    transform: translateY(calc(var(--off) * 18px));
    transition: transform .7s cubic-bezier(.2, .8, .2, 1), box-shadow .7s;
  }
  .team-card.active { z-index: 1; transform: translateY(calc(var(--off) * 18px - 12px)) scale(1.05); box-shadow: 0 34px 50px -20px #a896ff59; }
  .photo { position: absolute; inset: 0; overflow: hidden; border-radius: inherit; background: var(--card); }
  .photo::after { content: ''; position: absolute; inset: 0; border: 1px solid #ffffff24; border-radius: inherit; }
  .photo img { display: block; width: 100%; height: 100%; object-fit: cover; filter: grayscale(1) brightness(.78); transition: filter .7s, transform .9s cubic-bezier(.2, .8, .2, 1); }
  .active .photo img { filter: none; transform: scale(1.05); }
  .member {
    position: absolute;
    inset: auto 9px 9px;
    padding: 10px 13px 11px;
    border: 1px solid #ffffff3d;
    border-radius: 11px;
    background: #0b0b10bd;
    -webkit-backdrop-filter: blur(10px);
    backdrop-filter: blur(10px);
  }
  h3 { font-size: 16px; }
  p { margin-top: 2px; color: #dedfe5; font-size: 13px; line-height: 1.35; text-wrap: pretty; }
  .verified { width: 18px; height: 18px; vertical-align: -4px; fill: #0866ff; stroke: #0866ff; }
  .verified :deep(path:last-child) { fill: none; stroke: white; stroke-width: 2.6; }
  .menu { position: absolute; top: 10px; right: 10px; }
}
/* The cards rise one after another as the row scrolls into view. */
@media screen and (min-width: 861px) and (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    li { animation: rise linear both; animation-timeline: view(); animation-range: entry calc(var(--i) * 12%) entry calc(75% + var(--i) * 12%); }
  }
}
@keyframes rise { from { opacity: 0; transform: translateY(90px) scale(.92); } }
@media screen and (max-width: 860px) {
  .team {
    display: flex;
    justify-content: flex-start;
    margin-inline: calc(50% - 50vw);
    /* The first and last cards can reach the center too. */
    padding-inline: calc(50vw - 120px);
    /* Room for the glow, which scrolling would cut off. */
    padding-bottom: 72px;
    margin-bottom: -28px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
  }
  .team::-webkit-scrollbar { display: none; }
  li { flex: 0 0 240px; scroll-snap-align: center; }
  .team-card { transform: translateY(14px); }
  .team-card.active { transform: scale(1.04); }
}
@media (prefers-reduced-motion: reduce) { .team-card, .photo img { transition: none !important; } }
@media print {
  .photo, .menu { display: none; }
  .team { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px 18px; }
  h3 { font-size: 10pt; }
  p { font-size: 9pt; }
  .verified { width: 12pt; height: 12pt; vertical-align: -2pt; }
}
</style>
