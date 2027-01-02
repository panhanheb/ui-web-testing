<script setup lang="ts">
import { ArrowDown, ArrowUpRight, BookMarked, MapPin, MessageCircle } from '@lucide/vue'

const creator = useCreator()
const { work, team, services, tools, packages, githubPage } = creator
function memberPhoto(name: string | undefined, size: number) {
  const link = team.entries.find(member => member.label === name)?.socials.find(social => social.label === 'GitHub')
  return githubPhoto(link?.url ?? (name === creator.name ? creator.github : undefined), size)
}
const members = team.entries.map(member => ({ ...member, photo: memberPhoto(member.label, 460) }))
/** What each profile shows comes from the rest of the page, so nothing is said twice or made up. */
const profiles = members.map(({ label: name, description: role, photo, socials }) => {
  const own = name === creator.name
  const links = own && !socials.some(link => link.label === 'GitHub') ? [{ label: 'GitHub', url: creator.github }, ...socials] : socials
  const { email } = creator
  return {
    id: teamId(name),
    name, role, avatar: photo,
    location: own ? creator.location : undefined,
    about: own ? creator.bio : undefined,
    skills: own ? tools.rows.filter(([area]) => area === 'Mobile development' || area === 'State management').flatMap(([, list = '']) => list.split(', ')) : undefined,
    projects: work.entries.filter(project => project.owner === name)
      .map(({ label, description, url }) => ({ title: label, description, href: url || undefined })),
    links: links.map(({ label, url }) => ({ label, url: githubPage(url) })),
    contact: email ? { label: own ? 'Contact' : 'Contact the team', href: `mailto:${email}${own ? '' : `?subject=${encodeURIComponent(`For ${name}`)}`}` } : undefined,
  }
})
const teamWithPhotos = members.filter(member => member.photo)
const creatorSocials = team.entries.find(member => member.label === creator.name)?.socials ?? []
const footerLinks = [
  { label: 'GitHub', url: githubPage(creator.github) },
  ...creatorSocials.filter(link => link.label === 'Facebook'),
  ...(creator.telegram ? [{ label: 'Telegram', url: `https://t.me/${creator.telegram}` }] : []),
  ...(creator.email ? [{ label: 'Email', url: `mailto:${creator.email}` }] : []),
]
const { approved, verifiedUsers, verifiedPackages } = useApproved()
/** Member names by GitHub username, in small letters. */
const teamUsers = Object.fromEntries(team.entries.flatMap(({ label, socials }) => {
  const url = socials.find(link => link.label === 'GitHub')?.url ?? (label === creator.name ? creator.github : undefined)
  const user = url && parseProfile(url)
  return user ? [[user.toLowerCase(), label]] : []
}))
/** The ids of team members with the blue tick. */
const verifiedMembers = computed(() => verifiedUsers.value.flatMap(user => teamUsers[user] ? [teamId(teamUsers[user])] : []))
/** Something verified gets a card of its own only when nothing else on the page shows it. */
const community = computed(() => approved.value.filter(item => item.kind === 'profile' ? !teamUsers[item.folder.toLowerCase()]
  : item.kind !== 'verify-package' || !(packages.some(own => own.name === item.name) || approved.value.some(other => other.kind === 'package' && other.name === item.name))))
const year = new Date().getUTCFullYear()
const packagePhotos = Object.fromEntries(packages.map(({ owner }) => [owner, memberPhoto(owner, 96)]))
const activeProject = ref<string>()
// One card shows everyone's agent skills, in place of a card per person.
const skillGroups = work.entries.flatMap(({ owner, url, description }) => {
  const library = findSkillLibrary(url)
  return library ? [{ owner, photo: memberPhoto(owner, 96), description, library }] : []
})
const skillsLabel = work.entries.find(project => findSkillLibrary(project.url))?.label
const linkLabel = (url: string) => url.startsWith('https://github.com/') ? 'View repository' : 'Open project'
const projects = work.entries.filter(project => !findSkillLibrary(project.url))
</script>

