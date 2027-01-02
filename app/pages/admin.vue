<script setup lang="ts">
import { ArrowUpRight, LogOut, Lock } from '@lucide/vue'
import type { AdminFieldInfo } from '~/components/AdminField.vue'

useSeoMeta({ title: 'Admin', robots: 'noindex, nofollow' })

interface Saved { version: number, content: SiteContent | null, versions: { id: number, savedAt: string }[] }
const copy = <T>(value: T): T => JSON.parse(JSON.stringify(value))

const view = ref<'loading' | 'login' | 'edit' | 'broken'>('loading')
const problem = ref('')
const draft = ref<SiteContent>()
const savedText = ref('')
const version = ref(0)
const versions = ref<Saved['versions']>([])
const errors = ref<ContentErrors>({})
const notice = ref<{ kind: 'good' | 'bad', text: string }>()
const busy = ref(false)
const changed = computed(() => !!draft.value && JSON.stringify(draft.value) !== savedText.value)

/** What to tell the person, by the answer of the server. */
function explain(error: unknown) {
  const { statusCode, statusMessage } = error as { statusCode?: number, statusMessage?: string }
  if (statusCode === 401) return 'You have been logged out. Log in again. Your changes are still here.'
  if (statusCode === 409) return 'A newer version was saved in another window. Copy what you need, then reload this page.'
  if (statusCode === 422) return 'Some fields need a change. They are marked in red.'
  if (statusCode === 429) return 'Too many tries. Wait 15 minutes, then try again.'
  if (statusCode === 503) return `${statusMessage || 'The admin page is not set up yet'}.`
  return statusCode ? 'The server had a problem. Try again.' : 'No connection. Check your internet and try again.'
}
function accept(saved: Saved) {
  version.value = saved.version
  versions.value = saved.versions
  draft.value = copy(saved.content ?? defaultContent)
  savedText.value = JSON.stringify(draft.value)
  errors.value = {}
}
async function load() {
  try {
    const saved = await $fetch<Saved>('/api/admin/content')
    // After logging in again, keep the changes that are not saved yet.
    if (!changed.value) accept(saved)
    view.value = 'edit'
  } catch (error) {
    if ((error as { statusCode?: number }).statusCode === 401) view.value = 'login'
    else {
      problem.value = explain(error)
      view.value = 'broken'
    }
  }
}
onMounted(load)

const email = ref('')
const password = ref('')
const loginError = ref('')
async function logIn() {
  busy.value = true
  loginError.value = ''
  try {
    await $fetch('/api/admin/login', { method: 'POST', body: { email: email.value, password: password.value } })
    password.value = ''
    notice.value = undefined
    await load()
  } catch (error) {
    loginError.value = (error as { statusCode?: number }).statusCode === 401 ? 'That email or password is not right.' : explain(error)
  }
  busy.value = false
}
async function logOut() {
  if (changed.value && !window.confirm('Log out without saving your changes?')) return
  try {
    await $fetch('/api/admin/logout', { method: 'POST' })
    draft.value = undefined
    notice.value = undefined
    view.value = 'login'
  } catch (error) { notice.value = { kind: 'bad', text: explain(error) } }
}

const site = useSavedContent()
async function save() {
  if (!draft.value || busy.value) return
  const checked = checkContent(draft.value)
  errors.value = checked.errors
  if (Object.keys(checked.errors).length) return showErrors()
  busy.value = true
  try {
    const saved = await $fetch<Saved>('/api/admin/content', { method: 'PUT', body: { base: version.value, content: checked.content } })
    accept(saved)
    site.value = copy(saved.content)
    notice.value = { kind: 'good', text: 'Saved. Your website is updated.' }
  } catch (error) {
    const { statusCode, data } = error as { statusCode?: number, data?: { data?: ContentErrors } }
    notice.value = { kind: 'bad', text: explain(error) }
    if (statusCode === 401) view.value = 'login'
    if (statusCode === 422) { errors.value = data?.data ?? {}; showErrors() }
  }
  busy.value = false
}
function discard() {
  draft.value = JSON.parse(savedText.value)
  errors.value = {}
  notice.value = undefined
}

