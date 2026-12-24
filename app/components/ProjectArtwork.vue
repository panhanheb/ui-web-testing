<script setup lang="ts">
import { Check, FileText, GitPullRequest, Layers, Smartphone, Sparkles } from '@lucide/vue'

// Without `ready`, the panel shows empty rows for skills that are not published yet.
defineProps<{ active: boolean, ready: boolean }>()

const skills = [
  { label: 'Flutter development', icon: Smartphone, color: '#9872fa' },
  { label: 'Software architecture', icon: Layers, color: '#ffc453' },
  { label: 'Code review', icon: GitPullRequest, color: '#7db4ff' },
]
</script>

<template>
  <div class="agents" aria-hidden="true">
    <div class="stage">
      <div class="panel" :class="{ active }">
        <i v-for="layer in 5" :key="layer" class="edge" :style="{ '--layer': layer }" />
        <div class="face">
          <div class="bar"><Sparkles /><b>Agent skills</b></div>
          <div v-for="skill in skills" :key="skill.label" class="row" :class="{ empty: !ready }">
            <template v-if="ready">
              <span class="icon" :style="{ background: skill.color }"><component :is="skill.icon" /></span>
              <span class="name">{{ skill.label }}</span>
              <Check class="check" />
            </template>
            <template v-else><span class="icon" /><span class="line" /></template>
          </div>
        </div>
        <span v-if="ready" class="file"><FileText /> SKILL.md</span>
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
  background: linear-gradient(170deg, #2b2154, #14121f 50%, #0e0d15);
  box-shadow: inset 0 0 0 1px #ffffff1c;
}
.panel svg { width: 1.6em; height: 1.6em; }
.bar { display: flex; align-items: center; gap: .7em; padding: 0 .3em .3em; color: #ad9cff; }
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
.icon { display: grid; place-items: center; width: 2.3em; height: 2.3em; border-radius: .7em; color: #14121f; background: #ffffff1c; }
.panel .icon svg { width: 1.4em; height: 1.4em; stroke-width: 2.4; }
.name { flex: 1; font-size: 1.25em; font-weight: 600; white-space: nowrap; }
.check { color: #50ddb5; }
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
  background: linear-gradient(135deg, #8c6bf5, #5a41c8);
  box-shadow: 0 1.4em 2.6em #05030f80;
  transform: translateZ(3.4em);
}
@media (prefers-reduced-motion: reduce) { .panel { transition: none; } }
</style>
