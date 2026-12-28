<script setup lang="ts">
// Logos live in public/img/tech. `light` turns a black logo white for the dark cards.
// Keep both lists the same length, with at least seven entries.
const lists = [
  {
    label: 'Languages and platforms',
    items: [
      { label: 'Kotlin', icon: 'kotlin' },
      { label: 'Dart', icon: 'dart' },
      { label: 'Flutter', icon: 'flutter' },
      { label: 'SwiftUI', icon: 'swift' },
      { label: 'Jetpack Compose', icon: 'jetpackcompose' },
      { label: 'Android', icon: 'android' },
      { label: 'iOS', icon: 'apple', light: true },
    ],
  },
  {
    label: 'Developer tools',
    items: [
      { label: 'SQLite', icon: 'sqlite' },
      { label: 'Xcode', icon: 'xcode' },
      { label: 'Android Studio', icon: 'androidstudio' },
      { label: 'VS Code', icon: 'vscode' },
      { label: 'GitHub', icon: 'github', light: true },
      { label: 'GitHub Actions', icon: 'githubactions' },
      { label: 'Git', icon: 'git' },
    ],
  },
]
// One smooth curve from each card to the center box, for five 56px cards with 6px gaps.
// The right side is mirrored.
const wires = [0, 1, 2, 3, 4].map((i) => {
  const y = 28 + i * 62
  const end = 134 + i * 9
  return `M0 ${y}C98 ${y} 98 ${end} 196 ${end}`
})

const hub = useTemplateRef('hub')
const step = ref(0)
const hovered = ref(false)

/** Slots 0 to 4 are visible; -1 and 5 are hidden. The left list moves up and the right list moves down. */
function slot(index: number, count: number, side: number) {
  const moved = side ? index + step.value : index - step.value
  return (((moved + 1) % count) + count) % count - 1
}

onMounted(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let visible = false
  const observer = new IntersectionObserver((entries) => { visible = !!entries.at(-1)?.isIntersecting })
  if (hub.value) observer.observe(hub.value)
  const timer = setInterval(() => {
    if (visible && !hovered.value && !motion.matches && !document.hidden) step.value++
  }, 2400)
  onBeforeUnmount(() => {
    clearInterval(timer)
    observer.disconnect()
  })
})
</script>

<template>
  <div ref="hub" class="tech-hub" @mouseenter="hovered = true" @mouseleave="hovered = false">
    <template v-for="(list, side) in lists" :key="list.label">
      <div v-if="side" class="core" aria-hidden="true">
        <!-- A phone with a code symbol on its screen. -->
        <svg viewBox="0 0 40 40"><rect x="8" y="2" width="24" height="36" rx="5.5" /><path d="M17.5 6.5h5M18 33.5h4" /><path class="code" d="m17 15.5-4 4.5 4 4.5m6-9 4 4.5-4 4.5" /></svg>
      </div>
      <ul :aria-label="list.label" :class="{ right: side }">
        <li
          v-for="(tech, i) in list.items" :key="tech.label"
          :style="{ '--slot': slot(i, list.items.length, side) }" :data-far="Math.abs(slot(i, list.items.length, side) - 2)"
        >
          <span>{{ tech.label }}</span>
          <i><img :src="`/img/tech/${tech.icon}.svg`" :class="{ light: tech.light }" alt="" width="18" height="18"></i>
        </li>
      </ul>
      <div class="wires" :class="{ right: side }" aria-hidden="true">
        <svg v-for="layer in ['line', 'light-run']" :key="layer" :class="layer" viewBox="0 0 196 304" preserveAspectRatio="none">
          <path v-for="wire in wires" :key="wire" :d="wire" />
        </svg>
      </div>
    </template>
  </div>
</template>

