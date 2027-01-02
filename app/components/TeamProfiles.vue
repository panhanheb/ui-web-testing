<script setup lang="ts">
import { BadgeCheck } from '@lucide/vue'
import { defineComponent, h } from 'vue'

export interface TeamProfile {
  /** Used in the profile's address: /team/<id>. */
  id: string
  name: string
  role?: string
  avatar?: string
  location?: string
  about?: string
  skills?: string[]
  projects: { title: string, description?: string, href?: string }[]
  /** Pages on this site open in the same tab, others in a new one. */
  links: { label: string, url: string }[]
  contact?: { label: string, href: string }
}
/** `verified` has the ids of members with the blue tick. */
const props = defineProps<{ members: TeamProfile[], verified: string[] }>()

const route = useRoute()
const router = useRouter()
const base = '#team/'
/** Street maps of Phnom Penh from scripts/phnom-penh-map.mjs. They are decoration and say nothing about where someone lives. */
const cover = (index: number) => `/img/phnom-penh/${index % 7 + 1}.svg`
const paths = {
  next: 'm9 5 7 7-7 7', back: 'm15 5-7 7 7 7',
  close: 'M5 5l14 14M5 19 19 5',
  mail: 'M4 4.5h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2ZM3 6l9 7 9-7',
  code: 'm6.5 6-5 6 5 6m11-12 5 6-5 6m-3-15-5 18',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z',
  link: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 1 0-7-7L12 5M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7L12 19',
  check: 'm4 12 5 5L20 6',
}
const Icon = defineComponent({
  props: { name: { type: String as () => keyof typeof paths, required: true } },
  setup(p) {
    return () => h('svg', {
      'class': 'tp-icon', 'viewBox': '0 0 24 24', 'aria-hidden': 'true', 'fill': 'none', 'stroke': 'currentColor',
      'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'stroke-width': 1.8,
    }, [h('path', { d: paths[p.name] })])
  },
})

const list = useTemplateRef('list')
const sheet = useTemplateRef('sheet')
const title = useTemplateRef('title')
const fallback = useTemplateRef('fallback')
const selected = ref<string>()
/** Pictures that did not load. Initials take their place. */
const broken = ref<string[]>([])
const scrolled = ref(false)
const notice = ref('')
const manualLink = ref('')
const index = computed(() => props.members.findIndex(member => member.id === selected.value))
const active = computed(() => props.members[index.value])
const nextMember = computed(() => props.members[(index.value + 1) % props.members.length]!)
let closing = false
let noticeTimer: ReturnType<typeof setTimeout> | undefined

function initials(name: string) {
  return name.split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase()
}
function clearNotice() {
  clearTimeout(noticeTimer)
  notice.value = ''
  manualLink.value = ''
}

