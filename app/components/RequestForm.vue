<script setup lang="ts">
import { ArrowUpRight, BadgeCheck, CircleCheck, Plus, UserPlus, X } from '@lucide/vue'

const props = defineProps<{ kinds: RequestKind[] }>()
/** What the form says for each kind of request. */
const forms = {
  skill: { title: 'Send a skill', label: 'GitHub repository', example: 'owner/repo or GitHub link', wrong: 'Enter a GitHub repository, such as owner/repo or its link.' },
  package: { title: 'Send a package', label: 'Package name', example: 'my_package or pub.dev link', wrong: 'Enter the name of a package on pub.dev, or its link.' },
  'verify-package': { title: 'Verify a package', label: 'Package name', example: 'my_package or pub.dev link', wrong: 'Enter the name of a package on pub.dev, or its link.' },
  profile: { title: 'Verify a profile', label: 'GitHub username', example: 'username or GitHub link', wrong: 'Enter a GitHub username, or the link of a profile.' },
  join: { title: 'Join the team', label: 'GitHub username', example: 'username or GitHub link', wrong: 'Enter a GitHub username, or the link of a profile.' },
}
const icons = { skill: Plus, package: Plus, 'verify-package': BadgeCheck, profile: BadgeCheck, join: UserPlus }

const dialog = useTemplateRef('dialog')
const id = useId()
const kind = ref(props.kinds[0]!)
const form = computed(() => forms[kind.value])
/** These ask people to show on GitHub that it is theirs. */
const proving = computed(() => kind.value !== 'skill' && kind.value !== 'package')
function open(next: RequestKind) {
  if (kind.value !== next) again()
  kind.value = next
  dialog.value?.showModal()
}
const input = ref('')
const found = shallowRef<FoundSkills>()
const folder = ref('')
const sender = ref('')
const role = ref('')
const note = ref('')
const busy = ref<'find' | 'more' | 'send'>()
const problem = ref('')
const answer = ref('')
const done = useTemplateRef('done')
const list = useTemplateRef('list')
const skill = computed(() => found.value?.skills.find(item => item.folder === folder.value))

let request: AbortController | undefined
function start(kind: 'find' | 'more' | 'send') {
  request?.abort()
  request = new AbortController()
  busy.value = kind
  problem.value = ''
  return { current: request, signal: AbortSignal.any([request.signal, AbortSignal.timeout(20_000)]) }
}
onBeforeUnmount(() => request?.abort())
const explain = (error: unknown) => (error as Error).name === 'TimeoutError' ? 'GitHub took too long to answer. Try again.' : (error as Error).message

