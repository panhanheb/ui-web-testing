<script setup lang="ts">
import { ArrowUpRight, BookMarked, Check, Copy, FileText } from '@lucide/vue'

const props = defineProps<{
  /** Two people: the first is on the left, the second on the right. */
  groups: { owner?: string, photo?: string, description?: string, library: SkillLibrary }[]
  label?: string
}>()

const skills = props.groups.flatMap(({ owner, library }) => (skillSamples[library.repository] ?? []).map((sample) => {
  const installable = library.skills.find(skill => skill.id === sample.id)!
  return { ...installable, ...sample, owner, library, partOf: sample.title && installable.title }
}))
const columns = props.groups.map(group => ({
  ...group,
  skills: skills.flatMap((skill, index) => skill.owner === group.owner ? [{ ...skill, index }] : []),
}))
const names = props.groups.map(group => group.owner).join(' and ')
const selected = ref(0)
const skill = computed(() => skills[selected.value]!)
const lines = computed(() => skill.value.code.split('\n').map(highlight))
const id = useId()

// One smooth curve from each card to the center box, for four 56px cards with 6px gaps.
const wires = [0, 1, 2, 3].map((i) => {
  const y = 28 + i * 62
  const end = 107.5 + i * 9
  return `M0 ${y}C98 ${y} 98 ${end} 196 ${end}`
})

const prompt = useTemplateRef('prompt')
const copyState = ref<'ready' | 'copied' | 'manual'>('ready')
watch(selected, () => { copyState.value = 'ready' })

async function copyPrompt() {
  const current = selected.value
  try {
    await navigator.clipboard.writeText(skill.value.prompt)
    if (selected.value === current) copyState.value = 'copied'
  } catch {
    if (selected.value !== current || !prompt.value) return
    window.getSelection()?.selectAllChildren(prompt.value)
    copyState.value = 'manual'
  }
}
</script>

<template>
  <div class="agent-skills">
    <div class="copy">
      <h3>{{ label }}</h3>
      <p v-for="group in groups" :key="group.library.repository" class="print-only">{{ group.description }} github.com/{{ group.library.repository }}</p>
      <p class="intro">Skills by {{ names }} that teach AI coding agents to build apps. Pick one to see a prompt and the code it leads to.</p>
    </div>

    <div class="flow">
      <template v-for="(column, side) in columns" :key="column.owner">
        <div v-if="side" class="core" aria-hidden="true"><component :is="skill.icon" :size="34" /></div>
        <div class="person" :class="{ right: side }">
          <img v-if="column.photo" :src="column.photo" alt="" width="36" height="36">
          <p>
            <strong>{{ column.owner }}</strong>
            <a :href="`https://github.com/${column.library.repository}`" target="_blank" rel="noopener"><BookMarked :size="13" aria-hidden="true" /> {{ column.library.repository }}</a>
          </p>
        </div>
        <div
          class="skills" :class="{ right: side }" role="tablist" :aria-label="`Skills by ${column.owner}`"
          aria-orientation="vertical" @keydown="moveTab"
        >
          <button
            v-for="(item, i) in column.skills" :id="`${id}-${item.index}`" :key="item.title"
            type="button" role="tab" :aria-selected="item.index === selected" :aria-controls="`${id}-panel`"
            :tabindex="item.index === selected || (!i && skill.owner !== column.owner) ? 0 : -1" @click="selected = item.index"
          >
            {{ item.title }}
            <i><component :is="item.icon" :size="17" aria-hidden="true" /></i>
          </button>
        </div>
        <svg class="wires" :class="{ right: side }" viewBox="0 0 196 242" preserveAspectRatio="none" aria-hidden="true">
          <path v-for="(wire, i) in wires" :key="i" :d="wire" :class="{ on: column.skills[i]?.index === selected }" />
        </svg>
      </template>
    </div>

    <div :id="`${id}-panel`" class="detail" role="tabpanel" :aria-labelledby="`${id}-${selected}`">
      <section>
        <div class="panel-head">
          <h4>Example prompt</h4>
          <button class="copy-prompt" type="button" @click="copyPrompt">
            <component :is="copyState === 'copied' ? Check : Copy" :size="14" aria-hidden="true" />
            {{ copyState === 'copied' ? 'Copied' : 'Copy' }}
          </button>
        </div>
        <div class="prompt-body">
          <p ref="prompt" class="prompt">{{ skill.prompt }}</p>
          <div role="status" class="status">
            <template v-if="copyState === 'manual'">Clipboard access is blocked. Copy the selected text manually.</template>
            <span v-else-if="copyState === 'copied'" class="sr-only">Prompt copied to clipboard.</span>
          </div>
          <p class="summary">{{ skill.summary }} <template v-if="skill.partOf">Part of the {{ skill.partOf }} skill.</template></p>
          <h5 :id="`${id}-files`">Files to expect</h5>
          <ul class="outputs" :aria-labelledby="`${id}-files`">
            <li v-for="file in skill.files" :key="file"><FileText :size="14" aria-hidden="true" /> {{ file }}</li>
          </ul>
        </div>
      </section>
      <section>
        <div class="panel-head">
          <h4 class="code-name">{{ skill.files[0] }}</h4>
          <a :href="skillUrl(skill.library, skill.id)" target="_blank" rel="noopener">
            Read the skill <ArrowUpRight :size="14" aria-hidden="true" />
          </a>
        </div>
        <pre tabindex="0" :aria-label="`Code sample: ${skill.files[0]}`"><code><span
          v-for="(tokens, i) in lines" :key="i" class="code-line"
        ><span v-for="(token, k) in tokens" :key="k" :class="token.kind">{{ token.text }}</span>{{ '\n' }}</span></code></pre>
      </section>
    </div>

    <div class="install">
      <div>
        <h4>Add it to your coding agent</h4>
        <p>Works with Codex, Claude Code, Cursor and more.</p>
      </div>
      <div class="actions">
        <a :href="`https://github.com/${skill.library.repository}`" target="_blank" rel="noopener">
          View repository <ArrowUpRight :size="16" aria-hidden="true" />
        </a>
        <SkillInstaller :library="skill.library" :selected="skill.id" />
      </div>
    </div>
  </div>