/** Names tie people to their work and packages, so a new name changes everywhere. */
function rename(from: string, to: string) {
  const content = draft.value!
  if (!from) return
  if (content.name === from) content.name = to
  for (const item of [...content.work, ...content.packages]) if (item.owner === from) item.owner = to
}
function change(item: object, key: string, value: string) {
  const [group, name] = key.split('.')
  const target = item as Record<string, unknown>
  if (name) { (target[group!] as Record<string, string>)[name] = value; return }
  if (key === 'label' && draft.value!.team.includes(item as SiteContent['team'][number])) {
    const before = String(target.label)
    // Two people can share a name while one is being typed.
    if (draft.value!.team.filter(member => member.label === before).length === 1) rename(before, value)
  }
  target[key] = value
}
function renameOwner(to: string) {
  const content = draft.value!
  const member = content.team.find(({ label }) => label === content.name)
  if (member) change(member, 'label', to)
  content.name = to
}

const owners = computed(() => draft.value?.team.map(({ label }) => ({ value: label, label: label || 'No name yet' })) ?? [])
const profileFields: AdminFieldInfo[] = [
  { key: 'name', label: 'Name', hint: 'Also changes your card in the team.' },
  { key: 'role', label: 'Role', hint: 'The big title at the top.' },
  { key: 'location', label: 'Location' },
  { key: 'github', label: 'GitHub', kind: 'url', hint: 'Your photo comes from here.' },
  { key: 'bio', label: 'Short introduction', kind: 'long', hint: 'Google and chat apps show it too.' },
  { key: 'telegram', label: 'Telegram username', hint: 'Without @. Leave empty to hide the button.' },
  { key: 'email', label: 'Email', kind: 'email', hint: 'Everyone can see it. Leave empty to hide the button.' },
]
const teamFields: AdminFieldInfo[] = [
  { key: 'label', label: 'Name' },
  { key: 'description', label: 'Role' },
  { key: 'links.GitHub', label: 'GitHub', kind: 'url', hint: 'The photo and the GitHub page come from here.' },
  { key: 'links.Facebook', label: 'Facebook', kind: 'url' },
  { key: 'links.X', label: 'X', kind: 'url' },
  { key: 'links.Telegram', label: 'Telegram', kind: 'url' },
]
const workFields = computed<AdminFieldInfo[]>(() => [
  { key: 'label', label: 'Title' },
  { key: 'owner', label: 'Made by', kind: 'select', options: owners.value },
  { key: 'description', label: 'Description', kind: 'long' },
  { key: 'url', label: 'Link', kind: 'url', hint: 'GitHub or any website. Leave empty for no button.' },
])
const iconLabels: Record<ServiceIcon, string> = { phone: 'Phone', design: 'Pencil and ruler', package: 'Box', bot: 'Robot', tools: 'Wrench', code: 'Code' }
const serviceFields: AdminFieldInfo[] = [
  { key: 'label', label: 'Title' },
  { key: 'icon', label: 'Icon', kind: 'select', options: serviceIconNames.map(value => ({ value, label: iconLabels[value] })) },
  { key: 'description', label: 'Description', kind: 'long' },
]
const skillFields: AdminFieldInfo[] = [
  { key: 'area', label: 'Area' },
  { key: 'list', label: 'Technologies', hint: 'Put a comma between them, such as Flutter, Dart' },
]
const packageFields = computed<AdminFieldInfo[]>(() => [
  { key: 'name', label: 'Name on pub.dev', hint: 'Version, points and downloads come from pub.dev.' },
  { key: 'owner', label: 'Made by', kind: 'select', options: owners.value },
  { key: 'summary', label: 'Description', kind: 'long' },
  { key: 'install', label: 'Packages to install', hint: 'Only when people need more than this one.' },
])
const blankMember = (): SiteContent['team'][number] => ({ label: '', description: '', links: { GitHub: '', Facebook: '', X: '', Telegram: '' } })

