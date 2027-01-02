<script setup lang="ts">
import { BookMarked, Check, FileText, House, LogIn, Smartphone, UserRound } from '@lucide/vue'

// Without `ready`, the panel shows empty rows for skills that are not published yet.
const props = defineProps<{ label?: string, active: boolean, ready: boolean }>()

const screens = [
  { label: 'Login', icon: LogIn },
  { label: 'Home', icon: House },
  { label: 'Profile', icon: UserRound },
]
// Published agent skills use AgentSkills. Projects that aren't listed here by name get empty rows.
const panels: Record<string, { title: string, icon: typeof Check, rows: typeof screens, file?: string }> = {
  'Jetpack Compose app': { title: 'App screens', icon: Smartphone, rows: screens, file: 'MainActivity.kt' },
}
const panel = computed(() => panels[props.label ?? '']
  ?? { title: props.label ?? '', icon: BookMarked, rows: screens })
const filled = computed(() => props.ready && !!panel.value.file)
</script>

<template>
  <div class="agents" aria-hidden="true">
    <div class="stage">
      <div class="panel" :class="{ active }">
        <i v-for="layer in 5" :key="layer" class="edge" :style="{ '--layer': layer }" />
        <div class="face">
          <div class="bar"><component :is="panel.icon" /><b>{{ panel.title }}</b></div>
          <div v-for="skill in panel.rows" :key="skill.label" class="row" :class="{ empty: !filled }">
            <template v-if="filled">
              <span class="icon"><component :is="skill.icon" /></span>
              <span class="name">{{ skill.label }}</span>
              <Check class="check" />
            </template>
            <template v-else><span class="icon" /><span class="line" /></template>
          </div>
        </div>
        <span v-if="filled" class="file"><FileText /> {{ panel.file }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Same look as PhoneMockup: sizes in em, stacked edges and one raised piece. */
.agents { container-type: inline-size; align-self: center; pointer-events: none; }
.stage {
  display: grid;
  place-items: center;
  aspect-ratio: 540 / 290;
  font-size: min(10px, 1.9cqw);
  perspective: 100em;
}
.panel {
  position: relative;
  width: 32em;
  height: 23.4em;
  color: #f4f4f8;
  line-height: 1.3;
  transform-style: preserve-3d;
  transform: rotateX(10deg) rotateY(-24deg) rotateZ(3deg);
  transition: transform .45s ease-out;
}
.panel.active { transform: rotateX(5deg) rotateY(-12deg) rotateZ(1deg); }
.edge, .face { position: absolute; inset: 0; border-radius: 2em; }
.edge { background: #5c4c3e; transform: translateZ(calc(var(--layer) * -.2em)); }
.edge:first-child { background: #b89a7c; }
.edge:nth-child(5) { background: #261f19; }
.face {
  display: flex;
  flex-direction: column;
  gap: .7em;
  padding: 1.5em;
  border: .4em solid #080706;
  background: #12100e;
  box-shadow: inset 0 0 0 1px #ffffff1c;
}
.panel svg { width: 1.6em; height: 1.6em; }
.bar { display: flex; align-items: center; gap: .7em; padding: 0 .3em .3em; color: var(--accent); }
.bar b { font-size: 1.4em; color: #f4f4f8; letter-spacing: -.02em; }
.row {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 1em;
  padding: 0 1em;
  border-radius: 1.1em;
  background: #ffffff0f;
}
.icon { display: grid; place-items: center; width: 2.3em; height: 2.3em; border-radius: .7em; color: var(--accent); background: #1f1710; }
.panel .icon svg { width: 1.4em; height: 1.4em; }
.name { flex: 1; font-size: 1.25em; font-weight: 600; white-space: nowrap; }
.check { color: var(--accent); }
.line { width: 45%; height: .8em; border-radius: 1em; background: #ffffff1c; }
.row:nth-child(odd) .line { width: 58%; }
.file {
  position: absolute;
  right: -3em;
  bottom: -1.2em;
  display: flex;
  align-items: center;
  gap: .6em;
  padding: .9em 1.3em;
  border-radius: 1.3em;
  font-weight: 700;
  background: #3a2f26;
  box-shadow: 0 1.4em 2.6em #05030f80, inset 0 0 0 1px #ffffff38;
  transform: translateZ(3.4em);
}
@media (prefers-reduced-motion: reduce) { .panel { transition: none; } }
</style>
