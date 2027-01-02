<script setup lang="ts">
import { ArrowUpRight, Briefcase, Eye, EyeOff, History, Inbox, Layers, LogOut, Package, Sparkles, UserRound, UsersRound } from '@lucide/vue'
import type { AdminFieldInfo } from '~/components/AdminField.vue'

useSeoMeta({ title: 'Admin', robots: 'noindex, nofollow' })
useHead({ htmlAttrs: { style: 'background:#0c0a08;scrollbar-gutter:stable;scrollbar-color:#4a3d31 #0c0a08' } })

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
    loadRequests()
  } catch (error) {
    if ((error as { statusCode?: number }).statusCode === 401) view.value = 'login'
    else {
      problem.value = explain(error)
      view.value = 'broken'
    }
  }
}
/** Skills and packages that visitors sent, what they want verified, and who wants to join. They are decided one by one, apart from the draft. */
const requests = ref<SiteRequest[]>([])
const requestProblem = ref('')
async function loadRequests() {
  try {
    requests.value = await $fetch<SiteRequest[]>('/api/admin/requests')
    requestProblem.value = ''
  } catch (error) { requestProblem.value = explain(error) }
}
function requestFailed(error: unknown) {
  const { statusCode } = error as { statusCode?: number }
  notice.value = { kind: 'bad', text: statusCode === 401 ? 'You have been logged out. Log in again.' : explain(error) }
  if (statusCode === 401) view.value = 'login'
}
onMounted(load)

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const loginError = ref('')
async function logIn() {
  busy.value = true
  loginError.value = ''
  try {
    await $fetch('/api/admin/login', { method: 'POST', body: { email: email.value, password: password.value } })
    password.value = ''
    showPassword.value = false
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
    // The Save button goes away, so keep the keyboard on the page.
    if (document.activeElement?.closest('.save-bar')) panel.value?.focus({ preventScroll: true })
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
/** People's photos come from their GitHub account. */
function photoOf(name: string) {
  const content = draft.value!
  const link = content.team.find(({ label }) => label === name)?.links.GitHub
  return githubPhoto(link || (name === content.name ? content.github : undefined), 96)
}
const aboutFields: AdminFieldInfo[] = [
  { key: 'name', label: 'Name', hint: 'Also changes your card in the team.' },
  { key: 'role', label: 'Role', hint: 'The big title at the top.' },
  { key: 'location', label: 'Location' },
  { key: 'bio', label: 'Short introduction', kind: 'long', hint: 'Google and chat apps show it too.' },
]
const contactFields: AdminFieldInfo[] = [
  { key: 'github', label: 'GitHub', kind: 'url', hint: 'Used by the GitHub button on your website.' },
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
  { id: 'profile', label: 'Profile', icon: UserRound, about: 'Your name, introduction and contact buttons.' },
  { id: 'work', label: 'Work', icon: Briefcase, about: 'The projects under Selected work.' },
  { id: 'packages', label: 'Packages', icon: Package, about: 'Flutter packages published on pub.dev.' },
  { id: 'team', label: 'Team', icon: UsersRound, about: 'The people on the site. Each one gets a profile page. People who joined with the form are under Requests.' },
  { id: 'services', label: 'Services', icon: Sparkles, about: 'What you offer.' },
  { id: 'skills', label: 'Skills', icon: Layers, about: 'The layers under Technical skills.' },
  { id: 'requests', label: 'Requests', icon: Inbox, about: 'Skills and packages that visitors sent, packages and profiles to verify, and people who want to join the team. Read one, then approve or reject it.' },
  { id: 'history', label: 'History', icon: History, about: 'Every save, up to the last 50. Open an older one to bring it back.' },
] as const
type Tab = typeof tabs[number]['id']
const tab = ref<Tab>('profile')
const current = computed(() => tabs.findIndex(({ id }) => id === tab.value))
const count = (id: Tab) => (id === 'profile' ? undefined : id === 'history' ? versions.value.length || undefined : id === 'requests' ? requests.value.filter(item => item.status === 'waiting').length || undefined : draft.value?.[id].length)
const panel = useTemplateRef<HTMLElement>('panel')
const menu = useTemplateRef<HTMLElement>('menu')
watch(tab, async () => {
  window.scrollTo({ top: 0, behavior: 'instant' })
  await nextTick()
  // On a phone the menu scrolls sideways.
  const button = menu.value?.querySelector<HTMLElement>('[aria-current]')
  if (button) menu.value!.scrollTo({ left: button.offsetLeft - (menu.value!.clientWidth - button.offsetWidth) / 2 })
})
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
    notice.value = { kind: 'good', text: changed.value ? 'This version is open. Look through it, then press Save to put it on your website.' : 'This version is already on your website.' }
  } catch (error) { notice.value = { kind: 'bad', text: explain(error) } }
}