<template>
  <article id="about" aria-labelledby="creator-role">
    <header class="relative isolate overflow-hidden bg-black border-b border-[#1c1c29]">
      <img class="hero-map" src="/img/phnom-penh/2.svg" alt="" width="1040" height="1040">
      <div class="profile intro">
        <div class="relative z-10">
          <p class="location"><strong class="print-name">{{ creator.name }}</strong> <span><MapPin :size="15" aria-hidden="true" /> {{ creator.location }}</span></p>
          <MetalTitle id="creator-role" :text="creator.role" />
          <p class="bio">{{ creator.bio }}</p>
          <nav class="actions" aria-label="Profile actions">
            <a class="primary-action" href="#work">Selected work <ArrowDown :size="16" aria-hidden="true" /></a>
            <a class="secondary-action" href="#contact">Contact <MessageCircle :size="16" aria-hidden="true" /></a>
            <a v-if="teamWithPhotos.length" class="team-link" href="#team">
              <img
                v-for="member in teamWithPhotos" :key="member.label"
                :src="memberPhoto(member.label, 96)" alt="" width="43" height="43"
              >
              <span>Meet the team</span>
            </a>
          </nav>
        </div>
        <div class="phone-stage pointer-events-none absolute inset-y-0">
          <PhoneMockup />
        </div>
      </div>
    </header>

    <div class="profile details">
      <section id="work">
        <h2>{{ work.heading }}</h2>
        <ul class="projects">
          <li v-if="skillGroups.length"><AgentSkills :groups="skillGroups" :label="skillsLabel" /></li>
          <li v-for="project in projects" :key="`${project.owner}-${project.label}`">
            <div
              class="project"
              @mouseenter="activeProject = project.label" @mouseleave="activeProject = undefined"
              @focusin="activeProject = project.label" @focusout="activeProject = undefined"
            >
              <div class="project-copy">
                <small v-if="project.url">
                  <BookMarked :size="16" aria-hidden="true" />
                  <span>{{ project.url.slice(8) }}</span>
                </small>
                <h3>{{ project.label }}</h3>
                <p>{{ project.description }}</p>
                <div v-if="project.url" class="project-actions">
                  <NuxtLink class="repository-link" :to="githubPage(project.url)" :aria-label="`${linkLabel(project.url)} for ${project.label}`">
                    <span class="project-action">{{ linkLabel(project.url) }} <ArrowUpRight :size="16" aria-hidden="true" /></span>
                  </NuxtLink>
                </div>
              </div>
              <ProjectArtwork :label="project.label" :active="activeProject === project.label" :ready="!!project.url" />
            </div>
          </li>
        </ul>
      </section>

      <section v-if="community.length" id="community">
        <h2>From the community</h2>
        <CommunityList :items="community" :verified="verifiedPackages" />
      </section>

      <section v-if="packages.length" id="packages">
        <h2>Packages</h2>
        <PackageList :photos="packagePhotos" :verified="verifiedPackages" />
      </section>

      <section id="team">
        <h2>{{ team.heading }}</h2>
        <TeamProfiles :members="profiles" :verified="verifiedMembers" />
      </section>

      <section id="services">
        <h2>{{ services.heading }}</h2>
        <ul class="services">
          <li v-for="service in services.entries" :key="service.label">
            <div class="service-card">
              <span class="icon-tile" aria-hidden="true">
                <component :is="serviceIcons[service.icon]" :size="20" />
              </span>
              <h3>{{ service.label }}</h3>
              <p>{{ service.description }}</p>
            </div>
          </li>
        </ul>
      </section>

      <section id="technical-skills">
        <h2>{{ tools.heading }}</h2>
        <TechBoard
          :name="creator.name" :role="creator.role" :location="creator.location" :photo="memberPhoto(creator.name, 120)"
          :columns="tools.columns" :rows="tools.rows"
        />
      </section>
    </div>

    <footer id="footer">
      <div class="profile">
        <div id="contact" class="footer-base">
          <div>
            <h2>Contact</h2>
            <p>Have an app in mind? Send me a message. You can also join the team, add your skill or package, or ask for the blue tick.</p>
          </div>
          <div class="footer-buttons">
            <nav class="social-links" aria-label="Contact links">
              <NuxtLink
                v-for="link in footerLinks" :key="link.label"
                :to="link.url" :target="link.url.startsWith('https:') ? '_blank' : undefined" :rel="link.url.startsWith('https:') ? 'noopener' : undefined"
                :aria-label="link.label === 'Email' ? `Email ${creator.name}` : `${creator.name} on ${link.label}`"
              >
                <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" aria-hidden="true">
                  <path :d="socialIcons[link.label]" />
                </svg>
                {{ link.label }}
              </NuxtLink>
            </nav>
            <RequestForm :kinds="['skill', 'package', 'verify-package', 'profile', 'join']" />
          </div>
        </div>
        <small><span>© {{ year }} {{ creator.name }}</span> <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">Maps © OpenStreetMap</a> <span>{{ creator.role }} in {{ creator.location }}</span></small>
      </div>
    </footer>
  </article>