const tabs = [
  { id: 'profile', label: 'Profile' }, { id: 'work', label: 'Work' }, { id: 'packages', label: 'Packages' }, { id: 'team', label: 'Team' },
  { id: 'services', label: 'Services' }, { id: 'skills', label: 'Skills' }, { id: 'history', label: 'History' },
] as const
type Tab = typeof tabs[number]['id']
const tab = ref<Tab>('profile')
const tabOf = (path: string): Tab => tabs.find(({ id }) => id === path.split('.')[0])?.id ?? 'profile'
const badTabs = computed(() => new Set(Object.keys(errors.value).map(tabOf)))
async function showErrors() {
  notice.value = { kind: 'bad', text: explain({ statusCode: 422 }) }
  if (!badTabs.value.has(tab.value)) tab.value = tabs.find(({ id }) => badTabs.value.has(id))!.id
  await nextTick()
  await nextTick()
  document.querySelector<HTMLElement>('.panel [aria-invalid="true"]')?.focus()
}

const when = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' })
async function bringBack(id: number) {
  if (changed.value && !window.confirm('Replace your unsaved changes with this version?')) return
  try {
    draft.value = copy(id ? (await $fetch<{ content: SiteContent }>(`/api/admin/versions/${id}`)).content : defaultContent)
    errors.value = {}
    notice.value = { kind: 'good', text: 'This version is open. Look through it, then press Save to put it on your website.' }
  } catch (error) { notice.value = { kind: 'bad', text: explain(error) } }
}

function warn(event: BeforeUnloadEvent) { if (changed.value) event.preventDefault() }
onMounted(() => window.addEventListener('beforeunload', warn))
onBeforeUnmount(() => window.removeEventListener('beforeunload', warn))
onBeforeRouteLeave(() => !changed.value || window.confirm('Leave without saving your changes?'))
watch(changed, (now) => { if (now && notice.value?.text.startsWith('Saved')) notice.value = undefined })
</script>

