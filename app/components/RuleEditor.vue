<script setup lang="ts">
import { Check, ChevronDown, Copy, FileText, FolderOpen } from '@lucide/vue'

const route = useRoute()
const id = useId()
const selected = ref(0)
const view = ref<'Source' | 'Preview'>('Source')
const open = ref(true)
const file = computed(() => workflows[selected.value]!)
const blocks = computed(() => markdownBlocks(file.value.source))

/** Color Markdown by line, and the code between its fences by token. */
const lines = computed(() => {
  let code = false
  let prose = false
  return file.value.source.split('\n').map((text) => {
    if (text.startsWith('```')) {
      code = !code
      prose = text === '```md'
      return [{ text, kind: 'mark' }]
    }
    if (code) return prose ? [{ text, kind: undefined }] : highlight(text)
    if (text.startsWith('#')) return [{ text, kind: 'heading' }]
    const [, mark, rest] = text.match(/^([->] )(.*)$/) ?? []
    return mark ? [{ text: mark, kind: 'mark' }, { text: rest!, kind: mark === '> ' ? 'string' : undefined }] : [{ text, kind: undefined }]
  })
})

// A link such as /skills#clean-architecture opens that file. Servers never see the hash.
function openLinked() {
  const index = workflows.findIndex(item => `#${item.id}` === route.hash)
  if (index >= 0) selected.value = index
}
onMounted(openLinked)
watch(() => route.hash, openLinked)

const source = useTemplateRef('source')
const copyState = ref<'ready' | 'copied' | 'manual'>('ready')
watch([selected, view], () => { copyState.value = 'ready' })
async function copy() {
  const current = selected.value
  try {
    await navigator.clipboard.writeText(file.value.source)
    if (selected.value === current) copyState.value = 'copied'
  } catch {
    view.value = 'Source'
    await nextTick()
    if (source.value) window.getSelection()?.selectAllChildren(source.value)
    copyState.value = 'manual'
  }
}
</script>

<template>
  <div class="editor">
    <div class="explorer">
      <h2>Explorer</h2>
      <button class="folder" type="button" :aria-expanded="open" :aria-controls="`${id}-files`" @click="open = !open">
        <ChevronDown :size="15" aria-hidden="true" /> <FolderOpen :size="15" aria-hidden="true" /> rules
      </button>
      <div v-show="open" :id="`${id}-files`" class="files" role="tablist" aria-label="Rule files" aria-orientation="vertical" @keydown="moveTab">
        <button
          v-for="(item, i) in workflows" :id="item.id" :key="item.id" type="button" role="tab"
          :aria-selected="i === selected" :aria-controls="`${id}-panel`" :tabindex="i === selected ? 0 : -1" @click="selected = i"
        >
          <FileText :size="15" aria-hidden="true" /> {{ item.id }}.md
        </button>
      </div>
    </div>

    <div :id="`${id}-panel`" class="pane" role="tabpanel" :aria-labelledby="file.id">
      <div class="bar">
        <p class="open-file"><FileText :size="15" aria-hidden="true" /> {{ file.id }}.md</p>
        <div class="tools">
          <div class="views" role="group" aria-label="View">
            <button v-for="item in (['Source', 'Preview'] as const)" :key="item" type="button" :aria-pressed="view === item" @click="view = item">{{ item }}</button>
          </div>
          <button class="copy" type="button" @click="copy">
            <component :is="copyState === 'copied' ? Check : Copy" :size="14" aria-hidden="true" /> {{ copyState === 'copied' ? 'Copied' : 'Copy' }}
          </button>
        </div>
      </div>
      <p role="status" class="notice">
        <template v-if="copyState === 'manual'">Clipboard access is blocked. Copy the selected text manually.</template>
        <span v-else-if="copyState === 'copied'" class="sr-only">File copied to clipboard.</span>
      </p>

      <div v-if="view === 'Source'" :key="file.id" ref="source" class="source" tabindex="0" role="region" :aria-label="`Source of ${file.id}.md`">
        <div v-for="(tokens, i) in lines" :key="i" class="line"><span v-for="(token, k) in tokens" :key="k" :class="token.kind">{{ token.text }}</span>{{ '\n' }}</div>
      </div>
      <div v-else :key="`${file.id}-preview`" class="preview" tabindex="0" role="region" :aria-label="`Preview of ${file.id}.md`">
        <template v-for="(block, i) in blocks" :key="i">
          <h2 v-if="block.kind === 'h1'">{{ block.text }}</h2>
          <h3 v-else-if="block.kind === 'h2'">{{ block.text }}</h3>
          <blockquote v-else-if="block.kind === 'quote'">{{ block.text }}</blockquote>
          <ul v-else-if="block.kind === 'list'"><li v-for="item in block.lines" :key="item">{{ item }}</li></ul>
          <pre v-else-if="block.kind === 'code'"><code><template v-for="(line, k) in block.lines" :key="k"><span v-for="(token, n) in block.prose ? [{ text: line, kind: undefined }] : highlight(line)" :key="n" :class="token.kind">{{ token.text }}</span>{{ '\n' }}</template></code></pre>
          <p v-else>{{ block.text }}</p>
        </template>
      </div>
      <div class="status-line"><span>Markdown</span><span>{{ lines.length }} lines</span></div>
    </div>
  </div>
</template>

