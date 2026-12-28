<script setup lang="ts">
import { ArrowUpRight, Check, FileText, Link, LoaderCircle, Plus, Star } from '@lucide/vue'

const examples = ['panhanheb/myskill', 'MrVannet/skills', 'anthropics/skills']
const input = ref('')
const state = ref<'idle' | 'loading' | 'done' | 'error'>('idle')
const loadingMore = ref(false)
const asked = ref('')
const message = ref('')
const found = shallowRef<FoundSkills>()
const selected = ref('')
const linkState = ref<'ready' | 'copied' | 'manual'>('ready')
const field = useTemplateRef('field')
const id = useId()

const skills = computed(() => found.value?.library.skills ?? [])
const skill = computed(() => skills.value.find(item => item.id === selected.value))
let request: AbortController | undefined
onBeforeUnmount(() => request?.abort())

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}

async function search(value = input.value) {
  request?.abort()
  const current = request = new AbortController()
  input.value = value
  found.value = undefined
  selected.value = ''
  linkState.value = 'ready'
  loadingMore.value = false
  const name = parseRepository(value)
  if (!name) {
    state.value = 'error'
    message.value = 'Enter a GitHub repository, such as owner/repo or its link.'
    field.value?.focus()
    return
  }
  asked.value = name
  state.value = 'loading'
  message.value = `Looking for skills in ${name}`
  try {
    const signal = AbortSignal.any([current.signal, AbortSignal.timeout(20000)])
    let result = await findRepository(name, signal)
    // Skip past files that are not valid skills.
    do result = await readSkills(result, signal)
    while (!result.library.skills.length && result.remaining.length)
    if (current.signal.aborted) return
    found.value = result
    selected.value = result.library.skills[0]?.id ?? ''
    const count = result.library.skills.length
    message.value = !count
      ? `${result.repository.name} has no skills${result.partial ? ' in the files GitHub listed' : ' yet'}. Here is the repository.`
      : result.remaining.length
        ? `Here are the first ${plural(count, 'skill')} in ${result.repository.name}. Pick one to install.`
        : `Found ${plural(count, 'skill')} in ${result.repository.name}. Pick one to install.`
    state.value = 'done'
    // Keep the search in the address, so the page can be shared or reloaded.
    const url = new URL(location.href)
    url.searchParams.set('skills', result.repository.name)
    history.replaceState(history.state, '', url)
  } catch (error) {
    if (current.signal.aborted) return
    state.value = 'error'
    message.value = (error as Error).name === 'TimeoutError' ? 'GitHub took too long to answer. Try again.' : (error as Error).message
  }
}

async function more() {
  const current = request
  if (!found.value || !current || loadingMore.value) return
  loadingMore.value = true
  try {
    const result = await readSkills(found.value, current.signal)
    if (!current.signal.aborted) found.value = result
  } catch { /* A new search replaced this one. */ }
  if (!current.signal.aborted) loadingMore.value = false
}

async function copyLink() {
  const url = new URL(location.href)
  url.hash = 'add-skill'
  try {
    await navigator.clipboard.writeText(url.href)
    linkState.value = 'copied'
  } catch {
    linkState.value = 'manual'
  }
}

onMounted(() => {
  const shared = new URLSearchParams(location.search).get('skills')
  if (shared) search(shared)
})
</script>