/** A different repository needs a new search. */
function change() {
  request?.abort()
  busy.value = undefined
  found.value = undefined
  problem.value = ''
}
async function find() {
  const name = parseRepository(input.value)
  if (!name) { problem.value = form.value.wrong; return }
  const { current, signal } = start('find')
  try {
    const result = await findSkills(name, signal)
    if (current.signal.aborted) return
    if (result.skills.length) {
      found.value = result
      folder.value = result.skills[0]!.folder
      await nextTick()
      list.value?.querySelector('input')?.focus()
    } else problem.value = 'No skills here yet. Add a SKILL.md with a name and description in skills/your-skill/.'
  } catch (error) {
    if (current.signal.aborted) return
    problem.value = explain(error)
  }
  busy.value = undefined
}
async function more() {
  const { current, signal } = start('more')
  try {
    const result = await readMoreSkills(found.value!, signal)
    if (current.signal.aborted) return
    found.value = result
  } catch (error) {
    if (current.signal.aborted) return
    problem.value = explain(error)
  }
  busy.value = undefined
}
const answers = {
  sent: 'Request sent. It shows on the website after an admin approves it.',
  waiting: 'This was already sent. It is waiting for an admin.',
  approved: 'This is already on the website.',
  rejected: 'This was sent before and was not approved.',
}
const verifyAnswers = {
  sent: 'Request sent. The blue tick shows after an admin approves it.',
  waiting: 'This was already sent. It is waiting for an admin.',
  approved: 'This is already verified.',
  rejected: 'This was sent before and was not approved.',
}
const joinAnswers = {
  sent: 'Request sent. You show in the team after an admin approves it.',
  waiting: 'This was already sent. It is waiting for an admin.',
  approved: 'You are already in the team.',
  rejected: 'This was sent before and was not approved.',
}
/** The link was not on the GitHub profile yet. */
const missing = ref(false)
async function send() {
  if (busy.value) return
  const isSkill = kind.value === 'skill'
  if (isSkill && !found.value) return find()
  if (!isSkill && !(kind.value === 'profile' || kind.value === 'join' ? parseProfile : parsePackage)(input.value)) { problem.value = form.value.wrong; return }
  const { current, signal } = start('send')
  try {
    const { status, confirmed } = await $fetch('/api/requests', {
      method: 'POST', signal, retry: 0,
      body: {
        kind: kind.value, sender: sender.value, note: note.value,
        ...(isSkill ? { repository: found.value!.repository, folder: folder.value } : { name: input.value, ...(kind.value === 'join' && { role: role.value }) }),
      },
    })
    if (current.signal.aborted) return
    answer.value = (kind.value === 'join' ? joinAnswers : proving.value ? verifyAnswers : answers)[status]
    missing.value = proving.value && !confirmed && (status === 'sent' || status === 'waiting')
    await nextTick()
    done.value?.focus()
  } catch (error) {
    if (current.signal.aborted) return
    const { statusCode, data } = error as { statusCode?: number, data?: { statusMessage?: string } }
    problem.value = statusCode === 429 ? 'You sent a lot at once. Wait 15 minutes, then try again.'
      : (statusCode && data?.statusMessage) || 'Could not send it. Check your connection and try again.'
  }
  busy.value = undefined
}
function again() {
  answer.value = ''
  missing.value = false
  input.value = ''
  note.value = ''
  change()
}
function closed() {
  request?.abort()
  busy.value = undefined
  if (answer.value) again()
}
</script>