function warn(event: BeforeUnloadEvent) { if (changed.value) event.preventDefault() }
function shortcut(event: KeyboardEvent) {
  if (view.value !== 'edit' || event.key.toLowerCase() !== 's' || !(event.ctrlKey || event.metaKey)) return
  event.preventDefault()
  if (changed.value) save()
}
onMounted(() => {
  window.addEventListener('beforeunload', warn)
  window.addEventListener('keydown', shortcut)
})
onBeforeUnmount(() => {
  window.removeEventListener('beforeunload', warn)
  window.removeEventListener('keydown', shortcut)
  clearTimeout(timer)
})
onBeforeRouteLeave(() => !changed.value || window.confirm('Leave without saving your changes?'))
// A mark goes away as soon as its field is right.
watch(draft, () => {
  const before = Object.keys(errors.value)
  if (!before.length || !draft.value) return
  const now = checkContent(draft.value).errors
  errors.value = Object.fromEntries(before.flatMap(path => (now[path] ? [[path, now[path]]] : [])))
  if (!Object.keys(errors.value).length && notice.value?.kind === 'bad') notice.value = undefined
}, { deep: true })
watch(changed, (now) => { if (now && notice.value?.text.startsWith('Saved')) notice.value = undefined })
/** Good news goes away by itself. Problems stay. */
let timer: ReturnType<typeof setTimeout> | undefined
watch([notice, changed], () => {
  clearTimeout(timer)
  if (notice.value?.kind === 'good' && !changed.value) timer = setTimeout(() => { notice.value = undefined }, 4000)
})
const message = computed(() => notice.value?.text ?? (changed.value ? 'You have unsaved changes.' : 'Everything is saved.'))
</script>