<style scoped>
h2, h3, p, ul, pre, blockquote { margin: 0; }
.editor { --rim: #2a2a33; display: grid; grid-template-columns: 250px minmax(0, 1fr); overflow: hidden; border: 1px solid var(--rim); border-radius: 16px; background: #101014; }
.explorer { padding: 14px 8px; border-right: 1px solid var(--rim); background: #16161b; }
.explorer h2 { padding: 2px 10px 10px; color: #a3a6b8; font-size: 13px; font-weight: 600; }
.folder, .files button { justify-content: flex-start; width: 100%; min-height: 36px; padding: 0 10px; border-radius: 7px; color: #c6c9d6; font-size: 13.5px; font-weight: 500; }
.folder { gap: 6px; color: white; font-weight: 620; }
.folder[aria-expanded='false'] svg:first-child { rotate: -90deg; }
.files { display: grid; gap: 1px; }
.files button { padding-left: 32px; scroll-margin-top: 50vh; }
.files svg, .open-file svg { color: #8ecbff; }
.folder:hover, .files button:hover { color: white; background: #202027; }
.files [aria-selected='true'], .files [aria-selected='true']:hover { color: white; background: #302a52; }

.pane { display: flex; flex-direction: column; min-width: 0; }
.bar { display: flex; align-items: stretch; justify-content: space-between; gap: 10px; border-bottom: 1px solid var(--rim); background: #16161b; }
.open-file { display: flex; align-items: center; gap: 8px; min-height: 48px; margin-bottom: -1px; padding: 0 18px; border-right: 1px solid var(--rim); color: white; background: #101014; font-size: 13.5px; box-shadow: inset 0 2px var(--accent); }
.tools { display: flex; align-items: center; gap: 8px; padding: 6px 10px; }
.views { display: flex; padding: 2px; border-radius: 9px; background: #0c0c10; }
.views button, .copy { min-height: 34px; padding: 0 12px; border-radius: 7px; color: #b4b7c7; font-size: 13px; }
.views button:hover, .copy:hover { color: white; background: #202027; }
.views [aria-pressed='true'], .views [aria-pressed='true']:hover { color: white; background: #302a52; }
.copy { gap: 6px; border: 1px solid #3a3a46; color: white; }
.notice:not(:empty) { font-size: 13px; }
.notice { padding-inline: 18px; color: #ffc98a; }

.source, .preview { height: 620px; overflow-y: auto; scrollbar-width: thin; scrollbar-color: #3b3b4d transparent; }
.source:focus-visible, .preview:focus-visible { outline-offset: -3px; }
.source, pre { font-family: ui-monospace, 'Cascadia Code', Consolas, Menlo, monospace; font-size: 13.5px; font-weight: 400; font-feature-settings: 'calt' 0, 'liga' 0; }
.source { padding: 16px 0; color: #d7d9e4; line-height: 1.65; counter-reset: line; }
.line { position: relative; padding: 0 20px 0 62px; white-space: pre-wrap; overflow-wrap: anywhere; }
.line:hover { background: #18181e; }
.line::before { counter-increment: line; content: counter(line); position: absolute; left: 0; width: 42px; color: #7b7d93; text-align: right; }
.heading { color: #c0b2ff; font-weight: 700; }
.mark { color: #ffc98a; }
.comment { color: #8f92a8; font-style: italic; }
.string { color: #8fe0bd; }
.keyword { color: var(--accent); }
.number { color: #ffc98a; }
.type { color: #8ecbff; }
.call { color: #f3d9ff; }

.preview { padding: 30px clamp(20px, 4vw, 44px) 40px; }
.preview > * { max-width: 640px; }
.preview h2, .preview h3 { color: var(--ink); }
.preview h2 { font-size: 28px; font-weight: 690; line-height: 1.2; letter-spacing: -.03em; }
.preview h3 { margin: 28px 0 9px; font-size: 18px; font-weight: 650; }
.preview h2 + p { margin-top: 8px; }
.preview ul { display: grid; gap: 7px; padding-left: 20px; }
.preview li::marker { color: var(--accent); }
.preview blockquote { padding: 14px 18px; border-radius: 10px; color: var(--ink); background: #1c1930; }
.preview pre { padding: 16px 18px; overflow-x: auto; border-radius: 10px; color: #d7d9e4; background: #0a0a0d; line-height: 1.6; }
.preview code { font: inherit; }
.status-line { display: flex; justify-content: space-between; margin-top: auto; padding: 6px 18px; border-top: 1px solid var(--rim); color: #a3a6b8; background: #16161b; font-size: 12.5px; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

@media (max-width: 800px) {
  .editor { grid-template-columns: minmax(0, 1fr); }
  .explorer { border-right: 0; border-bottom: 1px solid var(--rim); }
  .explorer h2 { display: none; }
  .files button { min-height: 42px; }
  .source, .preview { height: auto; min-height: 420px; }
}
@media (max-width: 560px) {
  .bar { flex-wrap: wrap; gap: 0; }
  .open-file { width: 100%; border-right: 0; }
  .tools { width: 100%; justify-content: space-between; border-top: 1px solid var(--rim); }
  .views button, .copy { min-height: 42px; }
  .source, pre { font-size: 12.5px; }
  .line { padding: 0 12px 0 44px; }
  .line::before { width: 30px; }
}
</style>