/** The address decides which profile is open, so Back closes it and links to it can be shared. */
function open(id: string) {
  const to = { query: route.query, hash: base + id }
  // One Back closes the profile, even after moving on to other members.
  return selected.value ? router.replace(to) : router.push(to)
}
function close() {
  // Escape can report both a cancel and a close. Going back twice would leave the page.
  if (closing) return
  closing = true
  const back: unknown = window.history.state?.back
  if (typeof back === 'string' && back.split(/[?#]/)[0] === route.path && !back.includes(base)) router.back()
  else router.replace({ query: route.query, hash: '#team' })
}
async function follow(hash: string) {
  const member = props.members.findIndex(({ id }) => base + id === hash)
  const previous = index.value
  closing = false
  clearNotice()
  scrolled.value = false
  selected.value = props.members[member]?.id
  if (member < 0) {
    if (!sheet.value?.open) return
    sheet.value.close()
    list.value?.querySelectorAll('button')[previous]?.focus({ preventScroll: true })
    return
  }
  await nextTick()
  if (!sheet.value || !active.value) return
  if (!sheet.value.open) {
    list.value?.children[member]?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    sheet.value.showModal()
  }
  sheet.value.scrollTop = 0
  title.value?.focus({ preventScroll: true })
}

/**
 * While a profile is open the address bar shows /team/<id>, which has that person's own link preview. The router
 * itself keeps using the hash; plugins/team-address.client.ts gives it back for Back and Forward.
 */
function showAddress(hash: string) {
  const member = props.members.find(({ id }) => base + id === hash)
  if (member) window.history.replaceState(window.history.state, '', `/team/${member.id}${window.location.search}`)
}
let stopWatching: (() => void) | undefined

async function copyLink() {
  clearNotice()
  const id = selected.value
  const link = `${window.location.origin}/team/${id}`
  try {
    await navigator.clipboard.writeText(link)
    if (selected.value !== id) return
    notice.value = 'Link copied'
    noticeTimer = setTimeout(clearNotice, 2400)
  }
  catch {
    if (selected.value !== id) return
    manualLink.value = link
    await nextTick()
    fallback.value?.select()
  }
}

onMounted(() => {
  // A picture can fail before Vue is listening.
  list.value?.querySelectorAll('img').forEach((img) => { if (img.complete && !img.naturalWidth) broken.value.push(img.src) })
  watch(() => route.hash, follow, { immediate: true })
  showAddress(route.hash)
  stopWatching = router.afterEach(to => showAddress(to.hash))
})
onBeforeUnmount(() => {
  clearNotice()
  stopWatching?.()
})
</script>

<template>
  <div class="tp">
    <ul ref="list" class="tp-list">
      <li v-for="(member, i) in members" :key="member.id">
        <button
          type="button" class="tp-card" aria-haspopup="dialog"
          :aria-label="`View profile for ${member.name}${verified.includes(member.id) ? ', verified' : ''}${member.role ? `, ${member.role}` : ''}`" @click="open(member.id)"
        >
          <span class="tp-cover"><img :src="cover(i)" alt="" width="520" height="520" loading="lazy"></span>
          <span class="tp-card-info">
            <span class="tp-face" aria-hidden="true">
              <img
                v-if="member.avatar && !broken.includes(member.avatar)" :src="member.avatar"
                alt="" width="114" height="114" loading="lazy" @error="broken.push(member.avatar)"
              >
              <span v-else>{{ initials(member.name) }}</span>
            </span>
            <strong>{{ member.name }} <BadgeCheck v-if="verified.includes(member.id)" class="tp-verified" aria-hidden="true" /></strong>
            <span class="tp-role">{{ member.role }}</span>
            <span class="tp-cta">View profile <Icon name="next" /></span>
          </span>
        </button>
      </li>
    </ul>

    <dialog
      ref="sheet" class="tp-sheet" aria-labelledby="team-profile-name"
      @scroll.passive="scrolled = (sheet?.scrollTop ?? 0) > 5" @click.self="close" @cancel.prevent="close"
      @close="selected && close()"
    >
      <article v-if="active">
        <div class="tp-tools" :class="{ 'tp-scrolled': scrolled }">
          <button type="button" class="tp-back" @click="close"><Icon name="back" /> Team</button>
          <button type="button" class="tp-round" aria-label="Copy profile link" title="Copy profile link" @click="copyLink">
            <Icon :name="notice ? 'check' : 'link'" />
          </button>
          <button type="button" class="tp-round" aria-label="Close profile" @click="close"><Icon name="close" /></button>
        </div>
        <span role="status" class="tp-notice">{{ notice }}</span>
        <label v-if="manualLink" class="tp-manual">Copy profile link
          <input ref="fallback" readonly :value="manualLink" @click="fallback?.select()">
        </label>
        <div :key="active.id" class="tp-details">
          <div class="tp-cover"><img :src="cover(index)" alt="" width="520" height="520"></div>
          <div class="tp-in">
            <div class="tp-face" aria-hidden="true">
              <img v-if="active.avatar && !broken.includes(active.avatar)" :src="active.avatar" alt="" width="94" height="94" @error="broken.push(active.avatar)">
              <span v-else>{{ initials(active.name) }}</span>
            </div>
            <h2 id="team-profile-name" ref="title" tabindex="-1">{{ active.name }} <BadgeCheck v-if="verified.includes(active.id)" class="tp-verified" role="img" aria-label="Verified" :aria-hidden="false" /></h2>
            <p class="tp-role">{{ active.role }}</p>
            <p v-if="active.location" class="tp-location"><Icon name="pin" /> {{ active.location }}</p>
            <div v-if="active.contact || active.links.length" class="tp-actions">
              <a v-if="active.contact" class="tp-primary" :href="active.contact.href"><Icon name="mail" /> {{ active.contact.label }}</a>
              <NuxtLink
                v-for="link in active.links" :key="link.label"
                :to="link.url" :target="link.url.startsWith('/') ? undefined : '_blank'" :rel="link.url.startsWith('/') ? undefined : 'noopener'"
                :aria-label="`${active.name} on ${link.label}`"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path :d="socialIcons[link.label]" /></svg>
                {{ link.label }}
              </NuxtLink>
            </div>
            <div v-if="active.about" class="tp-block">
              <h3>About</h3>
              <p>{{ active.about }}</p>
            </div>
            <div v-if="active.skills?.length" class="tp-block">
              <h3>Skills</h3>
              <ul class="tp-tags"><li v-for="skill in active.skills" :key="skill">{{ skill }}</li></ul>
            </div>
            <div v-if="active.projects.length" class="tp-block">
              <h3>Selected work</h3>
              <component
                :is="project.href ? 'a' : 'div'" v-for="project in active.projects" :key="project.title"
                :href="project.href" :target="project.href && '_blank'" :rel="project.href && 'noopener'" class="tp-project"
              >
                <span class="tp-code"><Icon name="code" /></span>
                <span>{{ project.title }}<small v-if="project.description">{{ project.description }}</small></span>
                <Icon v-if="project.href" name="next" />
              </component>
            </div>
          </div>
        </div>
        <button v-if="members.length > 1" type="button" class="tp-next" @click="open(nextMember.id)">
          <span>Next profile</span><strong>{{ nextMember.name }}</strong><Icon name="next" />
        </button>
      </article>
    </dialog>
  </div>
</template>

<style scoped>
.tp {
  --panel:#100e0c; --rule:#332b24; --glow:230,189,148; --ink:#f0d3b2; --ink2:#8a6440; --muted:#bfb5aa; --accent:#e6bd94;
  --pad:clamp(22px,2.6vw,32px);
  color:#fbfbfd; color-scheme:dark; line-height:1.45; font-family:inherit; text-align:left;
}
.tp,.tp *,.tp *::before,.tp *::after { box-sizing:border-box }
.tp :is(h2,h3,p,ul) { padding:0; margin:0 }
.tp ul { list-style:none }
.tp :is(button,a) {
  appearance:none; color:inherit; font:inherit; white-space:normal; text-decoration:none; border:0;
  margin:0; padding:0; background:none; cursor:pointer; -webkit-tap-highlight-color:transparent;
}
.tp :is(button,a,input):focus-visible { outline:3px solid var(--accent); outline-offset:4px }
.tp .tp-icon { display:block; width:20px; height:20px; flex:none }
.tp-list { display:grid; gap:clamp(19px,2vw,26px) }
.tp-list li { min-width:0 }
/* A card alone in the last row sits in the middle. */
@media screen and (min-width:740px) and (max-width:1149.98px) {
  .tp-list { grid-template-columns:repeat(4,1fr) }
  .tp-list li { grid-column:span 2 }
  .tp-list li:nth-child(odd):last-child { grid-column:2 / span 2 }
}
@media screen and (min-width:1150px) {
  .tp-list { grid-template-columns:repeat(3,1fr) }
  .tp-list li:nth-child(3n + 1):last-child { grid-column:2 }
}
.tp .tp-card {
  width:100%; height:100%; display:flex; flex-direction:column; text-align:left;
  position:relative; isolation:isolate; overflow:hidden; border-radius:26px;
  background:var(--panel); border:1px solid var(--rule);
  transition:transform .28s ease,border-color .28s ease;
}
/* The map fills the whole card. City lights in gold, fading to the card color behind the text. */
.tp-cover { display:block; position:absolute; inset:0; overflow:hidden; border-radius:inherit }
.tp-cover img { display:block; width:100%; height:100%; object-fit:cover; transition:transform .65s cubic-bezier(.2,.7,.25,1) }
.tp-cover::after { content:''; position:absolute; inset:-1px; background:
  linear-gradient(transparent 18%,#100e0cd9 54%,#100e0cf5 74%,#100e0c) }
.tp .tp-card-info { position:relative; z-index:1; width:100%; display:flex; flex-direction:column; flex:1; align-items:flex-start; padding:clamp(142px,13.4vw,172px) var(--pad) 0 }
.tp-face {
  position:relative; --size:clamp(94px,8.65vw,114px); width:var(--size); height:var(--size);
  margin:calc(var(--size) * -.62) 0 19px; border-radius:50%; background:linear-gradient(145deg,var(--ink),var(--ink2));
  color:#141416; font-size:2rem; font-weight:760; letter-spacing:-.045em; display:grid;
  grid-template:100% / 100%; place-items:center; overflow:hidden; box-shadow:0 0 0 5px var(--panel); border:2px solid #f6f6fa;
}
.tp-face img { display:block; width:100%; height:100%; min-width:0; min-height:0; object-fit:cover; border-radius:50% }
.tp-card strong,.tp-in h2 { font-size:clamp(1.65rem,2.4vw,2rem); font-weight:720; line-height:1.12; letter-spacing:-.047em; overflow-wrap:anywhere; max-width:100% }
.tp .tp-verified { display:inline-block; width:.8em; height:.8em; vertical-align:-.08em; fill:#0866ff; stroke:#0866ff }
.tp-verified :deep(path:last-child) { fill:none; stroke:white; stroke-width:2.6 }
.tp .tp-role { margin-top:6px; font-size:clamp(1rem,1.35vw,1.12rem); line-height:1.4; color:var(--muted); letter-spacing:-.015em; overflow-wrap:anywhere }
.tp-card .tp-role { padding-bottom:clamp(24px,2.5vw,34px) }
.tp-cta {
  margin-top:auto; border-top:1px solid var(--rule); width:100%; display:flex; align-items:center;
  justify-content:space-between; gap:14px; padding:18px 0 19px; font-size:1rem; font-weight:630;
  letter-spacing:-.015em; transition:color .22s;
}
.tp-cta .tp-icon { width:23px; height:23px; transition:transform .28s }
.tp-card:is(:hover,:focus-visible) { border-color:rgba(var(--glow),.56) }
.tp-card:is(:hover,:focus-visible) .tp-cta { color:var(--ink) }
.tp-card:is(:hover,:focus-visible) .tp-cta .tp-icon { transform:translateX(4px) }
@media(hover:hover) {
  .tp-card:hover { transform:translateY(-4px) }
  .tp-card:hover .tp-cover img { transform:scale(1.07) }
}
.tp-sheet {
  font:inherit; color:inherit; margin:auto; padding:0; border:1px solid var(--rule);
  border-radius:28px; width:min(94%,33.5rem); max-width:100%;
  max-height:92vh; max-height:92dvh; background:var(--panel); overflow:auto;
  box-shadow:0 28px 130px #0009; scrollbar-width:none; overscroll-behavior:contain; scroll-padding-top:76px;
}
.tp-sheet::backdrop { background:#030305bd; backdrop-filter:blur(9px) }
.tp-sheet[open] { animation:tp-enter .26s cubic-bezier(.18,.8,.3,1) }
/* A system scrollbar would cut off the rounded corners. */
.tp-sheet::-webkit-scrollbar { display:none }
.tp-sheet article { position:relative; overflow-wrap:anywhere }
.tp-tools { display:flex; align-items:center; gap:9px; padding:13px 18px; position:sticky; top:0; z-index:4; background:linear-gradient(#0b0a09ba,transparent) }
.tp-tools.tp-scrolled { background:#100e0cf7; box-shadow:0 1px #ffffff14; backdrop-filter:blur(10px) }
.tp-tools button {
  height:44px; border:1px solid #ffffff25; background:#100d0bc9; backdrop-filter:blur(14px);
  border-radius:50px; display:inline-flex; justify-content:center; align-items:center;
  gap:8px; font-size:.93rem; font-weight:600;
}
.tp-tools button:hover { background:#352c23 }
.tp-tools .tp-back { padding:0 16px; margin-right:auto }
.tp-tools .tp-round { width:44px }
.tp-tools .tp-icon { width:18px; height:18px }
.tp-details { margin-top:-70px; animation:tp-fade .24s ease }
.tp-sheet .tp-cover { position:relative; inset:auto; height:172px }
.tp-sheet .tp-cover::after { background:
  linear-gradient(transparent 40%,var(--panel)) }
.tp-in { padding:0 var(--pad) 26px }
.tp-in .tp-face { --size:94px; margin-top:-56px; margin-bottom:14px }
.tp-in h2 { font-size:clamp(1.9rem,5vw,2.17rem); outline:none }
.tp-in .tp-role { margin-top:4px; font-size:1.02rem }
.tp-in .tp-location { display:flex; align-items:center; gap:6px; font-size:.9rem; margin:8px 0 0; color:var(--muted) }
.tp-location .tp-icon { width:16px; height:16px }
.tp-actions { display:flex; flex-wrap:wrap; align-items:stretch; gap:10px; margin-top:20px }
.tp-actions :is(button,a) {
  background:#1f1a15; border:1px solid #44382d; border-radius:13px; display:flex; justify-content:center;
  align-items:center; flex:1 1 40%; min-height:46px; font-size:.98rem; padding:9px 12px; gap:9px; font-weight:650;
}
.tp-actions .tp-primary { background:#fafafa; color:#111115; border-color:transparent }
.tp-actions :is(a,button):hover { color:#0a0a0f; background:var(--ink); border-color:transparent }
.tp-block { margin-top:22px }
.tp-block h3 { font-size:1.08rem; font-weight:690; letter-spacing:-.026em; margin:0 0 8px }
.tp-block p { font-size:.99rem; line-height:1.55; color:#cbc2b8 }
.tp-tags { display:flex; flex-wrap:wrap; gap:7px }
.tp-tags li { padding:5px 13px; font-size:.88rem; font-weight:510; border-radius:24px; background:#1f1a15; border:1px solid #44382d }
.tp .tp-project {
  display:flex; align-items:center; gap:13px; min-height:50px; font-weight:640;
  font-size:.99rem; line-height:1.32; padding:4px 0;
}
.tp-project + .tp-project { margin-top:8px }
.tp-project span:nth-child(2) { flex:1 }
.tp-project small { display:block; color:var(--muted); margin-top:3px; font-weight:430; font-size:.87rem }
.tp-code { display:grid; place-items:center; flex:none; width:43px; height:43px; color:var(--ink); background:rgba(var(--glow),.13); border-radius:12px }
.tp-sheet a.tp-project:hover,.tp-sheet .tp-next:hover { color:var(--ink) }
.tp .tp-next {
  width:100%; border-top:1px solid var(--rule); display:flex; justify-content:space-between;
  gap:10px; align-items:center; font-size:.94rem; padding:19px var(--pad) calc(19px + env(safe-area-inset-bottom,0px));
}
.tp-next span { color:var(--muted); font-size:.9rem; flex:none }
.tp-next strong { margin-left:auto; font-weight:620; text-align:right }
.tp .tp-next:focus-visible { outline-offset:-5px }
.tp-notice:not(:empty) { position:fixed; z-index:6; top:12px; left:50%; transform:translateX(-50%); color:#16171d; font-weight:650; font-size:.87rem; background:#fff; border-radius:22px; padding:9px 15px; box-shadow:0 4px 18px #0004 }
.tp-manual { position:relative; z-index:2; display:block; padding:10px var(--pad) 24px; font-size:.87rem; background:var(--panel) }
.tp-manual input { display:block; width:100%; margin-top:8px; border:1px solid #6b5f53; color:white; background:#070709; font-size:1rem; padding:11px; border-radius:9px }
.tp-manual + .tp-details { margin-top:0 }
:global(html:has(.tp-sheet[open])) { overflow:hidden; scrollbar-gutter:stable }
@media(max-width:640px) {
  .tp .tp-card { border-radius:22px }
  .tp .tp-card .tp-card-info { padding-top:126px }
  .tp-card .tp-face { --size:89px; margin-bottom:17px }
  .tp-cta { padding:15px 0 17px }
  .tp .tp-sheet { margin:auto 0 0; width:100%; max-height:94vh; max-height:94dvh; border-radius:25px 25px 0 0; border-bottom:none }
}
@keyframes tp-enter { from { opacity:0; transform:translateY(22px) } }
@keyframes tp-fade { from { opacity:.55 } }
@media(prefers-reduced-motion:reduce) {
  .tp *,.tp .tp-sheet[open] { animation:none!important; transition:none!important }
  .tp .tp-card:hover { transform:none }
}
@media print {
  .tp { color:inherit; color-scheme:light }
  .tp-cover,.tp .tp-card .tp-face,.tp .tp-cta,.tp-sheet { display:none }
  .tp-list { grid-template-columns:repeat(3,1fr); gap:8px 18px }
  .tp .tp-card { border:0; border-radius:0; background:none; overflow:visible }
  .tp .tp-card-info { padding:0 }
  .tp-card strong { color:#14141d; font-size:10pt; letter-spacing:0 }
  .tp .tp-card .tp-role { margin:0; padding:0; color:inherit; font-size:9pt }
}
</style>
