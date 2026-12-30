<!--
  Nuxt: save as app/components/TeamProfiles.vue and render <TeamProfiles />.
  Replace the demo data with <TeamProfiles :members="team" @contact="openContact" />.
  Required member fields: id (unique URL slug), name, role.
  The sample flag labels draft data. Omit it for verified profiles.
  Optional: avatar (image URL), about, location, skills (strings), projects
  ({ title, description?, href? }[]), github, contactHref, contactLabel, theme.
  Pass only trusted public data. No message is sent by this component.

  Keep the hero's href="#team", or add ref="teamProfiles" here and call
  teamProfiles.openProfile(member.id) from an avatar button in the parent template.
  For an existing team grid, use the #directory="{ members, openProfile }" slot.
  The optional #avatar="{ member }" slot replaces initials or a photo.
  For your own portraits, set avatar to an image path such as /team/panha.webp.
  Initials appear when an image is missing. Override --team-background if needed.
  Hash links use #team/<id>. Set :sync-hash="false" if your router owns the hash.
  The optional contact handler takes precedence over mailto and HTTPS links.
-->
<script setup>
import { computed, defineComponent, h, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

defineOptions({ name: 'TeamProfiles' })
const props = defineProps({
  sectionId: { type: String, default: 'team' },
  syncHash: { type: Boolean, default: true },
  onContact: Function,
  members: {
    type: Array,
    default: () => [
      // Example profile copy. Replace with each member's approved bio and projects.
      {
        id: 'im-vannet', name: 'Im Vannet', role: 'Senior Mobile App Developer',
        theme: 'amber', sample: true,
        about: 'Vannet works on Flutter interfaces, from the way a navigation bar moves to how people pick a date and time.',
        skills: ['Flutter', 'Dart', 'UI animation'],
        projects: [
          { title: 'Bottom navigation', description: 'Animated navigation for Flutter apps.' },
          { title: 'Date and time picker', description: 'Date and time controls for mobile forms.' }
        ],
        contactLabel: 'Contact the team',
        contactHref: 'mailto:nhebpanha78@gmail.com?subject=For%20Im%20Vannet'
      },
      {
        id: 'nheb-panha', name: 'Nheb Panha', role: 'Mobile App Developer',
        theme: 'blue', location: 'Phnom Penh, Cambodia',
        about: 'Panha builds Flutter apps for Android and iOS, reusable widgets and tools for AI coding agents.',
        skills: ['Flutter', 'Dart', 'BLoC', 'Firebase'],
        projects: [
          { title: 'AI agent skills', description: 'Reusable instructions for coding agents.', href: 'https://github.com/panhanheb/myskill' }
        ],
        contactHref: 'mailto:nhebpanha78@gmail.com', github: 'https://github.com/panhanheb'
      }
    ]
  }
})

const paths = {
  next: 'm9 5 7 7-7 7', back: 'm15 5-7 7 7 7',
  close: 'M5 5l14 14M5 19 19 5',
  mail: 'M4 4.5h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2ZM3 6l9 7 9-7',
  code: 'm6.5 6-5 6 5 6m11-12 5 6-5 6m-3-15-5 18',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z',
  link: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 1 0-7-7L12 5M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7L12 19',
  check: 'm4 12 5 5L20 6',
  github: 'M12 .7a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.2.8-.6v-2.1c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3 0 0 1-.4 3.2 1.1a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.1 3.2-1.1.6 1.5.2 2.7.1 3 .7.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.1v3.2c0 .4.2.7.8.6A11.5 11.5 0 0 0 12 .7Z'
}
const Icon = defineComponent({
  props: { name: String },
  setup(p) {
    return () => h('svg', { class:'tp-icon', viewBox:'0 0 24 24', 'aria-hidden':'true',
      fill: p.name === 'github' ? 'currentColor' : 'none',
      stroke: p.name === 'github' ? 'none' : 'currentColor',
      'stroke-linejoin':'round', 'stroke-linecap':'round', 'stroke-width':1.8
    }, [h('path', { d:paths[p.name] })])
  }
})

// Decorative linework follows the width of its card and needs no network assets.
const Wave = defineComponent({
  setup() {
    return () => h('svg', { class:'tp-wave', viewBox:'0 0 520 164', preserveAspectRatio:'none',
      fill:'none', stroke:'currentColor', 'aria-hidden':'true' },
      Array.from({ length: 49 }, (_, n) => {
        const t = n / 48
        return h('path', { d: 'M -10 ' + (12+135*t) +
          ' C 100 ' + (205-155*t) + ' 215 ' + (152-165*t) + ' 314 ' + (74+25*t) +
          ' S 461 ' + (-39+186*t) + ' 535 ' + (10+133*t),
          'stroke-width': .85, opacity: .16+.72*Math.pow(1-t,2) })
      }))
  }
})

const sheet = ref(null)
const title = ref(null)
const section = ref(null)
const selected = ref(null)
const broken = ref(new Set())
const scrolled = ref(false)
const notice = ref('')
const manualLink = ref('')
const fallback = ref(null)
const index = computed(() => props.members.findIndex(m => m.id === selected.value))
const active = computed(() => props.members[index.value])
const nextMember = computed(() => props.members[(index.value + 1) % props.members.length])
const work = computed(() => (active.value?.projects || []).filter(p => p?.title))
const contact = computed(() => safeLink(active.value?.contactHref, true))
const github = computed(() => safeLink(active.value?.github))
const hashBase = computed(() => '#' + encodeURIComponent(props.sectionId) + '/')
let resetTimer
let focusReturn
let ready = false

function safeLink(value, mail = false) {
  if (typeof value !== 'string') return ''
  try {
    const u = new URL(value)
    if (u.protocol === 'https:' || (mail && u.protocol === 'mailto:')) return u.href
  } catch { /* Missing or unsupported links are hidden. */ }
  return ''
}
function initials(name) {
  return name.trim().split(/\s+/).slice(0,2).map(w => Array.from(w)[0]).join('').toUpperCase()
}
function theme(person, i) {
  return person.theme || ['amber','blue','jade','lilac'][i % 4]
}
function clearNotice() {
  clearTimeout(resetTimer)
  notice.value = ''
  manualLink.value = ''
}
const profileHash = id => hashBase.value + encodeURIComponent(id)
const hashEntry = () => window.history.state?.teamProfile
async function show(id, linked = false) {
  if (!ready || !sheet.value || !props.members.some(person => person.id === id)) return
  if (!sheet.value.open) {
    const memberIndex = props.members.findIndex(person => person.id === id)
    focusReturn = linked ? section.value.querySelectorAll('.tp-card')[memberIndex] : document.activeElement
    if (linked) section.value.scrollIntoView({ block: 'nearest', behavior:'instant' })
  }
  clearNotice()
  scrolled.value = false
  selected.value = id
  await nextTick()
  if (!ready || !active.value || selected.value !== id) return
  if (!sheet.value?.isConnected) return
  if (!sheet.value.open) sheet.value.showModal()
  sheet.value.scrollTop = 0
  title.value?.focus({ preventScroll:true })
}
function openProfile(id) {
  if (!ready || !props.members.some(person => person.id === id)) return
  if (props.syncHash && location.hash !== profileHash(id)) {
    const switching = sheet.value.open && location.hash.startsWith(hashBase.value)
    const state = { ...history.state }
    if (!switching) state.teamProfile = { base: hashBase.value }
    // A single Back action should always dismiss the sheet, even after switching members.
    history[switching ? 'replaceState' : 'pushState'](state, '', profileHash(id))
  }
  return show(id)
}
function dismiss() {
  clearNotice()
  selected.value = null
  if (sheet.value?.open) sheet.value.close()
  if (focusReturn && focusReturn !== document.body && focusReturn.isConnected) {
    focusReturn.focus({ preventScroll:true })
  } else {
    section.value?.querySelector('button')?.focus({ preventScroll:true })
  }
  focusReturn = null
}
function closeProfile() {
  if (!ready || selected.value == null) return
  const ownsHash = props.syncHash && location.hash === profileHash(selected.value)
  dismiss()
  if (!ownsHash) return
  if (hashEntry()?.base === hashBase.value) history.back()
  else history.replaceState(history.state, '', '#' + encodeURIComponent(props.sectionId))
}
function readHash() {
  if (!ready || !props.syncHash) return
  const member = props.members.find(m => profileHash(m.id) === location.hash)
  if (member) {
    if (selected.value !== member.id) show(member.id, true)
  } else if (selected.value != null) dismiss()
}
function contactMember() {
  const member = active.value
  if (!member || !props.onContact) return
  closeProfile()
  props.onContact(member)
}
async function copyLink() {
  clearNotice()
  const id = selected.value
  // Only include the public page path and profile anchor. Leave query parameters out.
  const link = location.origin + location.pathname + profileHash(id)
  try {
    await navigator.clipboard.writeText(link)
    if (!ready || selected.value !== id) return
    notice.value = 'Link copied'
    resetTimer = setTimeout(clearNotice, 2400)
  } catch {
    if (!ready || selected.value !== id) return
    manualLink.value = link
    await nextTick()
    fallback.value?.select()
  }
}
watch(() => props.members.map(m => m.id), () => {
  if (!ready) return
  if (selected.value != null && !active.value) closeProfile()
  else if (selected.value == null) readHash()
}, { flush: 'post' })
onMounted(() => {
  ready = true
  window.addEventListener('popstate', readHash)
  window.addEventListener('hashchange', readHash)
  readHash()
})
onBeforeUnmount(() => {
  ready = false
  clearNotice()
  window.removeEventListener('popstate', readHash)
  window.removeEventListener('hashchange', readHash)
  if (sheet.value?.open) sheet.value.close()
})
defineExpose({ openProfile, closeProfile })
</script>

<template>
  <section v-if="members.length" :id="sectionId" ref="section" class="tp" :aria-labelledby="sectionId+'-title'">
    <div class="tp-head">
      <h2 :id="sectionId+'-title'">Meet the team<span>.</span></h2>
      <slot name="heading-end" />
    </div>
    <slot name="directory" :members="members" :openProfile="openProfile">
      <ul class="tp-list">
        <li v-for="(m,i) in members" :key="m.id" :data-tone="theme(m,i)">
          <button type="button" class="tp-card" aria-haspopup="dialog"
            :aria-label="'View profile for '+m.name+', '+m.role" @click="openProfile(m.id)">
            <span class="tp-cover"><Wave /></span>
            <span class="tp-card-info">
              <span class="tp-face" aria-hidden="true">
                <slot name="avatar" :member="m">
                  <img v-if="m.avatar && !broken.has(m.avatar)" :src="m.avatar"
                    loading="lazy" alt="" @error="broken.add(m.avatar)">
                  <span v-else>{{ initials(m.name) }}</span>
                </slot>
              </span>
              <strong>{{ m.name }}</strong>
              <span class="tp-role">{{ m.role }}</span>
              <span class="tp-cta">View profile <Icon name="next" /></span>
            </span>
          </button>
        </li>
      </ul>
    </slot>
    <dialog ref="sheet" class="tp-sheet" :aria-labelledby="sectionId+'-name'"
      @scroll.passive="scrolled = $event.target.scrollTop > 5"
      @click.self="closeProfile" @cancel.prevent="closeProfile"
      @close="!sheet?.open && closeProfile()">
      <article v-if="active" :data-tone="theme(active,index)">
        <div class="tp-tools" :class="{ 'tp-scrolled': scrolled }">
          <button type="button" class="tp-back" @click="closeProfile"><Icon name="back" /> Team</button>
          <button v-if="syncHash" type="button" :aria-label="notice || 'Copy profile link'"
            :title="notice || 'Copy profile link'" class="tp-round" @click="copyLink">
            <Icon :name="notice ? 'check' : 'link'" />
          </button>
          <button type="button" class="tp-round" aria-label="Close profile" @click="closeProfile"><Icon name="close" /></button>
        </div>
        <span role="status" class="tp-notice">{{ notice }}</span>
        <label v-if="manualLink" class="tp-manual">Copy profile link
          <input ref="fallback" readonly :value="manualLink" @click="$event.target.select()">
        </label>
        <div :key="active.id" class="tp-details">
          <div class="tp-cover"><Wave /></div>
          <div class="tp-in">
            <div class="tp-face" aria-hidden="true">
              <slot name="avatar" :member="active">
                <img v-if="active.avatar && !broken.has(active.avatar)" :src="active.avatar" alt="" @error="broken.add(active.avatar)">
                <span v-else>{{ initials(active.name) }}</span>
              </slot>
            </div>
            <h2 :id="sectionId+'-name'" ref="title" tabindex="-1" autofocus>{{ active.name }}</h2>
            <p class="tp-role">{{ active.role }}</p>
            <p v-if="active.location" class="tp-location"><Icon name="pin" /> {{ active.location }}</p>
            <div v-if="contact || onContact || github" class="tp-actions">
              <button v-if="onContact" class="tp-primary" type="button" @click="contactMember"><Icon name="mail" /> Contact</button>
              <a v-else-if="contact" class="tp-primary" :href="contact"><Icon name="mail" /> {{ active.contactLabel || 'Contact' }}</a>
              <a v-if="github" :href="github" target="_blank" rel="noopener noreferrer"><Icon name="github" /> GitHub</a>
            </div>
            <div v-if="active.about" class="tp-block">
              <h3>About <small v-if="active.sample" class="tp-sample">Sample profile</small></h3>
              <p>{{ active.about }}</p>
            </div>
            <div v-if="active.skills?.length" class="tp-block">
              <h3>Skills</h3>
              <ul class="tp-tags"><li v-for="skill in active.skills" :key="skill">{{ skill }}</li></ul>
            </div>
            <div v-if="work.length" class="tp-block">
              <h3>Selected work</h3>
              <component :is="safeLink(project.href) ? 'a' : 'div'" v-for="(project,i) in work"
                :key="i" :href="safeLink(project.href) || undefined"
                :target="safeLink(project.href) ? '_blank' : undefined"
                :rel="safeLink(project.href) ? 'noopener noreferrer' : undefined" class="tp-project">
                <span class="tp-code"><Icon name="code" /></span>
                <span>{{ project.title }}<small v-if="project.description">{{ project.description }}</small></span>
                <Icon v-if="safeLink(project.href)" name="next" />
              </component>
            </div>
          </div>
        </div>
        <button v-if="members.length > 1" type="button" class="tp-next" @click="openProfile(nextMember.id)">
          <span>Next profile</span><strong>{{ nextMember.name }}</strong><Icon name="next" />
        </button>
      </article>
    </dialog>
  </section>
</template>

<style scoped>
.tp {
  --panel:#101013; --rule:#29292f; --muted:#b7b7c1; --accent:#a6b2ff;
  --pad:clamp(22px,2.6vw,32px);
  width:100%; max-width:76rem; margin-inline:auto; scroll-margin-top:5.5rem;
  background:var(--team-background, #070708);
  color:#fbfbfd; color-scheme:dark; line-height:1.45; font-family:inherit; text-align:left;
}
.tp [data-tone] { --glow:93,135,255; --ink:#afccff; --ink2:#4567e0 }
.tp [data-tone=amber] { --glow:235,124,62; --ink:#ffd19d; --ink2:#bb5731 }
.tp [data-tone=jade] { --glow:49,190,171; --ink:#9df6da; --ink2:#178978 }
.tp [data-tone=lilac] { --glow:171,117,255; --ink:#d5b9ff; --ink2:#7d55bf }
.tp,.tp *,.tp *::before,.tp *::after { box-sizing:border-box }
.tp :is(h2,h3,p,ul) { padding:0; margin:0 }
.tp ul { list-style:none }
.tp :is(button,a) {
  appearance:none; color:inherit; font:inherit; text-decoration:none; border:0;
  margin:0; padding:0; background:none; cursor:pointer; -webkit-tap-highlight-color:transparent;
}
.tp :is(button,a,input):focus-visible { outline:3px solid var(--accent); outline-offset:4px }
.tp .tp-icon { display:block; width:20px; height:20px; flex:none }
.tp .tp-head { display:flex; align-items:flex-end; justify-content:space-between; gap:16px; margin-bottom:clamp(27px,4vw,44px) }
.tp-head h2 {
  font-size:clamp(2.45rem,6.15vw,4.8rem); line-height:1.04; letter-spacing:-.065em;
  font-weight:750; text-wrap:balance;
}
.tp-head h2 span { color:var(--accent) }
.tp-list { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr)); gap:clamp(19px,2vw,26px) }
.tp-list li { min-width:0 }
.tp .tp-card {
  width:100%; height:100%; display:flex; flex-direction:column; text-align:left;
  position:relative; isolation:isolate; overflow:hidden; border-radius:26px;
  background:var(--panel); border:1px solid var(--rule);
  transition:transform .28s ease,border-color .28s ease;
}
.tp-cover {
  display:block; width:100%; position:relative; overflow:hidden; isolation:isolate;
  height:clamp(142px,13.4vw,172px); color:var(--ink);
  background: radial-gradient(ellipse 55% 125% at 70% 128%,rgba(var(--glow),.52),transparent),
    radial-gradient(ellipse 70% 110% at 109% -6%,rgba(var(--glow),.44),transparent),
    radial-gradient(ellipse 60% 80% at 12% 75%,rgba(var(--glow),.25),transparent),
    linear-gradient(125deg,#14141a,#11121b);
}
.tp-cover::before,.tp-cover::after { content:''; position:absolute; inset:0; pointer-events:none }
.tp-cover::before {
  background:linear-gradient(98deg,transparent 18%,var(--ink2) 50%,transparent 84%);
  opacity:.24; transform:rotate(-26deg) scale(1.45);
}
.tp-cover::after { background:linear-gradient(transparent 56%,var(--panel) 101%) }
.tp-wave {
  width:104%; height:111%; position:absolute; left:-2%; top:-2%;
  mask-image:linear-gradient(to right,#0009,#000 65%,#000d);
  transition:transform .65s cubic-bezier(.2,.7,.25,1);
}
[data-tone=amber] .tp-wave { transform:scaleX(-1) }
.tp .tp-card-info { z-index:1; width:100%; display:flex; flex-direction:column; flex:1; align-items:flex-start; padding:0 var(--pad) }
.tp-face {
  position:relative; --size:clamp(94px,8.65vw,114px); width:var(--size); height:var(--size);
  margin:calc(var(--size) * -.62) 0 19px; border-radius:50%; background:linear-gradient(145deg,var(--ink),var(--ink2));
  color:#141416; font-size:2rem; font-weight:760; letter-spacing:-.045em; display:grid;
  grid-template:100% / 100%; place-items:center; overflow:hidden; box-shadow:0 0 0 5px var(--panel); border:2px solid #f6f6fa;
}
.tp-face img { display:block; width:100%; height:100%; min-width:0; min-height:0; object-fit:cover; border-radius:50% }
.tp-card strong,.tp-in h2 { font-size:clamp(1.75rem,2.6vw,2.16rem); font-weight:720; line-height:1.12; letter-spacing:-.047em; overflow-wrap:anywhere; max-width:100% }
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
  .tp-card:hover .tp-wave { transform:scale(1.065) translateX(-1.2%) }
  [data-tone=amber] .tp-card:hover .tp-wave { transform:scale(-1.065,1.065) translateX(-1.2%) }
}
.tp-sheet {
  font:inherit; color:inherit; margin:auto; padding:0; border:1px solid #3b3b43;
  border-radius:28px; width:min(94%,33.5rem); max-width:100%;
  max-height:92vh; max-height:92dvh; background:var(--panel); overflow:auto;
  box-shadow:0 28px 130px #0009; scrollbar-width:thin; overscroll-behavior:contain; scroll-padding-top:76px;
}
.tp-sheet::backdrop { background:#030305bd; backdrop-filter:blur(9px) }
.tp-sheet[open] { animation:tp-enter .26s cubic-bezier(.18,.8,.3,1) }
.tp-sheet article { position:relative; overflow-wrap:anywhere }
.tp-tools { display:flex; align-items:center; gap:9px; padding:13px 18px; position:sticky; top:0; z-index:4; background:linear-gradient(#0c0c11ba,transparent) }
.tp-tools.tp-scrolled { background:#101013f7; box-shadow:0 1px #ffffff14; backdrop-filter:blur(10px) }
.tp-tools button {
  height:44px; border:1px solid #ffffff25; background:#101014c9; backdrop-filter:blur(14px);
  border-radius:50px; display:inline-flex; justify-content:center; align-items:center;
  gap:8px; font-size:.93rem; font-weight:600;
}
.tp-tools button:hover { background:#313139 }
.tp-tools .tp-back { padding:0 16px; margin-right:auto }
.tp-tools .tp-round { width:44px }
.tp-tools .tp-icon { width:18px; height:18px }
.tp-details { margin-top:-70px; animation:tp-fade .24s ease }
.tp-sheet .tp-cover { height:144px }
.tp-in { padding:0 var(--pad) 26px }
.tp-in .tp-face { --size:94px; margin-top:-56px; margin-bottom:14px }
.tp-in h2 { font-size:clamp(1.9rem,5vw,2.17rem); outline:none }
.tp-in .tp-role { margin-top:4px; font-size:1.02rem }
.tp-in .tp-location { display:flex; align-items:center; gap:6px; font-size:.9rem; margin:8px 0 0; color:var(--muted) }
.tp-location .tp-icon { width:16px; height:16px }
.tp-actions { display:flex; flex-wrap:wrap; align-items:stretch; gap:10px; margin-top:20px }
.tp-actions :is(button,a) {
  background:#1c1c22; border:1px solid #42424b; border-radius:13px; display:flex; justify-content:center;
  align-items:center; flex:1 1 120px; min-height:46px; font-size:.98rem; padding:9px 12px; gap:9px; font-weight:650;
}
.tp-actions .tp-primary { background:#fafafa; color:#111115; border-color:transparent }
.tp-actions :is(a,button):hover { color:#0a0a0f; background:var(--ink); border-color:transparent }
.tp-block { margin-top:22px }
.tp-block h3 { font-size:1.08rem; font-weight:690; letter-spacing:-.026em; margin:0 0 8px }
.tp-block .tp-sample { margin-left:6px; color:var(--ink); font-size:.875rem; font-weight:520; letter-spacing:0 }
.tp-block p { font-size:.99rem; line-height:1.55; color:#c3c3cd }
.tp-tags { display:flex; flex-wrap:wrap; gap:7px }
.tp-tags li { padding:5px 13px; font-size:.88rem; font-weight:510; border-radius:24px; background:#19191e; border:1px solid #36363e }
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
.tp-manual input { display:block; width:100%; margin-top:8px; border:1px solid #62626c; color:white; background:#070709; font-size:1rem; padding:11px; border-radius:9px }
.tp-manual + .tp-details { margin-top:0 }
:global(html:has(.tp-sheet[open])) { overflow:hidden }
@media(max-width:640px) {
  .tp .tp-head h2 { font-size:clamp(2.23rem,10.4vw,3.6rem) }
  .tp .tp-card { border-radius:22px }
  .tp-card .tp-cover { height:126px }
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
</style>