<template>
  <div id="add-skill" class="skill-finder">
    <div class="ask">
      <h3>Add your skill</h3>
      <p>Enter your GitHub repository to see its skills here, share them and install them from the command line.</p>
      <form @submit.prevent="search()">
        <label class="sr-only" :for="`${id}-repo`">GitHub repository</label>
        <input
          :id="`${id}-repo`" ref="field" v-model="input" type="text" placeholder="owner/repo or GitHub link"
          autocomplete="off" autocapitalize="off" spellcheck="false" :aria-invalid="state === 'error'" :aria-describedby="`${id}-status`"
        >
        <button type="submit"><Plus :size="17" aria-hidden="true" /> Add skills</button>
      </form>
      <p class="examples">
        Try
        <button v-for="example in examples" :key="example" type="button" @click="search(example)">{{ example }}</button>
      </p>
    </div>

    <p :id="`${id}-status`" class="sr-only" role="status">{{ message }}</p>

    <!-- The answer is built piece by piece, the way an agent streams an interface (A2UI). -->
    <div v-if="state !== 'idle'" class="surface" :class="state" :aria-busy="state === 'loading'">
      <p :key="message" class="says" aria-hidden="true">
        <LoaderCircle v-if="state === 'loading'" class="spin" :size="17" />
        <span v-for="(word, i) in message.split(' ')" :key="i" class="word" :style="{ '--i': i }">{{ word }}{{ ' ' }}</span>
      </p>

      <ul v-if="state === 'loading'" class="list" aria-hidden="true">
        <li v-for="i in 6" :key="i" class="ghost" :style="{ '--i': i }"><span /><span /><span /></li>
      </ul>

      <a v-else-if="state === 'error' && asked && parseRepository(input)" class="fallback build" :href="`https://github.com/${asked}`" target="_blank" rel="noopener">
        Open {{ asked }} on GitHub <ArrowUpRight :size="15" aria-hidden="true" />
      </a>

      <template v-else-if="found && skills.length">
        <ul class="list" :aria-label="`Skills in ${found.repository.name}`">
          <li v-for="(item, i) in skills" :key="item.id" class="build" :style="{ '--i': i % 12 }">
            <button type="button" :aria-pressed="item.id === selected" @click="selected = item.id">
              <strong><FileText :size="15" aria-hidden="true" /> {{ item.title }}</strong>
              <span>{{ item.summary }}</span>
            </button>
          </li>
        </ul>
        <button v-if="found.remaining.length" class="more" type="button" :disabled="loadingMore" @click="more">
          {{ loadingMore ? 'Loading' : 'Show more skills' }}
        </button>
        <div v-if="skill" class="bar build" :style="{ '--i': Math.min(skills.length, 12) }">
          <div>
            <h4>{{ skill.title }}</h4>
            <p>Anyone can publish a skill. Read it before you install it.</p>
          </div>
          <div class="actions">
            <button type="button" @click="copyLink">
              <component :is="linkState === 'copied' ? Check : Link" :size="15" aria-hidden="true" />
              {{ linkState === 'copied' ? 'Link copied' : 'Share' }}
            </button>
            <a :href="skill.url" target="_blank" rel="noopener">Read the skill <ArrowUpRight :size="15" aria-hidden="true" /></a>
            <SkillInstaller :key="found.repository.name" :library="found.library" :selected="skill.id" />
          </div>
          <p class="note" role="status">
            <template v-if="linkState === 'manual'">Clipboard access is blocked. Copy the link from the address bar.</template>
            <span v-else-if="linkState === 'copied'" class="sr-only">Link copied to clipboard.</span>
          </p>
        </div>
      </template>

      <div v-else-if="found" class="repo build">
        <img :src="found.repository.avatar" alt="" width="52" height="52">
        <div>
          <h4>{{ found.repository.name }}</h4>
          <p v-if="found.repository.description">{{ found.repository.description }}</p>
          <p class="facts">
            <span v-if="found.repository.language">{{ found.repository.language }}</span>
            <span><Star :size="14" aria-hidden="true" /> {{ plural(found.repository.stars, 'star') }}</span>
          </p>
          <p>To add a skill, put a <code>SKILL.md</code> with a name and description in <code>skills/your-skill/</code>.</p>
        </div>
        <a :href="found.repository.url" target="_blank" rel="noopener">View on GitHub <ArrowUpRight :size="16" aria-hidden="true" /></a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.skill-finder {
  /* Not hidden: that would stop the install bar from sticking. */
  overflow: clip;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: var(--card);
  scroll-margin-top: 24px;
}
h3, h4, p, ul { margin: 0; }
h3, h4 { color: var(--ink); line-height: 1.25; }
h3 { margin-bottom: 6px; font-size: clamp(25px, 2vw, 30px); font-weight: 680; letter-spacing: -.04em; }
h4 { font-size: 16px; font-weight: 650; overflow-wrap: anywhere; }
ul { padding: 0; list-style: none; }
.ask { padding: clamp(24px, 2.6vw, 34px) clamp(20px, 2.6vw, 34px); }
.ask > p { max-width: 64ch; text-wrap: pretty; }
form { display: flex; gap: 10px; max-width: 620px; margin-top: 20px; }
input {
  flex: 1;
  min-width: 0;
  height: 46px;
  padding: 0 14px;
  border: 1px solid #55556e;
  border-radius: 10px;
  color: var(--ink);
  background: #1a1a26;
  font-size: 16px;
}
input::placeholder { color: #9c9fb3; }
input[aria-invalid='true'] { border-color: #ff9a9a; }
form button { flex: none; height: 46px; padding-inline: 16px; border-radius: 10px; color: #14141d; background: var(--ink); }
form button:hover { background: #dedfe5; }
.examples { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 14px; margin-top: 12px; font-size: 13.5px; }
.examples button { min-height: 28px; color: var(--accent); font-size: 13.5px; }
.examples button:hover, .bar a:hover, .bar .actions > button:hover { color: white; }

.surface { padding: 22px clamp(20px, 2.6vw, 34px) 26px; border-top: 1px solid var(--line); }
.says { color: var(--ink); font-size: 16px; font-weight: 560; overflow-wrap: anywhere; }
.error .says { color: #ffb4b4; }
.spin { margin-right: 8px; vertical-align: -3px; color: var(--accent); }
.list { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-top: 18px; }
.list button, .ghost { width: 100%; height: 128px; padding: 15px 16px; border-radius: 12px; background: #171722; }
.list button {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: flex-start;
  gap: 7px;
  color: #a3a6b8;
  text-align: left;
  white-space: normal;
}
.list button:hover { background: #1c1c27; }
.list [aria-pressed='true'] { background: #251f42; box-shadow: inset 0 0 0 1.5px var(--accent); }
.list strong { display: flex; align-items: center; gap: 7px; min-width: 0; color: var(--ink); font-size: 14.5px; font-weight: 620; line-height: 1.3; overflow-wrap: anywhere; }
.list strong svg { color: var(--accent); }
.list button span { display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 3; font-size: 13.5px; font-weight: 450; line-height: 1.45; }
.ghost { display: grid; align-content: start; gap: 11px; }
.ghost span { height: 11px; border-radius: 6px; background: #2a2a3a; }
.ghost span:first-child { width: 55%; height: 14px; }
.ghost span:last-child { width: 78%; }
.more { min-height: 40px; margin-top: 12px; padding-inline: 14px; border-radius: 10px; color: white; background: #14141d; box-shadow: inset 0 0 0 1px #ffffff38; }
.more:hover { background: #30303d; }
.more:disabled { color: #a3a6b8; cursor: wait; }

.bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px 24px; margin-top: 20px; }
.bar p { font-size: 14px; }
.actions { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 20px; }
.actions > :is(a, button) { gap: 6px; min-height: 43px; }
.actions > :is(a, button:not([aria-haspopup])) { color: var(--accent); }
.note { flex-basis: 100%; }
.repo { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 16px; margin-top: 18px; padding: 18px; border-radius: 14px; background: #171722; }
.repo img { border-radius: 12px; }
.repo p { margin-top: 4px; font-size: 14px; line-height: 1.5; text-wrap: pretty; }
.facts, .facts span { display: flex; align-items: center; gap: 5px; }
.facts { gap: 14px; }
.repo > a { min-height: 43px; padding-inline: 16px; border-radius: 10px; color: #14141d; background: var(--ink); }
.repo > a:hover { background: #dedfe5; }
code { color: #c9bcff; font: 13px ui-monospace, 'Cascadia Code', Consolas, monospace; }
.fallback { margin-top: 10px; gap: 5px; color: var(--accent); white-space: normal; }
.sr-only { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); }

@media (prefers-reduced-motion: no-preference) {
  .word { animation: word .3s calc(var(--i) * 35ms) both; }
  .build { animation: build .5s calc(120ms + var(--i, 0) * 70ms) cubic-bezier(.2, .8, .2, 1) both; }
  .ghost { animation: ghost 1.3s calc(var(--i) * 110ms) ease-in-out infinite alternate; }
  .spin { animation: spin .9s linear infinite; }
}
@keyframes word { from { opacity: 0; filter: blur(4px); } }
@keyframes build { from { opacity: 0; transform: translateY(14px) scale(.97); filter: blur(5px); } }
@keyframes ghost { from { opacity: .35; } }
@keyframes spin { to { transform: rotate(1turn); } }

@media (max-width: 940px) { .list { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 700px) {
  .list { grid-template-columns: 100%; }
  .list button, .ghost { height: auto; min-height: 92px; }
  .list button span { -webkit-line-clamp: 2; }
  /* Keep the install button in reach while choosing from a long list. */
  .bar { position: sticky; bottom: 0; z-index: 3; gap: 4px; margin: 16px -20px -26px; padding: 12px 20px 14px; border-top: 1px solid var(--line); background: var(--card); }
  .bar p { font-size: 13px; }
  .repo { grid-template-columns: auto minmax(0, 1fr); align-items: start; }
  .repo > a { grid-column: 1 / -1; }
}
@media (max-width: 480px) { form { flex-direction: column; } input { flex: none; } }
@media (scripting: none), print { .skill-finder { display: none; } }
</style>