<template>
  <main class="admin" :class="{ shell: view === 'edit' }">
    <div v-if="view === 'loading'" class="center" role="status"><span class="spinner" aria-hidden="true" /><span class="sr-only">Loading…</span></div>

    <div v-else-if="view === 'broken'" class="center">
      <div class="box">
        <h1>Admin</h1>
        <p role="alert">{{ problem }}</p>
        <button class="main-button" type="button" @click="load">Try again</button>
      </div>
    </div>

    <div v-else-if="view === 'login'" class="center">
      <form class="box" @submit.prevent="logIn">
        <img src="/favicon.svg" alt="" width="48" height="48">
        <h1>Welcome back</h1>
        <p>{{ notice?.text ?? 'Log in to change your website.' }}</p>
        <label for="email">Email</label>
        <input id="email" v-model="email" type="email" autocomplete="username" required maxlength="200" :aria-invalid="!!loginError" aria-describedby="login-error">
        <label for="password">Password</label>
        <div class="secret">
          <input id="password" v-model="password" :type="showPassword ? 'text' : 'password'" autocomplete="current-password" required maxlength="200" :aria-invalid="!!loginError" aria-describedby="login-error">
          <button type="button" aria-label="Show password" :aria-pressed="showPassword" @click="showPassword = !showPassword"><component :is="showPassword ? EyeOff : Eye" :size="18" /></button>
        </div>
        <p id="login-error" class="error" role="alert">{{ loginError }}</p>
        <button class="main-button" type="submit" :disabled="busy">{{ busy ? 'Logging in…' : 'Log in' }}</button>
        <NuxtLink to="/">Back to website</NuxtLink>
      </form>
    </div>

    <template v-else-if="draft">
      <aside class="side">
        <p class="brand"><img src="/favicon.svg" alt="" width="34" height="34"> <span>{{ draft.name }} <small>Admin</small></span></p>
        <nav ref="menu" aria-label="Parts of the website" :style="{ '--current': current }">
          <button v-for="{ id, label, icon } in tabs" :key="id" type="button" :aria-current="tab === id ? 'page' : undefined" :data-count="count(id)" @click="tab = id">
            <component :is="icon" :size="18" aria-hidden="true" />
            <span>{{ label }}<span v-if="badTabs.has(id)" class="dot"><span class="sr-only"> needs a change</span></span></span>
          </button>
        </nav>
        <div class="links">
          <NuxtLink to="/" target="_blank" title="View website"><ArrowUpRight :size="18" aria-hidden="true" /> <span>View website</span></NuxtLink>
          <button type="button" title="Log out" @click="logOut"><LogOut :size="18" aria-hidden="true" /> <span>Log out</span></button>
        </div>
      </aside>

      <div class="content">
        <header>
          <h1>{{ tabs[current]!.label }}</h1>
          <p>{{ tabs[current]!.about }}</p>
          <span class="state" :class="{ waiting: changed }" aria-hidden="true">{{ changed ? 'Not saved' : 'Saved' }}</span>
        </header>
        <section :key="tab" ref="panel" class="panel" tabindex="-1" :aria-label="tabs[current]!.label">
          <div v-if="tab === 'profile'" class="cards">
            <div class="card person">
              <img v-if="photoOf(draft.name)" :src="photoOf(draft.name)" alt="" width="64" height="64">
              <div><strong>{{ draft.name || 'No name yet' }}</strong><p>{{ [draft.role, draft.location].filter(Boolean).join(' · ') }}</p></div>
              <small>Your photo comes from GitHub.</small>
            </div>
            <div v-for="group in [{ title: 'About you', fields: aboutFields }, { title: 'Contact', fields: contactFields }]" :key="group.title" class="card">
              <h2>{{ group.title }}</h2>
              <div class="form">
                <AdminField
                  v-for="field in group.fields" :key="field.key" :field="field" :error="errors[field.key]"
                  :model-value="String(draft[field.key as 'role'])"
                  @update:model-value="field.key === 'name' ? renameOwner($event) : draft[field.key as 'role'] = $event"
                />
              </div>
            </div>
          </div>
          <AdminList
            v-else-if="tab === 'work'" v-model="draft.work" name="work" noun="project" :fields="workFields" :errors="errors"
            :blank="() => ({ label: '', url: '', description: '', owner: draft!.name })" :title="item => item.label" :detail="item => item.owner" :picture="item => photoOf(item.owner)" @change="change"
          />
          <AdminList
            v-else-if="tab === 'packages'" v-model="draft.packages" name="packages" noun="package" :fields="packageFields" :errors="errors"
            :blank="() => ({ name: '', owner: draft!.name, summary: '', install: '' })" :title="item => item.name" :detail="item => item.owner" :picture="() => Package" @change="change"
          />
          <AdminList
            v-else-if="tab === 'team'" v-model="draft.team" name="team" noun="person" :fields="teamFields" :errors="errors"
            :blank="blankMember" :title="item => item.label" :detail="item => item.description" :picture="item => photoOf(item.label)" @change="change"
          />
          <AdminList
            v-else-if="tab === 'services'" v-model="draft.services" name="services" noun="service" :fields="serviceFields" :errors="errors"
            :blank="() => ({ label: '', description: '', icon: 'code' as const })" :title="item => item.label" :detail="item => item.description" :picture="item => serviceIcons[item.icon]" @change="change"
          />
          <AdminList
            v-else-if="tab === 'skills'" v-model="draft.skills" name="skills" noun="area" :fields="skillFields" :errors="errors"
            :blank="() => ({ area: '', list: '' })" :title="item => item.area" :detail="item => item.list" :picture="() => Layers" @change="change"
          />
          <AdminRequests v-else-if="tab === 'requests'" v-model="requests" :problem="requestProblem" @reload="loadRequests" @failed="requestFailed" />
          <div v-else class="history">
            <ol>
              <li v-for="item in versions" :key="item.id">
                <span>{{ when.format(new Date(item.savedAt)) }} <small v-if="item.id === version" class="live">On the website now</small></span>
                <button type="button" :aria-label="`Open the version from ${when.format(new Date(item.savedAt))}`" @click="bringBack(item.id)">Open</button>
              </li>
              <li>
                <span>Original content <small :class="{ live: !version }">{{ version ? 'From before the first save' : 'On the website now' }}</small></span>
                <button type="button" aria-label="Open the original content" @click="bringBack(0)">Open</button>
              </li>
            </ol>
          </div>
        </section>
      </div>

      <p class="sr-only" role="status">{{ message }}</p>
      <Transition name="bar">
        <div v-if="changed || notice" class="save-bar">
          <p :class="notice?.kind">{{ message }}</p>
          <template v-if="changed">
            <button type="button" :disabled="busy" @click="discard">Discard</button>
            <button class="main-button" type="button" title="Ctrl+S" :disabled="busy" @click="save">{{ busy ? 'Saving…' : 'Save' }}</button>
          </template>
        </div>
      </Transition>
    </template>
  </main>