<style scoped>
.tech-hub {
  --card: 56px;
  --gap: 6px;
  --height: calc(5 * var(--card) + 4 * var(--gap));
  display: grid;
  grid-template: 'left wire-l core wire-r right' var(--height) / minmax(0, 240px) minmax(0, 1fr) auto minmax(0, 1fr) minmax(0, 240px);
  align-items: center;
  margin-block: 8px 36px;
}
ul { grid-area: left; position: relative; overflow: clip; height: var(--height); margin: 0; padding: 0; list-style: none; }
ul.right { grid-area: right; }
li {
  position: absolute;
  inset: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  height: var(--card);
  padding: 0 18px 0 22px;
  border-radius: 10px;
  color: #8f92a8;
  background: #12121a;
  font-size: 15px;
  font-weight: 500;
  white-space: nowrap;
  transform: translateY(calc(var(--slot) * (var(--card) + var(--gap))));
  transition: transform .7s cubic-bezier(.5, 0, .2, 1), opacity .7s, background-color .7s, color .7s;
}
li[data-far='0'] { color: white; background: #28283a; }
li[data-far='1'] { color: #c8cad8; background: #1a1a26; }
li[data-far='3'] { opacity: 0; }
/* Each logo sits on a small app tile. */
i { flex: none; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 7px; background: #0b0b10; transition: opacity .7s; }
[data-far='1'] i { opacity: .85; }
[data-far='2'] i { opacity: .5; }
img { width: 18px; height: 18px; object-fit: contain; }
.light { filter: brightness(0) invert(1); }

.wires { grid-area: wire-l; position: relative; height: var(--height); }
.wires.right { grid-area: wire-r; transform: scaleX(-1); }
.wires svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.wires path { fill: none; stroke: #34343f; stroke-width: 1.5; vector-effect: non-scaling-stroke; }
/* A soft window slides along purple copies of the lines. */
.wires .light-run {
  mask: linear-gradient(90deg, transparent, black 70%, transparent) no-repeat -100% 0 / 50% 100%;
}
.wires .light-run path { stroke: var(--accent); stroke-width: 2; }

.core { grid-area: core; display: grid; place-items: center; width: 104px; height: 104px; border-radius: 16px; background: #1c1c2a; }
.core svg { width: 50px; height: 50px; fill: none; stroke: white; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.core .code { stroke: var(--accent); stroke-width: 2.4; }

@media (max-width: 700px) {
  .tech-hub {
    --card: 44px;
    --gap: 5px;
    grid-template-columns: minmax(0, 134px) minmax(0, 1fr) auto minmax(0, 1fr) minmax(0, 134px);
    margin-block: 0 22px;
  }
  li { gap: 4px; padding: 0 6px 0 8px; border-radius: 7px; font-size: 11.5px; letter-spacing: -.02em; }
  i { width: 21px; height: 21px; border-radius: 5px; }
  img { width: 14px; height: 14px; }
  .core { width: 46px; height: 46px; border-radius: 9px; }
  .core svg { width: 28px; height: 28px; }
}
@media (prefers-reduced-motion: no-preference) {
  /* Light runs from the left cards into the phone, then out to the right cards. */
  .light-run { animation: run-in 2.4s linear infinite; }
  .right .light-run { animation-name: run-out; mask-image: linear-gradient(270deg, transparent, black 70%, transparent); }
  .core { animation: arrive 2.4s linear infinite; }
}
@keyframes run-in { 0% { mask-position: -100% 0; } 48%, 100% { mask-position: 200% 0; } }
/* Mirrored, so moving left here moves right on screen. */
@keyframes run-out { 0%, 42% { mask-position: 200% 0; } 90%, 100% { mask-position: -100% 0; } }
@keyframes arrive { 0%, 34%, 72%, 100% { box-shadow: 0 0 0 1px transparent; } 48% { box-shadow: 0 0 0 1px var(--accent), 0 0 28px #a896ff40; } }
/* Without the turning lists, show every tool at once. */
@media (prefers-reduced-motion: reduce) {
  .tech-hub { grid-template: none; gap: 10px; }
  .tech-hub > ul { grid-area: auto; display: flex; flex-wrap: wrap; gap: 8px; height: auto; overflow: visible; }
  .tech-hub li, .tech-hub li[data-far] { position: static; color: white; background: #1a1a26; opacity: 1; transform: none; transition: none; }
  .tech-hub li i { opacity: 1; }
  .tech-hub > .wires, .tech-hub > .core { display: none; }
}
@media print { .tech-hub { display: none; } }
</style>