</template>

<style scoped>
h3, h4, h5, p, ul { margin: 0; }
h3, h4, h5 { color: var(--ink); line-height: 1.25; }
.copy small { color: var(--accent); overflow-wrap: anywhere; }
@media screen {
  .agent-skills {
    --strip: #171722;
    display: grid;
    overflow: hidden;
    border: 1px solid var(--line);
    border-radius: 18px;
    background: var(--card);
  }
  .copy { padding: clamp(24px, 2.6vw, 34px) clamp(20px, 2.6vw, 34px) 0; }
  .print-only { display: none; }
  h3 { margin: 0 0 6px; font-size: clamp(25px, 2vw, 30px); font-weight: 680; letter-spacing: -.04em; }
  .copy p { max-width: 64ch; text-wrap: pretty; }

  .flow {
    display: grid;
    grid-template: 'left . . . right' auto 'skills-l in-l core in-r skills-r' 242px / minmax(0, 270px) minmax(0, 1fr) auto minmax(0, 1fr) minmax(0, 270px);
    align-items: center;
    row-gap: 14px;
    padding: 26px clamp(20px, 2.6vw, 34px) 32px;
  }
  .person { grid-area: left; display: flex; align-items: center; gap: 11px; min-width: 0; font-size: 13px; line-height: 1.4; }
  .person.right { grid-area: right; }
  .person img { flex: none; width: 36px; height: 36px; border-radius: 50%; object-fit: cover; }
  .person strong { display: block; color: var(--ink); font-size: 15px; font-weight: 650; }
  .person a { gap: 5px; color: var(--accent); white-space: nowrap; }
  .skills { grid-area: skills-l; display: grid; gap: 6px; }
  .skills.right { grid-area: skills-r; }
  .skills button {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    width: 100%;
    height: 56px;
    padding: 0 13px 0 17px;
    border-radius: 10px;
    color: #a3a6b8;
    background: var(--strip);
    font-size: 14.5px;
    font-weight: 600;
    line-height: 1.25;
    text-align: left;
    white-space: normal;
    transition: background-color .2s, color .2s;
  }
  .skills button:not([aria-selected='true']):hover { color: white; background: #1c1c27; }
  .skills [aria-selected='true'] { color: white; background: #30303d; box-shadow: inset 0 0 0 1px #6a6a85; }
  i { flex: none; display: grid; place-items: center; width: 32px; height: 32px; border-radius: 9px; color: var(--accent); background: #1e1938; }

  .wires { grid-area: in-l; display: block; width: 100%; height: 242px; }
  .wires.right { grid-area: in-r; transform: scaleX(-1); }
  .wires path { fill: none; stroke: #34343f; stroke-width: 1.5; vector-effect: non-scaling-stroke; transition: stroke .25s; }
  .wires .on { stroke: var(--accent); stroke-width: 2; }
  .core { grid-area: core; display: grid; place-items: center; width: 92px; height: 92px; border-radius: 14px; color: white; background: #1c1c2a; box-shadow: inset 0 0 0 1px #30303d; }

  .detail { display: grid; grid-template-columns: 37% 63%; border-block: 1px solid var(--line); }
  .detail section { min-width: 0; }
  .detail section + section { border-left: 1px solid var(--line); }
  .panel-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; height: 48px; padding: 0 20px; background: var(--strip); }
  .detail section:first-child .panel-head, .prompt-body { padding-left: clamp(20px, 2.6vw, 34px); }
  h4 { min-width: 0; color: #9c9fb3; font-size: 14px; font-weight: 610; }
  .panel-head a { flex: none; gap: 4px; color: var(--accent); font-size: 13px; }
  .panel-head a:hover, .install a:hover, .person a:hover { color: white; }
  .copy-prompt { min-height: 30px; padding: 0 10px; gap: 6px; border-radius: 8px; color: white; background: #14141d; box-shadow: inset 0 0 0 1px #ffffff38; font-size: 12.5px; }
  .copy-prompt:hover { background: #30303d; }
  .prompt-body { padding-block: 18px 22px; padding-right: 22px; }
  .prompt { color: var(--ink); font-size: 16px; line-height: 1.5; text-wrap: pretty; }
  .status { font-size: 13px; }
  .summary { margin-top: 12px; font-size: 14px; line-height: 1.5; text-wrap: pretty; }
  h5 { margin: 18px 0 8px; color: #9c9fb3; font-size: 13px; font-weight: 610; }
  .outputs { display: flex; flex-wrap: wrap; gap: 6px; padding: 0; list-style: none; }
  .outputs li { display: flex; align-items: center; gap: 6px; padding: 4px 9px; border-radius: 7px; color: #d7d9e4; background: #1c1c2a; font-size: 12px; }
  .outputs svg { flex: none; color: var(--accent); }
  .outputs li, .code-name, pre { font-family: ui-monospace, 'Cascadia Code', Consolas, Menlo, monospace; }
  .code-name { font-size: 12.5px; font-weight: 560; overflow-wrap: anywhere; }
  pre {
    margin: 0;
    padding: 14px 0;
    min-height: calc(12 * 1.55em + 28px);
    overflow-x: auto;
    scrollbar-width: thin;
    scrollbar-color: #3b3b4d transparent;
    color: #d7d9e4;
    font-size: 12.5px;
    line-height: 1.55;
    counter-reset: line;
  }
  pre:focus-visible { outline-offset: -3px; }
  code { font: inherit; }
  .code-line { display: block; width: max-content; padding-right: 16px; white-space: pre; font-feature-settings: 'calt' 0, 'liga' 0; }
  .code-line::before {
    counter-increment: line;
    content: counter(line);
    display: inline-block;
    width: 2.6em;
    margin-right: 1.2em;
    color: #7b7d93;
    text-align: right;
  }
  .comment { color: #8f92a8; font-style: italic; }
  .string { color: #8fe0bd; }
  .keyword { color: var(--accent); }
  .number { color: #ffc98a; }
  .type { color: #8ecbff; }
  .call { color: #f3d9ff; }

  .install { display: flex; align-items: center; justify-content: space-between; gap: 14px 24px; padding: 20px clamp(20px, 2.6vw, 34px); }
  .install h4 { color: var(--ink); font-size: 16px; font-weight: 650; }
  .install p { margin-top: 3px; font-size: 14px; }
  .actions { flex: none; display: flex; align-items: center; gap: 20px; }
  .actions > a { gap: 6px; min-height: 43px; color: var(--accent); }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
}
@media screen and (max-width: 940px) {
  .flow { grid-template-columns: minmax(0, 225px) minmax(0, 1fr) auto minmax(0, 1fr) minmax(0, 225px); }
  .core { width: 72px; height: 72px; }
}
@media screen and (max-width: 700px) {
  /* The columns stack, so the lines and center box go. */
  .flow { display: flex; flex-direction: column; align-items: stretch; padding-block: 20px 22px; }
  .wires, .core { display: none; }
  /* Two cards a row keep both people's skills on one screen. */
  .skills { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .skills button { padding: 0 11px; font-size: 13px; }
  .skills i { display: none; }
  .person.right { margin-top: 10px; }
  .detail { grid-template-columns: 100%; }
  .detail section + section { border-left: 0; border-top: 1px solid var(--line); }
  .install { flex-direction: column; align-items: stretch; }
  .actions { flex-direction: row-reverse; justify-content: flex-end; }
}
@media print {
  .flow, .detail, .install, .copy .intro { display: none; }
  .copy { display: grid; gap: 3px; }
  h3 { font-size: 10pt; }
}
</style>
