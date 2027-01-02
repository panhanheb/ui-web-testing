<script setup lang="ts">
import { ArrowUpRight, Check, ChevronDown, Copy, Download, Terminal, X } from '@lucide/vue'

const props = defineProps<{ library: SkillLibrary, selected?: string }>()
const agents = {
  codex: 'Codex',
  'claude-code': 'Claude Code',
  cursor: 'Cursor',
  'gemini-cli': 'Gemini CLI',
  'github-copilot': 'GitHub Copilot',
  opencode: 'OpenCode',
}
const dialog = useTemplateRef('dialog')
const code = useTemplateRef('code')
const uid = useId()
const skillId = ref('')
// Start from the skill selected on the page.
watch(() => props.selected, (id) => { skillId.value = id ?? props.library.skills[0]?.id ?? '' }, { immediate: true })
const skill = computed(() => props.library.skills.find(item => item.id === skillId.value))
const agent = ref('codex')
const scope = ref('project')
const command = computed(() =>
  `npx skills add ${skill.value?.source ?? props.library.repository} --skill ${skillId.value} -a ${agent.value}${scope.value === 'global' ? ' --global' : ''}`,
)
const copyState = ref<'ready' | 'copied' | 'manual'>('ready')
watch(command, () => { copyState.value = 'ready' })

async function copyCommand() {
  const value = command.value
  try {
    await navigator.clipboard.writeText(value)
    if (command.value === value && dialog.value?.open) copyState.value = 'copied'
  } catch {
    if (command.value !== value || !dialog.value?.open || !code.value) return
    window.getSelection()?.selectAllChildren(code.value)
    copyState.value = 'manual'
  }
}
</script>

<template>
  <button class="install-button" type="button" aria-haspopup="dialog" @click="dialog?.showModal()">
    <Download :size="16" aria-hidden="true" /> Install skill
  </button>
  <dialog
    ref="dialog" class="skill-dialog" :aria-labelledby="`${uid}-title`"
    @click.self="dialog?.close()" @close="copyState = 'ready'"
  >
    <div class="install-panel">
      <div class="install-heading">
        <span class="terminal"><Terminal :size="20" aria-hidden="true" /></span>
        <h2 :id="`${uid}-title`">Install skill</h2>
        <button type="button" class="close" aria-label="Close installer" @click="dialog?.close()">
          <X :size="20" aria-hidden="true" />
        </button>
      </div>
      <div>
        <div class="skill-heading">
          <label :for="`${uid}-skill`">Skill</label>
          <a
            :href="skillUrl(library, skillId)"
            target="_blank" rel="noopener"
          >Review skill <ArrowUpRight :size="14" aria-hidden="true" /></a>
        </div>
        <div class="picker">
          <select :id="`${uid}-skill`" v-model="skillId" :aria-describedby="`${uid}-summary`">
            <option v-for="item in library.skills" :key="item.id" :value="item.id">{{ item.title }}</option>
          </select>
          <ChevronDown :size="16" aria-hidden="true" />
        </div>
        <p :id="`${uid}-summary`">{{ skill?.summary }}</p>
      </div>
      <div class="targets">
        <label>
          Coding agent
          <span class="picker">
            <select v-model="agent">
              <option v-for="(name, id) in agents" :key="id" :value="id">{{ name }}</option>
            </select>
            <ChevronDown :size="16" aria-hidden="true" />
          </span>
        </label>
        <label>
          Install for
          <span class="picker">
            <select v-model="scope">
              <option value="project">This project</option>
              <option value="global">All projects</option>
            </select>
            <ChevronDown :size="16" aria-hidden="true" />
          </span>
        </label>
      </div>
      <div>
        <p class="instruction">
          Run this in {{ scope === 'project' ? 'your project folder' : 'a terminal' }} with Node.js and Git installed.
        </p>
        <code ref="code">
          <template v-for="(part, index) in command.split(' ')" :key="index">{{ index ? ' ' : '' }}<span>{{ part }}</span></template>
        </code>
        <button class="copy" type="button" @click="copyCommand">
          <component :is="copyState === 'copied' ? Check : Copy" :size="16" aria-hidden="true" />
          {{ copyState === 'copied' ? 'Command copied' : 'Copy command' }}
        </button>
        <div role="status">
          <p v-if="copyState === 'manual'">Clipboard access is blocked. Copy the command above manually.</p>
          <span v-if="copyState === 'copied'" class="sr-only">Command copied to clipboard.</span>
        </div>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.install-button, .copy {
  min-height: 43px;
  padding-inline: 16px;
  color: #14141d;
  background: var(--ink);
  border-radius: 10px;
}
.install-button { position: relative; z-index: 2; }
.install-button:hover, .copy:hover { background: #dedfe5; }
:global(html:has(.skill-dialog[open])) { overflow: hidden; }
.skill-dialog {
  width: min(490px, 92vw);
  max-height: 90dvh;
  padding: 0;
  background: var(--card);
  color: var(--ink);
  border: 1px solid var(--edge, #36364b);
  border-radius: 18px;
  box-shadow: 0 24px 80px #0009;
  font-size: 14px;
  line-height: 1.5;
  overscroll-behavior: contain;
}
.skill-dialog::backdrop { background: #030307b8; backdrop-filter: blur(6px); }
.install-panel { display: grid; gap: 22px; padding: clamp(18px, 5vw, 28px); }
.install-heading, .skill-heading { display: flex; align-items: center; gap: 12px; }
.terminal, .close { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 11px; }
.terminal { background: var(--tile, #1e1938); color: var(--accent); }
h2 { font-size: 24px; line-height: 1.2; letter-spacing: -.04em; }
.close { margin-left: auto; color: #b4b7c7; }
.close:hover { background: var(--line); color: white; }
.skill-heading { justify-content: space-between; }
.skill-heading a { font-size: 13px; color: var(--accent); gap: 4px; }
.skill-heading a:hover { text-decoration: underline; }
label { font-weight: 620; }
.targets { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.picker { display: block; position: relative; margin-top: 7px; }
.picker svg { position: absolute; right: 12px; top: 14px; pointer-events: none; color: #b4b7c7; }
select {
  appearance: none;
  width: 100%;
  height: 44px;
  padding: 0 32px 0 12px;
  border: 1px solid var(--edge, #39394d);
  border-radius: 10px;
  background: var(--tile, #1a1a26);
  color: inherit;
  font: 520 14px 'DM Sans Variable', system-ui, sans-serif;
  cursor: pointer;
}
select:hover { border-color: #6a6a85; }
p { color: #b4b7c7; margin: 8px 0 0; text-wrap: pretty; }
.instruction { margin: 0 0 10px; }
code {
  display: block;
  padding: 14px;
  border-radius: 10px;
  background: var(--surface);
  border: 1px solid var(--line);
  color: var(--code, #c9bcff);
  font: 13px/1.65 ui-monospace, monospace;
  overflow-wrap: anywhere;
  text-wrap: balance;
  user-select: all;
}
/* Wrap between arguments so flags and hyphenated skill names stay readable. */
code span { display: inline-block; max-width: 100%; }
.copy { width: 100%; margin-top: 14px; }
@media (max-width: 420px) {
  .targets { grid-template-columns: minmax(0, 1fr); }
  .install-panel { gap: 16px; }
}
@media (max-width: 389px) {
  .install-button { padding-inline: 8px; gap: 6px; font-size: 13px; }
}
@media (scripting: none), print { .install-button, .skill-dialog { display: none; } }
</style>
