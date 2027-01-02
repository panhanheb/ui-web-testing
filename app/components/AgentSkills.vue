<script setup lang="ts">
import { ArrowUpRight, Check, Copy, FileText, MessageSquareCode, Plus, Sparkles } from '@lucide/vue'

const { githubPage } = useCreator()
const props = defineProps<{
  /** Each person gets a list in the first card. */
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

// Circuit lines from the edges of the art to the chip, and the pads where some of them end.
const traces = [
  'M52 28L74 50H165', 'M0 118H34L66 75H165', 'M80 126L106 100H165',
  'M255 50H318L340 28H372', 'M255 75H330L364 41H420', 'M255 100H300L322 122H388',
]
const pads = [[50, 26], [78, 128], [374, 28], [390, 122]]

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
      <div>
        <p class="tag" aria-hidden="true"><span><Sparkles :size="14" /></span> Skills</p>
        <h3>{{ label }}</h3>
      </div>
      <p v-for="group in groups" :key="group.library.repository" class="print-only">{{ group.description }} github.com/{{ group.library.repository }}</p>
      <p class="intro">Skills by {{ names }} that teach AI coding agents to build apps. Pick one to see a prompt and the code it leads to.</p>
    </div>

    <div class="cards">
      <div class="card pick">
        <div class="frame">
          <div v-for="column in columns" :key="column.owner" class="group">
            <div class="person">
              <img v-if="column.photo" :src="column.photo" alt="" width="30" height="30">
              <strong>{{ column.owner }}</strong>
              <NuxtLink :to="githubPage(`https://github.com/${column.library.repository}`)" :aria-label="`Repository and GitHub activity of ${column.owner}`">
                Repository <ArrowUpRight :size="13" aria-hidden="true" />
              </NuxtLink>
            </div>
            <div
              class="skills" role="tablist" :aria-label="`Skills by ${column.owner}`"
              aria-orientation="vertical" @keydown="moveTab"
            >
              <button
                v-for="(item, i) in column.skills" :id="`${id}-${item.index}`" :key="item.title"
                type="button" role="tab" :aria-selected="item.index === selected" :aria-controls="`${id}-panel`"
                :tabindex="item.index === selected || (!i && skill.owner !== column.owner) ? 0 : -1" @click="selected = item.index"
              >
                <component :is="item.icon" :size="16" aria-hidden="true" />
                {{ item.title }}
              </button>
            </div>
          </div>
        </div>
        <div class="caption">
          <div>
            <h4>Pick a skill</h4>
            <p>Each one is a set of instructions that a coding agent reads before it starts.</p>
          </div>
        </div>
      </div>

      <div :id="`${id}-panel`" class="panel" role="tabpanel" :aria-labelledby="`${id}-${selected}`">
        <div class="card work">
          <div class="frame">
            <div class="step">
              <i><component :is="skill.icon" :size="20" aria-hidden="true" /></i>
              <div><h5>Skill</h5><p>{{ skill.title }}</p></div>
            </div>
            <span class="plus" aria-hidden="true"><Plus :size="12" /></span>
            <div class="step lit">
              <i><MessageSquareCode :size="20" aria-hidden="true" /></i>
              <div>
                <h5>Example prompt</h5>
                <p ref="prompt" class="prompt">{{ skill.prompt }}</p>
                <button class="copy-prompt" type="button" @click="copyPrompt">
                  <component :is="copyState === 'copied' ? Check : Copy" :size="13" aria-hidden="true" />
                  {{ copyState === 'copied' ? 'Copied' : 'Copy prompt' }}
                </button>
                <div role="status" class="status">
                  <template v-if="copyState === 'manual'">Clipboard access is blocked. Copy the selected text manually.</template>
                  <span v-else-if="copyState === 'copied'" class="sr-only">Prompt copied to clipboard.</span>
                </div>
              </div>
            </div>
            <span class="plus" aria-hidden="true"><Plus :size="12" /></span>
            <div class="step">
              <i><FileText :size="20" aria-hidden="true" /></i>
              <div>
                <h5 :id="`${id}-files`">Files to expect</h5>
                <ul class="outputs" :aria-labelledby="`${id}-files`">
                  <li v-for="file in skill.files" :key="file">{{ file }}</li>
                </ul>
              </div>
            </div>
          </div>
          <div class="caption">
            <div>
              <h4>{{ skill.title }}</h4>
              <p>{{ skill.summary }} <template v-if="skill.partOf">Part of the {{ skill.partOf }} skill.</template></p>
            </div>
            <a class="round" :href="skillUrl(skill.library, skill.id)" target="_blank" rel="noopener" :aria-label="`Read the ${skill.partOf || skill.title} skill`">
              <ArrowUpRight :size="18" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div class="card install">
          <div class="circuit" aria-hidden="true">
            <svg viewBox="0 0 420 150" preserveAspectRatio="xMidYMid slice">
              <defs>
                <linearGradient :id="`${id}-in`" gradientUnits="userSpaceOnUse" x1="0" x2="165"><stop stop-color="#a8703c" /><stop offset="1" stop-color="#f3cfa0" /></linearGradient>
                <linearGradient :id="`${id}-out`" gradientUnits="userSpaceOnUse" x1="255" x2="420"><stop stop-color="#a8703c" /><stop offset="1" stop-color="#f3cfa0" /></linearGradient>
              </defs>
              <path v-for="trace in traces" :key="trace" :d="trace" />
              <circle v-for="[x, y] in pads" :key="`${x}-${y}`" :cx="x" :cy="y" r="2.5" />
              <!-- A new key replays the light for each skill. -->
              <g :key="selected" class="light">
                <path :d="traces[1]" pathLength="1" :stroke="`url(#${id}-in)`" />
                <path :d="traces[4]" pathLength="1" :stroke="`url(#${id}-out)`" />
              </g>
            </svg>
            <div class="chip"><span><component :is="skill.icon" :size="24" /></span></div>
          </div>
          <div class="caption">
            <div>
              <h4>Add it to your coding agent</h4>
              <p>Works with Codex, Claude Code, Cursor and more.</p>
            </div>
            <SkillInstaller :library="skill.library" :selected="skill.id" />
          </div>
        </div>

        <div class="card sample">
          <h4 class="code-name">{{ skill.files[0] }}</h4>
          <pre tabindex="0" :aria-label="`Code sample: ${skill.files[0]}`"><code><span
            v-for="(tokens, i) in lines" :key="i" class="code-line"
          ><span v-for="(token, k) in tokens" :key="k" :class="token.kind">{{ token.text }}</span>{{ '\n' }}</span></code></pre>
          <div class="caption">
            <div>
              <h4>The code it leads to</h4>
              <p>A short sample from the skill.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
h3, h4, h5, p, ul { margin: 0; }
h3, h4, h5 { color: var(--ink); line-height: 1.25; }
@media screen {
  .agent-skills {
    --tile: #161310;
    --rim: #332b24;
    --glow: linear-gradient(120deg, #a8703c, #f3cfa0);
    position: relative;
  }
  .print-only { display: none; }
  .copy { position: relative; display: flex; align-items: end; justify-content: space-between; gap: 16px 40px; padding: 14px 0 26px; }
  /* The faint word behind the heading. */
  .copy::before {
    content: 'SKILLS' / '';
    position: absolute;
    z-index: -1;
    left: 50%;
    bottom: -6px;
    translate: -50%;
    font-size: clamp(90px, 15vw, 184px);
    font-weight: 800;
    line-height: .8;
    letter-spacing: -.03em;
    color: transparent;
    background: linear-gradient(#1f1a15, #0b0a0a 95%);
    background-clip: text;
    pointer-events: none;
  }
  .agent-skills { isolation: isolate; }
  .tag { display: inline-flex; align-items: center; gap: 9px; padding: 4px 15px 4px 4px; border: 1px solid var(--rim); border-radius: 20px; color: var(--ink); background: #12100e; font-size: 13px; font-weight: 600; }
  .tag span { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: #2a231d; }
  h3 { margin-top: 12px; font-size: clamp(27px, 2.7vw, 36px); font-weight: 600; letter-spacing: -.03em; }
  .intro { max-width: 46ch; font-size: 15px; line-height: 1.5; text-wrap: pretty; }

  .cards { display: grid; grid-template: 'pick work install' auto 'pick work sample' 1fr / minmax(0, 29fr) minmax(0, 31fr) minmax(0, 40fr); gap: 10px; }
  .panel { display: contents; }
  .card { min-width: 0; display: flex; flex-direction: column; overflow: hidden; border: 1px solid var(--rim); border-radius: 18px; background: linear-gradient(#0c0b0a, #12100e); }
  .pick { grid-area: pick; }
  .work { grid-area: work; }
  .install { grid-area: install; }
  .sample { grid-area: sample; }
  .frame { flex: 1; margin: 8px 8px 0; padding: 14px; border: 1px solid var(--rim); border-radius: 12px; background: #0a0909; }
  .caption { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 18px 20px 20px; }
  h4 { font-size: 15.5px; font-weight: 650; }
  .caption p { margin-top: 5px; font-size: 14px; line-height: 1.45; text-wrap: pretty; }
  .round { flex: none; width: 44px; height: 44px; border: 1px solid var(--rim); border-radius: 50%; color: white; background: #1f1a15; }
  .round:hover { background: #30271f; border-color: #8a7259; }

  .pick .frame { display: flex; flex-direction: column; justify-content: space-between; gap: 18px; }
  .person { display: flex; align-items: center; gap: 9px; margin-bottom: 9px; font-size: 14px; }
  .person img { width: 30px; height: 30px; border-radius: 50%; object-fit: cover; }
  .person strong { color: var(--ink); font-weight: 640; }
  .person a { gap: 3px; min-height: 30px; margin-left: auto; color: #b0a59a; font-size: 12.5px; }
  .person a:hover { color: white; }
  .skills { display: grid; gap: 6px; }
  .skills button {
    justify-content: flex-start;
    gap: 11px;
    min-height: 44px;
    padding: 5px 13px;
    border: 1px solid var(--rim);
    border-radius: 10px;
    color: #bfb5aa;
    background: var(--tile);
    line-height: 1.25;
    text-align: left;
    white-space: normal;
  }
  .skills button:hover { color: white; background: #1f1a15; }
  .skills [aria-selected='true'], .step.lit i {
    border-color: transparent;
    color: white;
    background: linear-gradient(#251b12, #251b12) padding-box, var(--glow) border-box;
  }
  .skills [aria-selected='true']:hover { background: linear-gradient(#2e2217, #2e2217) padding-box, var(--glow) border-box; }

  .work .frame { display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .step { display: flex; gap: 13px; width: 100%; padding: 6px; border: 1px solid var(--rim); border-radius: 12px; background: var(--tile); }
  .step > div { flex: 1; min-width: 0; align-self: center; padding: 3px 6px 3px 0; }
  .step i { flex: none; display: grid; place-items: center; width: 46px; height: 46px; border: 1px solid #40352b; border-radius: 9px; color: white; background: #211b16; }
  h5 { color: #b0a59a; font-size: 12.5px; font-weight: 560; }
  .step p { margin-top: 2px; color: var(--ink); font-size: 15px; line-height: 1.45; text-wrap: pretty; }
  .plus { position: relative; display: grid; place-items: center; width: 22px; height: 22px; margin: 9px 0; border-radius: 50%; color: white; background: #2a231d; }
  .plus::before, .plus::after { content: ''; position: absolute; left: 50%; width: 1px; height: 9px; background: #463a2f; }
  .plus::before { bottom: 100%; }
  .plus::after { top: 100%; }
  .copy-prompt { min-height: 30px; margin-top: 9px; padding: 0 10px; gap: 6px; border: 1px solid #463a2f; border-radius: 8px; color: white; background: #211b16; font-size: 12.5px; }
  .copy-prompt:hover { background: #30271f; }
  .status { font-size: 13px; }
  .outputs { display: grid; gap: 2px; margin-top: 4px; padding: 0; list-style: none; }
  .outputs li, .code-name, pre { font-family: ui-monospace, 'Cascadia Code', Consolas, Menlo, monospace; }
  .outputs li { color: #e0d7cc; font-size: 12.5px; overflow-wrap: anywhere; }

  .circuit { position: relative; display: grid; place-items: center; height: 150px; }
  .circuit > svg { position: absolute; width: max(100%, 420px); height: 150px; fill: none; stroke: #3f342a; }
  .light path { stroke-width: 1.6; stroke-dasharray: 1 1; animation: light 1.1s ease-out; }
  .chip { position: relative; display: grid; place-items: center; width: 92px; height: 92px; border: 1px solid #55473a; border-radius: 18px; background: linear-gradient(145deg, #2e2620, #14110e); box-shadow: 0 0 0 4px #0c0b0a, 0 14px 34px #000; }
  .chip span { display: grid; place-items: center; width: 50px; height: 50px; border: 1px solid #5e4e3f; border-radius: 12px; color: white; background: linear-gradient(145deg, #3b3027, #1d1814); }
  .install .caption { padding-top: 6px; }

  .code-name { align-self: flex-start; max-width: calc(100% - 28px); margin: 14px 14px 0; padding: 5px 12px; border: 1px solid var(--rim); border-radius: 16px; background: #1b1613; font-size: 12px; font-weight: 560; overflow-wrap: anywhere; }
  pre {
    flex: 1;
    margin: 0;
    padding: 12px 0 6px;
    min-height: calc(13 * 1.55em + 18px);
    overflow-x: auto;
    scrollbar-width: thin;
    scrollbar-color: #4a3e33 transparent;
    color: #e0d7cc;
    font-size: 12px;
    line-height: 1.55;
    counter-reset: line;
  }
  pre:focus-visible { outline-offset: -3px; }
  code { font: inherit; }
  .code-line { display: block; width: max-content; padding-right: 8px; white-space: pre; font-feature-settings: 'calt' 0, 'liga' 0; }
  .code-line::before {
    counter-increment: line;
    content: counter(line);
    display: inline-block;
    width: 2em;
    margin-right: 1em;
    color: #8f8376;
    text-align: right;
  }
  .comment { color: #a3978b; font-style: italic; }
  .string { color: #8fe0bd; }
  .keyword { color: var(--accent); }
  .number { color: #f0a58a; }
  .type { color: #8ecbff; }
  .call { color: #f2dcc4; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
}
@keyframes light { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@media (prefers-reduced-motion: reduce) { .light path { animation: none; } }
@media screen and (max-width: 1100px) {
  .cards { grid-template: 'pick work' auto 'install sample' auto / minmax(0, 1fr) minmax(0, 1fr); }
  .install { justify-content: center; }
  .install .caption { flex-direction: column; align-items: flex-start; }
}
@media screen and (max-width: 700px) {
  .copy { flex-direction: column; align-items: flex-start; padding-top: 0; }
  .copy::before { bottom: auto; top: 6px; }
  .cards { grid-template: 'pick' 'work' 'install' 'sample' / minmax(0, 1fr); }
  /* Two buttons a row keep both people's skills on one screen. */
  .skills { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .skills button { gap: 8px; padding-inline: 10px; font-size: 13px; }
}
@media screen and (max-width: 355px) {
  .skills button svg { display: none; }
  .outputs li { font-size: 11px; }
}
@media print {
  .cards, .copy .intro, .tag { display: none; }
  .copy { display: grid; gap: 3px; }
  h3 { font-size: 10pt; }
}
</style>