<template>
  <div class="open">
    <button v-for="item in kinds" :key="item" type="button" aria-haspopup="dialog" @click="open(item)">
      <component :is="icons[item]" :size="19" aria-hidden="true" /> {{ forms[item].title }}
    </button>
  </div>
  <dialog ref="dialog" class="request-dialog" :aria-labelledby="`${id}-title`" @click.self="dialog?.close()" @close="closed">
    <div class="sheet">
      <div class="top">
        <h2 :id="`${id}-title`">{{ form.title }}</h2>
        <button type="button" aria-label="Close" @click="dialog?.close()"><X :size="20" aria-hidden="true" /></button>
      </div>

      <div v-if="answer" class="done">
        <CircleCheck :size="40" aria-hidden="true" />
        <p ref="done" tabindex="-1">{{ answer }}</p>
        <p v-if="missing" class="missing">We did not find <strong>{{ proofLink }}</strong> on the GitHub profile yet. Add it, then send this again so the admin can see that it is yours.</p>
        <div class="buttons">
          <button v-if="missing" type="button" @click="answer = ''; missing = false">Send again</button>
          <button v-else type="button" @click="again">Send another</button>
          <button class="main" type="button" @click="dialog?.close()">Done</button>
        </div>
      </div>

      <form v-else @submit.prevent="send">
        <div>
          <label :for="`${id}-repo`">{{ form.label }}</label>
          <div class="row">
            <input
              :id="`${id}-repo`" v-model="input" type="text" :placeholder="form.example" required maxlength="300"
              autocomplete="off" autocapitalize="off" spellcheck="false" :aria-describedby="`${id}-problem`" @input="change"
            >
            <button v-if="kind === 'skill' && !found" class="main" type="submit" :disabled="!!busy">{{ busy === 'find' ? 'Looking…' : 'Find skills' }}</button>
          </div>
        </div>

        <div v-if="proving" class="proof">
          <strong>Show that it is yours</strong>
          <p>
            Add <code>{{ proofLink }}</code> to the bio or website on {{ kind !== 'verify-package' ? 'your GitHub profile' : 'the GitHub profile that owns the package’s repository' }}.
            You can remove it after {{ kind === 'join' ? 'you are in the team' : 'you get the tick' }}.
          </p>
          <a href="https://github.com/settings/profile" target="_blank" rel="noopener">Edit my GitHub profile <ArrowUpRight :size="15" aria-hidden="true" /></a>
        </div>
        <template v-if="found || kind !== 'skill'">
          <fieldset v-if="found" ref="list">
            <legend>Skill</legend>
            <div class="skills">
              <label v-for="item in found.skills" :key="item.folder">
                <input v-model="folder" type="radio" :name="`${id}-skill`" :value="item.folder">
                <span><strong>{{ item.name }}</strong><small>{{ item.summary }}</small></span>
              </label>
              <button v-if="found.remaining.length" type="button" :disabled="!!busy" @click="more">{{ busy === 'more' ? 'Loading…' : 'Show more skills' }}</button>
            </div>
          </fieldset>
          <div>
            <label :for="`${id}-sender`">Your name</label>
            <input :id="`${id}-sender`" v-model="sender" type="text" required maxlength="60" autocomplete="name">
          </div>
          <div v-if="kind === 'join'">
            <label :for="`${id}-role`">Your role</label>
            <input :id="`${id}-role`" v-model="role" type="text" placeholder="Such as Mobile App Developer" required maxlength="80" autocomplete="organization-title">
          </div>
          <div>
            <label :for="`${id}-note`">Message <small>optional</small></label>
            <textarea :id="`${id}-note`" v-model="note" rows="3" maxlength="300" />
            <p v-if="kind === 'join'" class="hint">Your name, role and GitHub profile show in the team after an admin approves it. Only the admin sees your message.</p>
            <p v-else class="hint">It shows on the website after an admin approves it. Only the admin sees your name and message.</p>
          </div>
        </template>

        <p :id="`${id}-problem`" class="problem" role="alert">{{ problem }}</p>
        <div v-if="kind !== 'skill' || skill" class="buttons">
          <a v-if="found" :href="skillFileUrl({ repository: found.repository, folder })" target="_blank" rel="noopener">View on GitHub <ArrowUpRight :size="15" aria-hidden="true" /></a>
          <button class="main" type="submit" :disabled="!!busy">{{ busy === 'send' ? 'Sending…' : 'Send request' }}</button>
        </div>
      </form>
    </div>
  </dialog>
</template>