<template>
  <main class="admin">
    <p v-if="view === 'loading'" class="center" role="status">Loading…</p>

    <div v-else-if="view === 'broken'" class="center">
      <div class="box">
        <h1>Admin</h1>
        <p role="alert">{{ problem }}</p>
        <button class="main-button" type="button" @click="load">Try again</button>
      </div>
    </div>

    <div v-else-if="view === 'login'" class="center">
      <form class="box" @submit.prevent="logIn">
        <span class="lock" aria-hidden="true"><Lock :size="20" /></span>
        <h1>Admin</h1>
        <p>{{ notice?.text ?? 'Log in to change your website.' }}</p>
        <label for="email">Email</label>
        <input id="email" v-model="email" type="email" autocomplete="username" required maxlength="200" :aria-invalid="!!loginError" aria-describedby="login-error">
        <label for="password">Password</label>
        <input id="password" v-model="password" type="password" autocomplete="current-password" required maxlength="200" :aria-invalid="!!loginError" aria-describedby="login-error">
        <p id="login-error" class="error" role="alert">{{ loginError }}</p>
        <button class="main-button" type="submit" :disabled="busy">{{ busy ? 'Logging in…' : 'Log in' }}</button>
        <NuxtLink to="/">Back to website</NuxtLink>
      </form>
    </div>

    <template v-else-if="draft">
      <header>
        <h1>Admin</h1>
        <NuxtLink to="/" target="_blank">View website <ArrowUpRight :size="16" aria-hidden="true" /></NuxtLink>
        <button type="button" @click="logOut"><LogOut :size="16" aria-hidden="true" /> Log out</button>
      </header>
      <nav aria-label="Parts of the website">
        <button v-for="{ id, label } in tabs" :key="id" type="button" :aria-current="tab === id ? 'page' : undefined" @click="tab = id">
          {{ label }}<span v-if="badTabs.has(id)" class="dot"><span class="sr-only"> needs a change</span></span>
        </button>
      </nav>

      <section class="panel" :aria-label="tabs.find(item => item.id === tab)?.label">
        <div v-if="tab === 'profile'" class="card form">
          <AdminField
            v-for="field in profileFields" :key="field.key" :field="field" :error="errors[field.key]"
            :model-value="String(draft[field.key as 'role'])"
            @update:model-value="field.key === 'name' ? renameOwner($event) : draft[field.key as 'role'] = $event"
          />
        </div>
        <AdminList
          v-else-if="tab === 'work'" v-model="draft.work" name="work" noun="project" :fields="workFields" :errors="errors"
          :blank="() => ({ label: '', url: '', description: '', owner: draft!.name })" :title="item => item.label" :detail="item => item.owner" @change="change"
        />
        <AdminList
          v-else-if="tab === 'packages'" v-model="draft.packages" name="packages" noun="package" :fields="packageFields" :errors="errors"
          :blank="() => ({ name: '', owner: draft!.name, summary: '', install: '' })" :title="item => item.name" :detail="item => item.owner" @change="change"
        />
        <AdminList
          v-else-if="tab === 'team'" v-model="draft.team" name="team" noun="person" :fields="teamFields" :errors="errors"
          :blank="blankMember" :title="item => item.label" :detail="item => item.description" @change="change"
        />
        <AdminList
          v-else-if="tab === 'services'" v-model="draft.services" name="services" noun="service" :fields="serviceFields" :errors="errors"
          :blank="() => ({ label: '', description: '', icon: 'code' as const })" :title="item => item.label" :detail="item => item.description" @change="change"
        />
        <AdminList
          v-else-if="tab === 'skills'" v-model="draft.skills" name="skills" noun="area" :fields="skillFields" :errors="errors"
          :blank="() => ({ area: '', list: '' })" :title="item => item.area" :detail="item => item.list" @change="change"
        />
        <div v-else class="history">
          <p>Each save is kept here, up to the last 50. Open an older one to bring it back.</p>
          <ol>
            <li v-for="item in versions" :key="item.id">
              <span>{{ when.format(new Date(item.savedAt)) }} <small v-if="item.id === version">On the website now</small></span>
              <button type="button" :aria-label="`Open the version from ${when.format(new Date(item.savedAt))}`" @click="bringBack(item.id)">Open</button>
            </li>
            <li>
              <span>Original content <small>{{ version ? 'From before the first save' : 'On the website now' }}</small></span>
              <button type="button" aria-label="Open the original content" @click="bringBack(0)">Open</button>
            </li>
          </ol>
        </div>
      </section>

      <div class="save-bar">
        <p :class="notice?.kind" role="status">{{ notice?.text ?? (changed ? 'You have unsaved changes.' : 'Everything is saved.') }}</p>
        <button type="button" :disabled="!changed || busy" @click="discard">Discard</button>
        <button class="main-button" type="button" :disabled="!changed || busy" @click="save">{{ busy ? 'Saving…' : 'Save' }}</button>
      </div>
    </template>
  </main>
</template>

