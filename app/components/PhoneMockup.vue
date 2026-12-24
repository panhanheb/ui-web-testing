<script setup lang="ts">
import { Bell, Check, House, ListTodo, Plus, UserRound } from '@lucide/vue'

// A decorative sample app, not a screenshot of a released product.
const tasks = [
  { label: 'Design review', time: '09:30', color: '#9872fa', done: true },
  { label: 'Build checkout', time: '11:00', color: '#50ddb5', done: true },
  { label: 'Test on Android', time: '14:00', color: '#ffc453', done: false },
  { label: 'Test on iOS', time: '14:45', color: '#7db4ff', done: false },
  { label: 'Fix login bug', time: '15:30', color: '#ff8f8f', done: false },
  { label: 'Update app icon', time: '16:00', color: '#9872fa', done: false },
  { label: 'Release notes', time: '16:30', color: '#50ddb5', done: false },
  { label: 'Team sync', time: '17:00', color: '#ffc453', done: false },
]
const bars = [42, 64, 50, 82, 58, 96, 70]
const phone = useTemplateRef('phone')

onMounted(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  function tilt(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || motion.matches) return
    phone.value?.style.setProperty('--turn', `${(event.clientX / window.innerWidth - 0.5) * 26}deg`)
    phone.value?.style.setProperty('--lean', `${(0.5 - event.clientY / window.innerHeight) * 16}deg`)
  }
  window.addEventListener('pointermove', tilt, { passive: true })
  onBeforeUnmount(() => window.removeEventListener('pointermove', tilt))
})
</script>

<template>
  <div class="scene" aria-hidden="true">
    <div class="float">
      <div ref="phone" class="phone">
        <i v-for="layer in 9" :key="layer" class="edge" :style="{ '--layer': layer }" />
        <div class="screen">
          <div class="status"><span>9:41</span><i class="island" /><i class="battery" /></div>
          <div class="top">
            <div><small>Thursday</small><b>Today’s plan</b></div>
            <span class="bell"><Bell /></span>
          </div>
          <div class="space" />
          <b class="label">Tasks</b>
          <div class="list">
            <div class="feed">
              <div v-for="task in tasks" :key="task.label" class="task">
                <span class="dot" :style="{ background: task.color }"><Check v-if="task.done" /></span>
                <span>{{ task.label }}</span>
                <small>{{ task.time }}</small>
              </div>
            </div>
            <i class="thumb" />
          </div>
          <div class="tabs"><House /><ListTodo /><UserRound /></div>
        </div>
        <div class="card">
          <div><small>Weekly progress</small><b>78%</b></div>
          <div class="bars"><i v-for="(bar, i) in bars" :key="i" :style="{ height: `${bar}%` }" /></div>
        </div>
        <span class="add"><Plus /></span>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Every size is in em, so the phone scales with the space the hero gives it. */