<style scoped>
/* The same look as the contact links next to them. */
.open { display: flex; flex-wrap: wrap; gap: 8px; }
.open button { gap: 10px; min-height: 48px; padding-inline: 18px; border: 1px solid var(--line); border-radius: 10px; color: var(--ink); background: var(--card); }
.open button:hover { border-color: #8a7259; background: #1f1a15; }
.main { flex: none; min-height: 46px; padding-inline: 18px; border-radius: 10px; color: #14110d; background: var(--accent); }
.main:hover:not(:disabled) { background: #f2d6b7; }
button:disabled { opacity: .55; cursor: default; }
:is(button, a, input, textarea):focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
:global(html:has(.request-dialog[open])) { overflow: hidden; }
dialog { scrollbar-width: thin; scrollbar-color: #5a4b3d transparent; width: min(540px, 92vw); max-height: 90dvh; padding: 0; border: 1px solid var(--edge); border-radius: 20px; color: #cbc2b8; background: var(--card); box-shadow: 0 24px 80px #000a; font-size: 15px; line-height: 1.5; overscroll-behavior: contain; }
dialog::backdrop { background: #050302bd; backdrop-filter: blur(6px); }
.sheet { padding: clamp(18px, 5vw, 28px); }
.top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
h2 { margin: 0; color: var(--ink); font-size: 24px; letter-spacing: -.03em; }
.top button { width: 44px; height: 44px; margin: -6px -8px -6px 0; border-radius: 12px; }
.top button:hover { background: var(--line); color: white; }
form { display: grid; gap: 20px; }
form > div, fieldset { min-width: 0; }
fieldset { margin: 0; padding: 0; border: 0; }
label, legend { display: block; margin-bottom: 7px; padding: 0; color: var(--ink); font-size: 14px; font-weight: 620; }
label > small { margin-left: 4px; color: #aba096; font-size: 13px; font-weight: 500; }
input:not([type='radio']), textarea { display: block; width: 100%; min-height: 46px; padding: 10px 13px; border: 1px solid #5a4b3d; border-radius: 10px; color: var(--ink); background: #0b0908; font: inherit; font-size: 16px; }
textarea { resize: vertical; }
input::placeholder { color: #94897e; }
.row { display: flex; gap: 10px; }
.row input { flex: 1; min-width: 0; }
.skills { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; max-height: 268px; padding: 3px; margin: -3px; overflow-y: auto; scrollbar-width: thin; }
.skills label { display: flex; gap: 12px; margin: 0; padding: 12px 14px; border: 1px solid var(--line); border-radius: 12px; cursor: pointer; transition: border-color .2s, background-color .2s; }
.skills label:hover { background: #17120e; }
.skills label:has(:checked) { border-color: var(--accent); background: #241a12; }
.skills input { flex: none; width: 17px; height: 17px; margin: 2px 0 0; accent-color: var(--accent); }
.skills span { min-width: 0; }
.skills strong { display: block; font-weight: 620; overflow-wrap: anywhere; }
.skills small { display: -webkit-box; margin: 0; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 2; color: #aba096; font-weight: 450; }
.skills button, .buttons button:not(.main) { min-height: 44px; padding-inline: 16px; border: 1px solid var(--edge); border-radius: 10px; }
.proof { padding: 14px 16px; border: 1px solid var(--line); border-radius: 12px; background: #17120e; }
.proof strong { color: var(--ink); font-size: 14px; font-weight: 620; }
.proof p { margin: 4px 0 2px; }
.proof code { color: var(--code); font: 14px ui-monospace, 'Cascadia Code', Consolas, monospace; overflow-wrap: anywhere; user-select: all; }
.proof a { min-height: 40px; gap: 5px; color: var(--accent); }
.proof a:hover { color: white; }
.hint { margin: 7px 0 0; color: #aba096; font-size: 13px; }
.problem { margin: 0; color: #ffa99d; }
.problem:empty { display: none; }
.buttons { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 16px; }
.buttons .main { margin-left: auto; }
.buttons a { min-height: 44px; gap: 5px; color: var(--accent); }
.buttons a:hover { color: white; }
.done { display: grid; justify-items: center; gap: 14px; padding-top: 6px; text-align: center; }
.done svg { color: #8fc48a; }
.done p { margin: 0 0 8px; color: var(--ink); font-size: 17px; outline: 0; text-wrap: balance; }
.done .missing { color: inherit; font-size: 15px; }
.missing strong { color: var(--ink); font-weight: 620; overflow-wrap: anywhere; }
.done .buttons { justify-content: center; }
.done .main { margin: 0; }
/* Two even columns on phones, as in the contact links. */
@media (min-width: 390px) and (max-width: 560px) { .open { display: grid; grid-template-columns: 1fr 1fr; } .open button { justify-content: flex-start; gap: 8px; padding-inline: 12px; } .open button:last-child:nth-child(odd) { grid-column: 1 / -1; } }
@media (max-width: 420px) { .row { flex-direction: column; } .row input { flex: none; } .buttons .main { flex: 1; } }
@media (prefers-reduced-motion: no-preference) {
  dialog[open] { animation: rise .3s cubic-bezier(.3, .8, .3, 1); }
  @keyframes rise { from { opacity: 0; transform: translateY(14px); } }
}
@media (scripting: none), print { .open, dialog { display: none; } }
</style>
