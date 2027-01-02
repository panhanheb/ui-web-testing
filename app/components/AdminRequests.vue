<script setup lang="ts">
import { ArrowUpRight, BadgeCheck, Check, CircleAlert, Package, X } from '@lucide/vue'

const props = defineProps<{ problem: string }>()
const emit = defineEmits<{ reload: [], failed: [error: unknown] }>()
const requests = defineModel<SiteRequest[]>({ required: true })

const groups = computed(() => [
  { status: 'waiting', title: 'Waiting for you' },
  { status: 'approved', title: 'On the website' },
  { status: 'rejected', title: 'Rejected' },
].map(group => ({ ...group, items: requests.value.filter(item => item.status === group.status) })).filter(group => group.items.length || group.status === 'waiting'))
const kinds: Record<RequestKind, string> = { skill: 'Skill', package: 'Package', 'verify-package': 'Verify package', profile: 'Verify profile', join: 'Join the team' }
const isPackage = (item: SiteRequest) => item.kind === 'package' || item.kind === 'verify-package'
const isPerson = (item: SiteRequest) => item.kind === 'profile' || item.kind === 'join'
/** The same package can also wait to be added, so buttons say what they decide. */
const subject = (item: SiteRequest) => item.kind === 'join' ? `${item.name} as a team member` : item.proof ? `verification of ${item.name}` : item.name
const busy = ref<number>()
const status = ref('')
const joined = useJoined()
const root = useTemplateRef('root')
async function decide(item: SiteRequest, next: RequestStatus) {
  if (busy.value) return
  busy.value = item.id
  try {
    requests.value = await $fetch<SiteRequest[]>(`/api/admin/requests/${item.id}`, { method: 'PUT', body: { status: next } })
    joined.value = requests.value.filter(other => other.kind === 'join' && other.status === 'approved').reverse().map(({ name, summary, folder }) => ({ name, role: summary, user: folder }))
    status.value = item.kind === 'join' ? `${item.name} is ${next === 'approved' ? 'in the team' : 'not in the team'}.` : item.proof ? `${item.name} is ${next === 'approved' ? 'verified' : 'not verified'}.`
      : next === 'approved' ? `${item.name} is on the website.` : `${item.name} is rejected. It is not on the website.`
    // The row moved to another group, so keep the keyboard near it.
    await nextTick()
    root.value?.focus({ preventScroll: true })
  } catch (error) { emit('failed', error) }
  busy.value = undefined
}
const when = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' })
</script>

<template>
  <div ref="root" class="requests" tabindex="-1">
    <p class="sr-only" role="status">{{ status }}</p>
    <div v-if="props.problem" class="empty" role="alert">
      <p>{{ props.problem }}</p>
      <button type="button" @click="emit('reload')">Try again</button>
    </div>
    <section v-for="group in groups" v-else :key="group.status">
      <h2>{{ group.title }} <small v-if="group.items.length">{{ group.items.length }}</small></h2>
      <p v-if="!group.items.length" class="empty">No new requests. What visitors send shows up here.</p>
      <ul v-else>
        <li v-for="item in group.items" :key="item.id">
          <span v-if="isPackage(item)" class="tile" aria-hidden="true"><Package :size="21" /></span>
          <img v-else :src="githubPhoto(`https://github.com/${isPerson(item) ? item.folder : item.repository.split('/')[0]}`, 96)" alt="" width="44" height="44">
          <div class="text">
            <h3>{{ item.name }} <small>{{ kinds[item.kind] }}</small></h3>
            <a :href="requestUrl(item)" target="_blank" rel="noopener" :aria-label="`Read ${item.name} on ${isPackage(item) ? 'pub.dev' : 'GitHub'}`"><span>{{ isPerson(item) ? `github.com/${item.folder}` : item.repository || 'pub.dev' }}</span> <ArrowUpRight :size="14" aria-hidden="true" /></a>
            <p v-if="item.summary">{{ item.summary }}</p>
            <p v-if="item.proof" class="proof" :class="{ confirmed: item.confirmed }"><component :is="item.confirmed ? BadgeCheck : CircleAlert" :size="18" aria-hidden="true" /> <span><strong>{{ item.confirmed ? 'Owner confirmed.' : 'Owner not confirmed.' }}</strong> {{ item.proof }}</span></p>
            <blockquote v-if="item.note">{{ item.note }}</blockquote>
            <small>Sent by {{ item.sender }} · {{ when.format(new Date(item.sentAt)) }}</small>
          </div>
          <div class="buttons">
            <button v-if="item.status !== 'approved'" class="yes" type="button" :disabled="!!busy" :aria-label="`Approve ${subject(item)}`" @click="decide(item, 'approved')"><Check :size="17" aria-hidden="true" /> Approve</button>
            <button v-if="item.status !== 'rejected'" type="button" :disabled="!!busy" :aria-label="item.status === 'approved' ? `Remove ${subject(item)} from the website` : `Reject ${subject(item)}`" @click="decide(item, 'rejected')"><X :size="17" aria-hidden="true" /> {{ item.status === 'approved' ? 'Remove' : 'Reject' }}</button>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.requests { display: grid; gap: 30px; outline: 0; }
h2, h3, p, ul { margin: 0; }
h2 { margin-bottom: 12px; color: var(--ink); font-size: 16px; font-weight: 650; }
h2 small { margin-left: 4px; color: var(--muted); font-size: 13px; }
h3 { color: var(--ink); font-size: 16px; font-weight: 650; overflow-wrap: anywhere; }
ul { display: grid; gap: 12px; padding: 0; list-style: none; }
li, .empty { padding: 20px; border: 1px solid var(--line); border-radius: 20px; background: var(--card); }
li { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 16px; align-items: start; }
.empty { color: var(--muted); }
.empty button { margin-top: 12px; }
.tile { display: grid; place-items: center; width: 44px; height: 44px; border: 1px solid #4d3a29; border-radius: 12px; color: var(--accent); background: #1f1710; }
h3 small { margin-left: 6px; font-weight: 500; }
img { border: 1px solid #4d3a29; border-radius: 12px; }
.text a { min-height: 28px; gap: 4px; color: var(--accent); white-space: normal; }
.text a span { overflow-wrap: anywhere; }
.text a:hover { text-decoration: underline; }
.text p { margin: 4px 0 10px; font-size: 14.5px; overflow-wrap: anywhere; }
.text small { color: var(--muted); font-size: 13px; overflow-wrap: anywhere; }
.text .proof { display: flex; gap: 9px; margin-top: 8px; color: #cbc2b8; }
.proof svg { flex: none; margin-top: 2px; color: #f0b866; }
.proof.confirmed svg { color: #8fc48a; }
.proof strong { color: var(--ink); font-weight: 650; }
blockquote { margin: 0 0 10px; padding: 8px 14px; border-left: 2px solid var(--accent); color: var(--ink); background: #1a140f; font-size: 14.5px; overflow-wrap: anywhere; }
.buttons { display: flex; gap: 8px; }
button { min-height: 44px; padding: 0 15px; border: 1px solid var(--edge); border-radius: 12px; color: var(--ink); }
button:hover:not(:disabled) { background: #2a2119; }
button:disabled { opacity: .5; cursor: default; }
button.yes { border-color: transparent; color: #17120d; background: var(--accent); }
button.yes:hover:not(:disabled) { background: #f2d6b7; }
:is(button, a):focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.sr-only:empty { display: none; }
@media (max-width: 680px) {
  li { grid-template-columns: auto minmax(0, 1fr); gap: 14px; padding: 16px; }
  .buttons { grid-column: 1 / -1; }
  .buttons button { flex: 1; }
}
</style>
