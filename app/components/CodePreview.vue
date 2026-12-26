<script setup lang="ts">
import { FileText } from '@lucide/vue'

defineProps<{ active: boolean }>()
const selected = ref(0)
const sample = computed(() => skillSamples[selected.value]!)
const lines = computed(() => sample.value.code.split('\n').map(highlight))
const id = useId()
</script>

<template>
  <div class="agents">
    <div class="stage">
      <div class="panel" :class="{ active }">
        <i v-for="layer in 5" :key="layer" class="edge" :style="{ '--layer': layer }" aria-hidden="true" />
        <div class="face">
          <div class="files" role="tablist" aria-label="Code from the skills" @keydown="moveTab">
            <button
              v-for="(item, i) in skillSamples" :id="`${id}-${i}`" :key="item.id"
              type="button" role="tab" :aria-selected="i === selected" :aria-controls="`${id}-code`"
              :tabindex="i === selected ? 0 : -1" @click="selected = i"
            >
              {{ item.file }}
            </button>
          </div>
          <pre :id="`${id}-code`" :key="sample.id" role="tabpanel" :aria-labelledby="`${id}-${selected}`"><code><span
            v-for="(tokens, i) in lines" :key="i" class="code-line"
          ><span v-for="(token, k) in tokens" :key="k" :class="token.kind">{{ token.text }}</span>{{ '\n' }}</span></code></pre>
        </div>
        <span class="source"><FileText aria-hidden="true" /> {{ sample.id }}/SKILL.md</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Same look as ProjectArtwork. The card link covers the card, so only the file tabs sit above it. */
.agents { container-type: inline-size; position: relative; z-index: 2; align-self: center; pointer-events: none; }
.stage {
  display: grid;
  place-items: center;
  aspect-ratio: 540 / 360;
  font-size: min(10px, 1.9cqw);
  perspective: 120em;
}
.panel {
  position: relative;
  width: 43em;
  height: 29em;
  line-height: 1.3;
  transform-style: preserve-3d;
  transform: rotateX(7deg) rotateY(-16deg) rotateZ(2deg);
  transition: transform .45s ease-out;
}
.panel.active { transform: rotateX(3deg) rotateY(-7deg) rotateZ(.5deg); }
.edge, .face { position: absolute; inset: 0; border-radius: 1.6em; }
.edge { background: #4b4b5c; transform: translateZ(calc(var(--layer) * -.2em)); }
.edge:first-child { background: #9a9aae; }
.edge:nth-child(5) { background: #22222c; }
.face {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: .4em solid #08080c;
  background: #14141d;
  box-shadow: inset 0 0 0 1px #ffffff1c;
}
.files { display: flex; background: #0d0d14; border-bottom: 1px solid #ffffff14; }
.files button {
  padding: 1em 1.25em;
  border-radius: 0;
  color: #9c9fb3;
  font-size: 1.1em;
  font-weight: 560;
  pointer-events: auto;
}
.files button:hover { color: white; }
.files button[aria-selected='true'] { color: white; background: #14141d; box-shadow: inset 0 .16em var(--accent); }
.files button:focus-visible { outline-offset: -3px; }
pre {
  flex: 1;
  margin: 0;
  padding: 1em 0;
  overflow: hidden;
  color: #d7d9e4;
  font: 500 1.12em/1.62 ui-monospace, 'Cascadia Code', Consolas, Menlo, monospace;
  counter-reset: line;
}
code { font: inherit; }
.code-line { display: block; white-space: pre; font-feature-settings: 'calt' 0, 'liga' 0; }
.code-line::before {
  counter-increment: line;
  content: counter(line);
  display: inline-block;
  width: 2.4em;
  margin-right: 1.1em;
  color: #5d5f73;
  text-align: right;
}
.comment { color: #85889d; font-style: italic; }
.string { color: #8fe0bd; }
.keyword { color: var(--accent); }
.number { color: #ffc98a; }
.type { color: #8ecbff; }
.call { color: #f3d9ff; }
.source {
  position: absolute;
  right: -1.4em;
  bottom: -1.3em;
  display: flex;
  align-items: center;
  gap: .6em;
  padding: .8em 1.2em;
  border-radius: 1.2em;
  color: #f4f4f8;
  font-weight: 700;
  background: #30303d;
  box-shadow: 0 1.4em 2.6em #05030f80, inset 0 0 0 1px #ffffff38;
  transform: translateZ(3em);
}
.source svg { width: 1.5em; height: 1.5em; }
/* Nearly flat on small screens, so the code can be larger. */
@container (max-width: 430px) {
  .stage { aspect-ratio: 460 / 350; font-size: 2.17cqw; }
  .panel, .panel.active { transform: rotateX(3deg) rotateY(-5deg); }
  .source { right: .6em; }
}
@media (prefers-reduced-motion: no-preference) {
  pre { animation: show .3s ease-out; }
}
@keyframes show { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .panel { transition: none; } }
</style>
