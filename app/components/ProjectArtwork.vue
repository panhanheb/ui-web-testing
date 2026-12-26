<script setup lang="ts">
import { Check, FileText, House, Image, LogIn, PanelsTopLeft, Smartphone, Sparkles, UserRound } from '@lucide/vue'
import { installableSkills } from '~/utils/agentSkills'

// Without `ready`, the panel shows empty rows for skills that are not published yet.
const props = defineProps<{ label?: string, active: boolean, ready: boolean }>()

const skillIcons = [Smartphone, Image, PanelsTopLeft]
const skills = installableSkills.slice(0, 3).map(({ title }, i) => ({ label: title, icon: skillIcons[i] ?? Sparkles }))
const screens = [
  { label: 'Login', icon: LogIn },
  { label: 'Home', icon: House },
  { label: 'Profile', icon: UserRound },
]
// Projects show the agent skills panel unless they are listed here by name.
const panels: Record<string, { title: string, icon: typeof Check, rows: typeof screens, file: string }> = {
  'Jetpack Compose app': { title: 'App screens', icon: Smartphone, rows: screens, file: 'MainActivity.kt' },
}
const panel = computed(() => panels[props.label ?? '']
  ?? { title: 'Agent skills', icon: Sparkles, rows: skills, file: 'SKILL.md' })
</script>

<template>
  <div class="agents" aria-hidden="true">
    <div class="stage">
      <div class="panel" :class="{ active }">
        <i v-for="layer in 5" :key="layer" class="edge" :style="{ '--layer': layer }" />
        <div class="face">
          <div class="bar"><component :is="panel.icon" /><b>{{ panel.title }}</b></div>
          <div v-for="skill in panel.rows" :key="skill.label" class="row" :class="{ empty: !ready }">
            <template v-if="ready">
              <span class="icon"><component :is="skill.icon" /></span>
              <span class="name">{{ skill.label }}</span>
              <Check class="check" />
            </template>
            <template v-else><span class="icon" /><span class="line" /></template>
          </div>
        </div>
        <span v-if="ready" class="file"><FileText /> {{ panel.file }}</span>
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
.edge { background: #4b4b5c; transform: translateZ(calc(var(--layer) * -.2em)); }
.edge:first-child { background: #9a9aae; }
.edge:nth-child(5) { background: #22222c; }
.face {
  display: flex;
  flex-direction: column;
  gap: .7em;
  padding: 1.5em;
  border: .4em solid #08080c;
  background: #14141d;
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
.icon { display: grid; place-items: center; width: 2.3em; height: 2.3em; border-radius: .7em; color: var(--accent); background: #1e1938; }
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
  background: #30303d;
  box-shadow: 0 1.4em 2.6em #05030f80, inset 0 0 0 1px #ffffff38;
  transform: translateZ(3.4em);
}
@media (prefers-reduced-motion: reduce) { .panel { transition: none; } }
</style>