.scene {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  container-type: size;
  perspective: 1100px;
}
.float, .phone { transform-style: preserve-3d; }
.float { font-size: min(10px, 2.05cqh, 3.2cqw); animation: float 7s ease-in-out infinite; }
.phone {
  position: relative;
  width: 21.4em;
  height: 43.6em;
  color: #f4f4f8;
  line-height: 1.3;
  transform: rotateX(calc(8deg + var(--lean, 0deg))) rotateY(calc(-24deg + var(--turn, 0deg))) rotateZ(4deg);
  transition: transform .35s ease-out;
}
.edge, .screen { position: absolute; inset: 0; border-radius: 3.6em; }
.edge { background: #4b4b5c; transform: translateZ(calc(var(--layer) * -.2em)); }
.edge:first-child { background: #9a9aae; }
.edge:nth-child(9) { background: #22222c; }
.screen {
  display: flex;
  flex-direction: column;
  padding: 1.2em 1.7em 1.3em;
  overflow: hidden;
  border: .6em solid #08080c;
  background: linear-gradient(170deg, #2b2154, #14121f 46%, #0e0d15);
  box-shadow: inset 0 0 0 1px #ffffff1c;
}
.phone small { display: block; font-size: 1.05em; color: #b1aec6; }
.phone b { font-weight: 700; letter-spacing: -.02em; }
.phone svg { width: 1.7em; height: 1.7em; }
.status { display: flex; align-items: center; justify-content: space-between; font-weight: 700; }
.status span { font-size: 1.05em; }
.island { width: 5.6em; height: 1.6em; border-radius: 1em; background: #050508; }
.battery { width: 1.9em; height: .95em; border-radius: .3em; background: #f4f4f8; }
.top { display: flex; align-items: center; justify-content: space-between; margin-top: 2em; }
.top b { font-size: 1.9em; }
.bell { display: grid; place-items: center; width: 3.2em; height: 3.2em; border-radius: 50%; background: #ffffff17; }
.space { height: 12.6em; flex: none; }
.label { font-size: 1.35em; }
/* The list scrolls by itself: down in two swipes, then back to the top. */
.list {
  position: relative;
  flex: 1;
  min-height: 0;
  margin-right: -1em;
  padding-right: 1em;
  overflow: hidden;
  container-type: size;
  mask-image: linear-gradient(transparent, black 1em calc(100% - 2em), transparent);
}
.feed { display: grid; gap: .75em; padding: .9em 0 1.6em; animation: scroll 11s infinite; }
.thumb {
  position: absolute;
  top: 1em;
  right: .2em;
  width: .3em;
  height: 35%;
  border-radius: 1em;
  background: #ffffff59;
  animation: thumb 11s infinite;
}
.task {
  display: flex;
  align-items: center;
  gap: .8em;
  padding: .85em .9em;
  border-radius: 1.2em;
  background: #ffffff0f;
}
.task > span:nth-child(2) { flex: 1; font-size: 1.15em; font-weight: 600; white-space: nowrap; }
.dot { display: grid; place-items: center; width: 1.9em; height: 1.9em; border-radius: .6em; color: #14121f; }
.phone .dot svg { width: 1.2em; height: 1.2em; stroke-width: 3.5; }
.tabs { display: flex; justify-content: space-between; padding: .8em 1.4em 0; color: #8d8aa3; }
.tabs > :first-child { color: #ad9cff; }
/* These sit in front of the glass to give the interface depth. */
.card, .add { position: absolute; box-shadow: 0 1.4em 2.6em #05030f80; }
.card {
  top: 11em;
  left: 1.4em;
  width: 18.6em;
  height: 9.8em;
  display: flex;
  align-items: end;
  justify-content: space-between;
  padding: 1.5em;
  border-radius: 1.8em;
  background: linear-gradient(135deg, #8c6bf5, #5a41c8);
  transform: translateZ(3em);
}
.card small { color: #ece7ff; }
.card b { font-size: 3em; line-height: 1.1; }
.bars { display: flex; align-items: end; gap: .4em; height: 5.6em; }
.bars i { width: .65em; border-radius: 1em; background: #ffffff70; }
.bars i:nth-child(6) { background: white; }
.add {
  right: -3.4em;
  bottom: 4.4em;
  display: grid;
  place-items: center;
  width: 4.6em;
  height: 4.6em;
  border-radius: 1.6em;
  color: #0d2a22;
  background: #50ddb5;
  transform: translateZ(4.4em);
}
.phone .add svg { width: 2.2em; height: 2.2em; stroke-width: 2.6; }
@keyframes scroll {
  0%, 14%, 88%, 100% { transform: none; animation-timing-function: cubic-bezier(.45, 0, .15, 1); }
  26%, 38% { transform: translateY(calc((100cqh - 100%) * .5)); animation-timing-function: cubic-bezier(.45, 0, .15, 1); }
  50%, 70% { transform: translateY(calc(100cqh - 100%)); animation-timing-function: cubic-bezier(.45, 0, .15, 1); }
}
@keyframes thumb {
  0%, 14%, 88%, 100% { transform: none; animation-timing-function: cubic-bezier(.45, 0, .15, 1); }
  26%, 38% { transform: translateY(calc((65cqh - 3em) * .5)); animation-timing-function: cubic-bezier(.45, 0, .15, 1); }
  50%, 70% { transform: translateY(calc(65cqh - 3em)); animation-timing-function: cubic-bezier(.45, 0, .15, 1); }
}
@keyframes float { 50% { transform: translateY(-1em) rotateY(5deg); } }
@media (prefers-reduced-motion: reduce) {
  .float, .feed, .thumb { animation: none; }
  .thumb { display: none; }
  .phone { transition: none; }
}
@media print { .scene { display: none !important; } }
</style>