</template>

<style scoped>
.admin {
  --accent: #e6bd94;
  --ink: #f8efe5;
  --muted: #aba096;
  --line: #2c241d;
  --edge: #5a4b3d;
  --card: #120f0c;
  --ease: cubic-bezier(.3, .8, .3, 1);
  min-height: 100svh;
  color: #cbc2b8;
  background: radial-gradient(900px 480px at 75% -160px, #3a271659, transparent) no-repeat #0c0a08;
  line-height: 1.5;
}
h1 { margin: 0; color: var(--ink); font-size: 30px; font-weight: 700; letter-spacing: -.03em; line-height: 1.2; }
h2 { margin: 0 0 18px; color: var(--ink); font-size: 16px; font-weight: 650; }
p { margin: 0; }
button, a { border-radius: 12px; }
:is(button, a):focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
button:disabled { opacity: .5; cursor: default; }
.main-button { min-height: 44px; padding: 0 22px; color: #17120d; background: var(--accent); }
.main-button:hover:not(:disabled) { background: #f2d6b7; }

.center { display: grid; place-items: center; min-height: 100svh; padding: 24px 4%; }
.spinner { width: 30px; height: 30px; border: 3px solid var(--line); border-top-color: var(--accent); border-radius: 50%; animation: spin .8s linear infinite; }
@keyframes spin { to { transform: rotate(1turn); } }
@keyframes rise { from { opacity: 0; transform: translateY(10px); } }
.box { display: grid; gap: 8px; width: min(100%, 400px); padding: 34px 32px 22px; border: 1px solid #3a2f25; border-radius: 24px; background: var(--card); box-shadow: 0 30px 80px #0009; animation: rise .45s var(--ease); }
.box h1 { margin-top: 12px; font-size: 26px; }
.box label { margin-top: 14px; color: #ddd2c6; font-size: 13.5px; font-weight: 600; }
.box input { width: 100%; min-height: 48px; padding: 0 14px; border: 1px solid var(--edge); border-radius: 12px; color: var(--ink); background: #0b0908; font-size: 16px; transition: border-color .2s, box-shadow .2s; }
.box input:hover { border-color: #7d6954; }
.box input:focus { border-color: var(--accent); outline: 2px solid transparent; box-shadow: 0 0 0 3px #e6bd9438; }
.box input[aria-invalid='true'] { border-color: #f08a7c; }
.secret { position: relative; }
.secret input { padding-right: 52px; }
.secret button { position: absolute; top: 2px; right: 2px; width: 44px; height: 44px; color: var(--muted); }
.secret button:hover { color: var(--ink); }
.box .main-button { min-height: 48px; margin-top: 14px; }
.box a { min-height: 44px; color: var(--muted); }
.box a:hover { color: var(--ink); }
.error { color: #ffa99d; font-size: 14px; }
.error:empty { display: none; }

.shell { display: grid; grid-template-columns: 252px minmax(0, 1fr); }
.side { position: sticky; top: 0; display: flex; flex-direction: column; height: 100svh; padding: 22px 14px 18px; overflow-y: auto; border-right: 1px solid var(--line); background: #0f0c0ac7; }
.brand { display: flex; align-items: center; gap: 12px; margin: 0 10px 26px; color: var(--ink); font-size: 15px; font-weight: 650; line-height: 1.3; }
.brand span { min-width: 0; overflow-wrap: anywhere; }
.brand small { display: block; color: var(--muted); font-size: 12.5px; font-weight: 500; }
nav { position: relative; display: grid; grid-auto-rows: 44px; gap: 4px; }
/* One highlight glides between the items. */
nav::before { content: ''; position: absolute; inset: 0 0 auto; height: 44px; border: 1px solid #4a3928; border-radius: 12px; background: #241a12; transform: translateY(calc(var(--current) * 48px)); transition: transform .35s var(--ease); }
:is(nav button, .links > *) { position: relative; justify-content: flex-start; gap: 12px; width: 100%; min-height: 44px; padding: 0 12px; color: var(--muted); font-weight: 600; }
:is(nav button, .links > *):hover { color: var(--ink); }
.links > *:hover { background: #1a140f; }
nav button:active { transform: none; }
nav [aria-current] { color: var(--ink); }
nav [aria-current] svg { color: var(--accent); }
nav button[data-count]::after { content: attr(data-count); margin-left: auto; color: #94897e; font-size: 12.5px; font-variant-numeric: tabular-nums; }
.dot { display: inline-block; width: 7px; height: 7px; margin: 0 0 2px 8px; border-radius: 50%; background: #f08a7c; }
.links { display: grid; gap: 2px; margin-top: auto; padding-top: 18px; }

.content { width: min(92%, 860px); margin-inline: auto; }
header { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 4px 16px; padding-block: 44px 26px; }
header p { grid-row: 2; color: var(--muted); font-size: 15px; }
.state { display: flex; align-items: center; gap: 8px; padding: 5px 12px; border: 1px solid var(--line); border-radius: 99px; color: var(--muted); background: var(--card); font-size: 13px; transition: color .25s, border-color .25s; }
.state::before { content: ''; width: 7px; height: 7px; border-radius: 50%; background: #8fc48a; transition: background-color .25s; }
.state.waiting { border-color: #5d4630; color: var(--accent); }
.state.waiting::before { background: var(--accent); }
.panel { padding-bottom: 130px; outline: 0; animation: rise .35s var(--ease); }
.cards { display: grid; gap: 14px; }
.card { padding: 24px; border: 1px solid var(--line); border-radius: 20px; background: var(--card); }
.form { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 20px 18px; }
.person { display: flex; align-items: center; gap: 18px; padding-block: 20px; }
.person img { flex: none; border: 1px solid #4d3a29; border-radius: 18px; object-fit: cover; }
.person div { flex: 1; min-width: 0; }
.person strong { display: block; color: var(--ink); font-size: 18px; font-weight: 650; overflow-wrap: anywhere; }
.person p { color: var(--muted); font-size: 14px; }
.person small { max-width: 190px; color: var(--muted); font-size: 13px; line-height: 1.4; }

.history ol { margin: 0; padding: 0; overflow: hidden; border: 1px solid var(--line); border-radius: 20px; background: var(--card); list-style: none; }
.history li { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 14px 14px 22px; color: var(--ink); transition: background-color .2s; }
.history li + li { border-top: 1px solid var(--line); }
.history li:hover { background: #17120e; }
.history small { display: block; color: var(--muted); font-size: 13px; }
.history small.live { color: #a5d19f; }
.history button, .save-bar button:not(.main-button) { min-height: 44px; padding: 0 16px; border: 1px solid var(--edge); color: var(--ink); }
.history button:hover, .save-bar button:not(.main-button):hover:not(:disabled) { background: #2a2119; }

.save-bar { position: fixed; z-index: 5; bottom: max(20px, env(safe-area-inset-bottom)); left: calc(50% + 126px); display: flex; align-items: center; gap: 8px; width: max-content; max-width: min(calc(92% - 252px), 680px); min-height: 64px; padding: 9px 10px 9px 20px; border: 1px solid #5d4a38; border-radius: 18px; background: #1b150f; box-shadow: 0 20px 50px #000c; transform: translateX(-50%); }
.save-bar p { flex: 1; min-width: 0; margin-right: 18px; color: var(--ink); font-size: 14px; line-height: 1.35; }
.save-bar .good { color: #b9dfae; }
.save-bar .bad { color: #ffa99d; }
.save-bar button { flex: none; }
.bar-enter-active, .bar-leave-active { transition: transform .35s var(--ease), opacity .25s; }
.bar-enter-from, .bar-leave-to { opacity: 0; transform: translate(-50%, 24px); }

@media (max-width: 860px) {
  .shell { display: block; }
  .side { z-index: 4; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; height: auto; padding: 8px 4% 0; overflow: visible; border: 0; border-bottom: 1px solid var(--line); background: #0f0c0a; }
  .brand { margin: 0; }
  .brand img { width: 30px; height: 30px; }
  .links { grid-area: 1 / 2; display: flex; gap: 0; margin: 0; padding: 0; }
  .links > * { justify-content: center; width: 44px; padding: 0; }
  .links span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  nav { grid-area: 2 / 1 / auto / -1; display: flex; gap: 0; margin: 4px -4.3% 0; padding-inline: 2%; overflow-x: auto; scrollbar-width: none; scroll-behavior: smooth; }
  nav::before { content: none; }
  .side nav button { flex: none; gap: 7px; width: auto; padding: 0 12px; border-radius: 0; }
  nav button::before { content: ''; position: absolute; inset: auto 12px 0; height: 2px; border-radius: 2px; background: var(--accent); opacity: 0; transform: scaleX(.4); transition: transform .3s var(--ease), opacity .2s; }
  nav [aria-current]::before { opacity: 1; transform: none; }
  nav button:focus-visible { outline-offset: -3px; }
  nav svg, nav button[data-count]::after { display: none; }
  header { padding-block: 24px 18px; }
  h1 { font-size: 25px; }
  .save-bar { left: 50%; width: 92%; max-width: 560px; bottom: max(12px, env(safe-area-inset-bottom)); }
}
@media (max-width: 560px) {
  header p { grid-column: 1 / -1; font-size: 14px; }
  .box { padding-inline: 22px; }
  .card { padding: 20px 16px; }
  .person { flex-wrap: wrap; gap: 14px; }
  .person small { max-width: none; }
  .save-bar { padding-left: 16px; }
  .save-bar p { margin-right: 4px; }
  .save-bar .main-button, .save-bar button:not(.main-button) { padding-inline: 14px; }
}
@media (prefers-reduced-motion: reduce) {
  .box, .panel { animation: none; }
  .spinner { animation-duration: 3s; }
  nav { scroll-behavior: auto; }
  nav::before, nav button::before, .bar-enter-active, .bar-leave-active, .state, .state::before { transition: none; }
}
</style>