</template>

<style scoped>
article {
  --accent: #e6bd94;
  --tile: #1f1710;
  --code: #f0d3b2;
  --line: #332b24;
  --card: #100e0c;
  color: #bfb5aa;
  --edge: #44382d;
  --radius: 16px;
  overflow-x: clip;
  font-size: 16px;
  line-height: 1.62;
  font-weight: 450;
}
.profile { width: min(88%, 1110px); margin-inline: auto; }
.intro {
  display: grid;
  grid-template-columns: 53% 47%;
  align-items: center;
  justify-content: space-between;
  padding-block: clamp(72px, 7.4vw, 112px);
}
.phone-stage {
  left: calc(50% + min(23.5vw, 310px));
  width: min(68%, 1100px);
  transform: translateX(-50%);
}
/* Phnom Penh at night behind the phone, faded out before the text. */
.hero-map {
  position: absolute;
  z-index: -1;
  top: 46%;
  left: calc(50% + min(23.5vw, 310px));
  width: 800px;
  max-width: none;
  height: auto;
  transform: translate(-50%, -36%);
  opacity: .8;
  mask-image: radial-gradient(ellipse 50% 42% at 50% 38%, black 25%, transparent);
}
@media screen {
  header { color: #bec1ca; }
  header #creator-role { color: white; }
  .print-name { display: none; }
  /* Keeps the text clear of the map. */
  .intro > div:first-child::before { position: absolute; z-index: -1; inset: -200px -50px -200px -100vw; background: linear-gradient(90deg, black calc(100% - 420px), #000c calc(100% - 150px), transparent); content: ''; pointer-events: none; }
}
h1, h2, p { margin: 0; }
h1, h2, strong { color: var(--ink); }
.location { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 14px; font-size: 15px; font-weight: 540; }
.location span { display: inline-flex; align-items: center; gap: 5px; }
.location strong { font-weight: 660; }
#creator-role {
  margin-top: 15px;
  font-size: clamp(46px, 5.3vw, 76px);
  font-weight: 720;
  line-height: 1.05;
  letter-spacing: -.035em;
}
.bio { margin-top: 19px; font-size: 17px; max-width: 58ch; text-wrap: pretty; }
.actions { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; margin-top: 26px; }
.actions > *, .actions a { border-radius: 10px; }
.actions a { padding: 0 17px; height: 44px; }
.actions .primary-action { color: #12100e; background: #f4f4f8; }
.actions .primary-action:hover { background: #e6ddd3; }
.actions .secondary-action { color: white; background: #12100e; border: 1px solid var(--edge); }
.actions .secondary-action:hover { background: #1f1a15; border-color: #8a7259; }
.actions .team-link { gap: 0; padding: 0; border-radius: 22px; }
.team-link img { border-radius: 50%; border: 2px solid #f4f4f8; transition: transform .18s; }
.team-link img + img { margin-left: -12px; }
.team-link span { margin-left: 10px; color: #e6ddd3; }
.team-link:hover span { color: white; text-decoration: underline; text-underline-offset: 4px; }
.team-link:hover img { transform: translateY(-2px); }

h2, h3 { line-height: 1.2; letter-spacing: -.03em; }
h2 { font-size: clamp(28px, 2.6vw, 36px); font-weight: 710; }
h3 { margin: 0; font-size: 19px; color: var(--ink); font-weight: 660; letter-spacing: -.015em; }
ul { list-style: none; padding: 0; margin: 0; }
.projects small { color: var(--accent); overflow-wrap: anywhere; }
.services p { font-size: 15px; }

@media screen {
  .details { padding-top: clamp(52px, 6vw, 84px); }
  section { padding-bottom: clamp(60px, 7vw, 96px); scroll-margin-top: 32px; }
  section > h2 { margin-bottom: 28px; }
  .projects { display: grid; gap: 22px; }
  .projects .project {
    position: relative;
    display: grid;
    grid-template-columns: 51% 49%;
    align-items: stretch;
    gap: 0;
    overflow: hidden;
    border-radius: var(--radius);
    border: 1px solid var(--line);
    background: var(--card);
    transition: border-color .2s;
  }
  .project:has(.repository-link:is(:hover, :focus-visible)) {
    border-color: #8a7259;
  }
  .project-copy { align-self: center; min-width: 0; padding: clamp(28px, 3vw, 44px); padding-right: 0; }
  .projects small { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; }
  .projects h3 { margin: 16px 0 8px; font-size: clamp(23px, 1.9vw, 27px); letter-spacing: -.025em; }
  .projects p { max-width: 50ch; text-wrap: pretty; }
  .project-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; margin-top: 24px; }
  .repository-link { border-radius: 10px; }
  /* Keep the card clickable without nesting the install button in a link. */
  .repository-link::after { content: ''; position: absolute; inset: 0; z-index: 1; }
  .project-action {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 10px 16px;
    border-radius: 10px;
    background: #12100e;
    color: white;
    box-shadow: inset 0 0 0 1px var(--edge);
    font-size: 14px;
    font-weight: 620;
    transition: background-color .2s;
  }
  .repository-link:is(:hover, :focus-visible) .project-action { background: #1f1a15; box-shadow: inset 0 0 0 1px #8a7259; }


  .services { display: grid; gap: 18px; }
  .service-card {
    height: 100%;
    display: grid;
    grid-template-columns: auto 1fr;
    align-content: start;
    align-items: center;
    gap: 14px 13px;
    padding: clamp(18px, 1.85vw, 24px);
    background: #08080b url('/img/service-waves.webp') 50% var(--wave, 34%) / cover;
    border: 1px solid #332b24;
    border-radius: var(--radius);
  }
  /* Each card shows a different part of the same picture. */
  .services li:nth-child(2) { --wave: 58%; }
  .services li:nth-child(3) { --wave: 5%; }
  .services li:nth-child(4) { --wave: 82%; }
  .services li:nth-child(5) { --wave: 46%; }
  .icon-tile {
    flex: none;
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    color: #e6bd94;
    background: #1f1710;
    border: 1px solid #4d3a29;
    border-radius: 10px;
  }
  .services h3 { color: #f8efe5; font-size: 18px; }
  .services p { grid-column: 1 / -1; color: #d3c8bc; text-wrap: pretty; }

  footer { background: var(--surface); border-top: 1px solid var(--line); font-size: 14px; }
  .footer-base {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 24px 40px;
    padding-block: clamp(44px, 5vw, 64px);
    scroll-margin-top: 20px;
  }
  #contact > div:first-child { flex: 1 1 280px; }
  .footer-buttons { display: grid; gap: 8px; }
  footer h2 + p { max-width: 60ch; margin-top: 8px; font-size: 16px; text-wrap: pretty; }
  footer small { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 20px; padding-block: 18px 28px; border-top: 1px solid var(--line); color: #aba096; font-size: 13px; }
  footer small a { display: inline; font-size: inherit; font-weight: inherit; }
  footer small a:hover { color: white; text-decoration: underline; text-underline-offset: 3px; }
  .social-links { display: flex; flex-wrap: wrap; gap: 8px; }
  .social-links a { gap: 10px; min-height: 48px; padding-inline: 18px; border: 1px solid var(--line); border-radius: 10px; color: var(--ink); background: var(--card); }
  .social-links a:hover { border-color: #8a7259; background: #1f1a15; }
}
@media screen and (min-width: 390px) and (max-width: 560px) {
  .social-links { display: grid; grid-template-columns: 1fr 1fr; }
  .social-links a { justify-content: flex-start; gap: 8px; padding-inline: 12px; }
}
/* Three cards a row. A last row of two shares the full width. */
@media screen and (min-width: 940.02px) {
  .services { grid-template-columns: repeat(6, minmax(0, 1fr)); }
  .services li { grid-column: span 2; }
  .services li:nth-child(3n + 1):nth-last-child(2),
  .services li:nth-child(3n + 2):last-child { grid-column: span 3; }
}
@media screen and (max-width: 940px) {
  .profile { width: min(90%, 760px); }
  .intro { grid-template-columns: 55% 45%; padding-block: 56px; }
  .phone-stage { width: 52%; left: 76%; }
  .hero-map { left: 74%; }
  .intro > div:first-child::before { right: -16px; background: linear-gradient(90deg, black calc(100% - 260px), #000c calc(100% - 70px), transparent); }
  .services { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
  .services li:nth-child(odd):last-child { grid-column: 1 / -1; }
  .projects .project { grid-template-columns: 55% 45%; }
  .projects p { font-size: 15px; }
}
@media screen and (min-width: 701px) and (max-height: 480px) {
  .intro { padding-block: 24px; }
  .bio { margin-top: 12px; font-size: 16px; line-height: 1.5; }
  nav { margin-top: 18px; }
}
@media screen and (max-width: 700px) {
  .intro { display: block; padding-top: 36px; padding-bottom: 26px; }
  .hero-map { top: auto; left: 50%; bottom: -80px; width: 560px; transform: translateX(-50%); }
  .intro > div:first-child::before { content: none; }
  .phone-stage {
    position: relative;
    height: clamp(380px, 112vw, 460px);
    width: 100vw;
    left: 50%;
  }
  #creator-role { font-size: clamp(28px, 8.1vw, 46px); }
  .bio { font-size: 16px; margin-top: 15px; }
  .actions { gap: 8px; margin-top: 20px; }
  .actions a { font-size: 13px; padding-inline: 11px; gap: 6px; }
  section > h2 { margin-bottom: 20px; }
  .projects .project {
    grid-template-columns: 100%;
  }
  .agents { grid-row: 1; width: min(100%, 430px); justify-self: center; }
  .project-copy { padding: 6px 22px 24px; }
  .projects small { font-size: 13px; }
  .projects h3 { margin-top: 12px; }
  .project-actions { margin-top: 19px; }
  .services { grid-template-columns: 100%; gap: 12px; }
  .service-card { align-items: start; gap: 4px 14px; padding: 19px; }
  .icon-tile { height: 36px; width: 36px; }
  .service-card .icon-tile { grid-row: span 2; }
  .services h3 { font-size: 17px; }
  .services p { grid-column: 2; }
}
@media screen and (max-width: 355px) {
  .actions a { padding-inline: 8px; }
  section > h2 { font-size: 25px; }
  .project-copy { padding-inline: 17px; }
  .service-card { padding: 16px; column-gap: 10px; }
}
@media screen and (max-width: 389px) {
  .team-link img { width: 36px; height: 36px; }
  .project-actions { gap: 8px; }
  .project-action { min-height: 43px; padding-inline: 8px; gap: 6px; font-size: 13px; }
}
@page { size: A4; margin: 14mm; }
@media print {
  /* The page has to fit on one sheet. */
  nav, footer, .hero-map, #community, #packages, .projects svg, .project-actions, .agents, .icon-tile { display: none !important; }
  article {
    --accent: #5744c3;
    --line: #e4e5ef;
    print-color-adjust: exact;
    font-size: 9pt;
    line-height: 1.35;
    color: #34364a;
  }
  .profile { width: 100%; }
  header { background: white; isolation: auto; overflow: visible; }
  header, .intro > div:first-child { position: static; z-index: auto; }
  .intro { grid-template-columns: 75% 21%; padding: 0 0 14px; border-bottom: 2px solid var(--accent); }
  .phone-stage {
    position: relative;
    inset: auto;
    width: 100%;
    aspect-ratio: 1;
    transform: none;
    background: url('/img/orbit-particles.webp') center / cover;
    filter: invert(1) grayscale(1);
  }
  .phone-stage > * { display: none; }
  #creator-role { font-size: 30pt; margin-top: 5px; }
  .location { font-size: 9pt; }
  .bio { font-size: 9pt; max-width: none; margin-top: 8px; }
  section { display: grid; padding-block: 10px; grid-template-columns: 20% minmax(0, 1fr); gap: 3%; break-inside: avoid; border-bottom: 1px solid var(--line); }
  section > h2 { font-size: 13pt; margin-top: 4px; }
  .projects > li + li { margin-top: 8px; }
  .projects .project { display: block; }
  .project-copy { display: grid; gap: 3px; }
  .projects small { order: 1; }
  .projects .project, .projects small, .services p { font-size: 9pt; }
  h3 { font-size: 10pt; }
  .services { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 18px; }
  .services p { margin-top: 2px; }
}
</style>