<style scoped>
.admin {
  --accent: #e6bd94;
  --ink: #f8efe5;
  --muted: #aba096;
  --line: #332b24;
  --edge: #5a4b3d;
  --card: #100e0c;
  width: min(92%, 860px);
  margin-inline: auto;
  color: #cbc2b8;
  line-height: 1.5;
}
h1 { margin: 0; color: var(--ink); font-size: 28px; font-weight: 700; letter-spacing: -.03em; }
p { margin: 0; }
button, a { border-radius: 10px; }
:is(button, a, input):focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
button:disabled { opacity: .45; cursor: default; }
.main-button { min-height: 46px; padding: 0 22px; color: #17120d; background: var(--accent); }
.main-button:hover:not(:disabled) { background: #f0d3b2; }

.center { display: grid; place-items: center; min-height: 100svh; padding-block: 24px; }
.box { display: grid; gap: 10px; width: min(100%, 380px); padding: 28px; border: 1px solid var(--line); border-radius: 20px; background: var(--card); }
.lock { display: grid; place-items: center; width: 44px; height: 44px; border: 1px solid #4d3a29; border-radius: 12px; color: var(--accent); background: #1f1710; }
.box label { margin-top: 12px; color: var(--ink); font-size: 14px; font-weight: 600; }
.box input { min-height: 48px; padding: 0 13px; border: 1px solid var(--edge); border-radius: 10px; color: var(--ink); background: #0a0909; font-size: 16px; }
.box input[aria-invalid='true'] { border-color: #f08a7c; }
.box .main-button { margin-top: 6px; }
.box a { min-height: 44px; color: var(--muted); }
.box a:hover { color: var(--ink); }
.error { color: #ffa99d; font-size: 14px; }
.error:empty { display: none; }

header { display: flex; align-items: center; gap: 8px; padding-block: 24px 16px; }
header h1 { margin-right: auto; }
header :is(a, button) { min-height: 44px; padding: 0 12px; color: var(--muted); }
header :is(a, button):hover { color: var(--ink); background: #1a1510; }
nav { display: flex; gap: 4px; margin-bottom: 20px; padding: 4px; overflow-x: auto; border: 1px solid var(--line); border-radius: 14px; background: var(--card); scrollbar-width: none; }
nav button { position: relative; flex: 1 0 auto; min-height: 44px; padding: 0 14px; color: var(--muted); }
nav button:hover { color: var(--ink); }
nav [aria-current] { color: var(--ink); background: #2e2217; }
nav button:focus-visible { outline-offset: -2px; }
.dot { width: 7px; height: 7px; border-radius: 50%; background: #f08a7c; }
.panel { padding-bottom: 130px; }
.card { padding: 22px; border: 1px solid var(--line); border-radius: 16px; background: var(--card); }
.form { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 20px 18px; }

.history ol { display: grid; gap: 8px; margin: 16px 0 0; padding: 0; list-style: none; }
.history li { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 10px 10px 18px; border: 1px solid var(--line); border-radius: 14px; color: var(--ink); background: var(--card); }
.history small { display: block; color: var(--muted); font-size: 13px; }
.history button, .save-bar button:not(.main-button) { min-height: 44px; padding: 0 16px; border: 1px solid var(--edge); color: var(--ink); }
.history button:hover, .save-bar button:not(.main-button):hover:not(:disabled) { background: #2a221a; }

.save-bar { position: fixed; z-index: 5; bottom: max(14px, env(safe-area-inset-bottom)); left: 50%; display: flex; align-items: center; gap: 8px; width: min(92%, 860px); padding: 10px 10px 10px 18px; border: 1px solid var(--edge); border-radius: 16px; background: #17130ff5; box-shadow: 0 16px 40px #000c; transform: translateX(-50%); }
.save-bar p { flex: 1; min-width: 0; font-size: 14px; line-height: 1.35; }
.save-bar .good { color: #b9dfae; }
.save-bar .bad { color: #ffa99d; }
.save-bar button { flex: none; }
@media (max-width: 560px) {
  header { gap: 0; }
  header h1 { font-size: 23px; }
  header :is(a, button) { gap: 5px; padding-inline: 7px; font-size: 13px; }
  .card { padding: 18px 16px; }
  .save-bar { padding-left: 14px; }
  .save-bar .main-button, .save-bar button:not(.main-button) { padding-inline: 14px; }
}
</style>
