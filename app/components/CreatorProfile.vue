<script setup lang="ts">
import {
  ArrowDown, ArrowUpRight, BadgeCheck, BookMarked, Bot, CodeXml,
  MapPin, Package, PencilRuler, Smartphone, Wrench,
} from '@lucide/vue'
import type { BotAvatarType } from 'bot-avatars'
import MetalInk from './MetalInk.vue'
import SkillInstaller from './SkillInstaller.vue'
import { skillRepository } from '~/utils/agentSkills'

const { work, team, services, tools, skills } = creator
const serviceIcons = [Smartphone, PencilRuler, Package, Bot, Wrench]
const skillBots: Record<string, BotAvatarType> = {
  'Mobile development': 'square',
  Databases: 'drop',
  Architecture: 'hexagon',
  'State management': 'circle',
  'Developer tools': 'cat',
}
const teamBots = [
  { type: 'star', color: '#FFC453' },
  { type: 'clover', color: '#9872FA' },
  { type: 'flower', color: '#50DDB5' },
] as const
const teamPhotos: Record<string, string> = {
  'Im Vannet': '/img/im-vannet.jpg',
  [creator.name]: '/img/nheb-panha.jpg',
  'Tha Seyha': '/img/tha-seyha.jpg',
}
const teamWithPhotos = team.entries.filter(member => teamPhotos[member.label ?? ''])
const creatorSocials = team.entries.find(member => member.label === creator.name)?.socials ?? []
const footerLinks = [
  { label: 'GitHub', url: creator.github },
  ...creatorSocials.filter(link => link.label !== 'GitHub'),
]
const year = new Date().getUTCFullYear()
const activeProject = ref<string>()
const owners = team.entries.filter(member => work.entries.some(project => project.owner === member.label))
const selectedOwner = ref(work.entries[0]?.owner)
const profile = computed(() => {
  const member = team.entries.find(entry => entry.label === selectedOwner.value)
  const github = member?.socials.find(link => link.label === 'GitHub')?.url
    ?? (member?.label === creator.name ? creator.github : undefined)
  return { role: member?.description, github }
})
const visibleProjects = computed(() => work.entries.filter(project => !project.owner || project.owner === selectedOwner.value))
</script>

<template>
  <article id="about" aria-labelledby="creator-role">
    <header class="relative isolate overflow-hidden bg-black border-b border-[#1c1c29]">
      <div class="profile intro">
        <div class="relative z-10">
          <p class="location"><MapPin :size="16" aria-hidden="true" /> {{ creator.location }}</p>
          <MetalTitle id="creator-role" :text="creator.role" />
          <p class="bio">{{ creator.bio }}</p>
          <nav class="actions" aria-label="Profile actions">
            <BeamFrame inline theme="dark">
              <a class="dark-action" href="#work">Selected work <ArrowDown :size="16" /></a>
            </BeamFrame>
            <BeamFrame inline theme="light">
              <a class="github-link" :href="creator.github" target="_blank" rel="noopener">
                View GitHub <ArrowUpRight :size="16" aria-hidden="true" />
              </a>
            </BeamFrame>
            <a v-if="teamWithPhotos.length" class="team-link" href="#team">
              <img
                v-for="member in teamWithPhotos" :key="member.label"
                :src="teamPhotos[member.label ?? '']" alt="" width="43" height="43"
              >
              <span>Meet the team</span>
            </a>
          </nav>
        </div>
        <div class="particle-stage pointer-events-none absolute inset-y-0" aria-hidden="true">
          <BackgroundsOrganicParticleBackground mode="orbit" :particle-count="20000" :pointer-force="-0.28" />
          <PhoneMockup />
        </div>
      </div>
    </header>

    <div class="profile details">
      <section id="work">
        <h2>{{ work.heading }}</h2>
        <div v-if="owners.length > 1" class="owners" role="tablist" aria-label="Developers" @keydown="moveTab">
          <MetalSurface v-for="(owner, i) in owners" :key="owner.label" role="presentation" theme="dark" :radius="22">
            <button
              :id="`developer-${i}`" type="button" role="tab" aria-controls="developer-work"
              :aria-selected="owner.label === selectedOwner" :tabindex="owner.label === selectedOwner ? 0 : -1"
              @click="selectedOwner = owner.label"
            >
              <img v-if="teamPhotos[owner.label ?? '']" :src="teamPhotos[owner.label ?? '']" alt="" width="28" height="28">
              {{ owner.label }}
            </button>
          </MetalSurface>
        </div>
        <div
          id="developer-work" :key="selectedOwner" class="developer"
          :role="owners.length > 1 ? 'tabpanel' : undefined"
          :aria-labelledby="owners.length > 1 ? `developer-${owners.findIndex(owner => owner.label === selectedOwner)}` : undefined"
        >
          <p v-if="profile.role" class="developer-info">
            {{ profile.role }}
            <a v-if="profile.github" :href="profile.github" target="_blank" rel="noopener">{{ profile.github.slice(8) }} <ArrowUpRight :size="14" aria-hidden="true" /></a>
          </p>
          <ul class="projects">
            <li v-for="project in visibleProjects" :key="`${project.owner}-${project.label}`">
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
                    <SkillInstaller v-if="project.url === `https://github.com/${skillRepository}`" />
                    <a class="repository-link" :href="project.url" target="_blank" rel="noopener" :aria-label="`View repository for ${project.label}`">
                      <BeamFrame inline theme="dark" class="project-action-beam">
                        <span class="project-action">View repository <ArrowUpRight :size="16" aria-hidden="true" /></span>
                      </BeamFrame>
                    </a>
                  </div>
                </div>
                <CodePreview v-if="project.url === `https://github.com/${skillRepository}`" :active="activeProject === project.label" />
                <ProjectArtwork v-else :label="project.label" :active="activeProject === project.label" :ready="!!project.url" />
              </div>
            </li>
          </ul>
        </div>
      </section>

      <section id="team">
        <h2>{{ team.heading }}</h2>
        <ul class="team">
          <li v-for="(member, i) in team.entries" :key="member.label">
            <MetalSurface block theme="dark" :radius="18">
              <div class="team-card">
                <div class="team-avatar" aria-hidden="true">
                  <img v-if="teamPhotos[member.label ?? '']" :src="teamPhotos[member.label ?? '']" alt="" width="56" height="56">
                  <LazyBotCanvas
                    v-else
                    theme="dark"
                    :options="{
                      ...teamBots[i % teamBots.length]!, shading: 'smooth', face: 'mouth',
                      seed: i / team.entries.length, jumpEvery: 0, jumpHeight: 14,
                    }"
                  />
                </div>
                <div class="member">
                  <h3>{{ member.label }} <BadgeCheck class="verified" role="img" aria-label="Verified" :aria-hidden="false" /></h3>
                  <p v-if="member.description">{{ member.description }}</p>
                </div>
                <SocialMenu :name="member.label ?? ''" :links="member.socials" />
              </div>
            </MetalSurface>
          </li>
        </ul>
      </section>

      <section id="services">
        <h2>{{ services.heading }}</h2>
        <ul class="services">
          <li v-for="(service, i) in services.entries" :key="service.label">
            <MetalSurface block theme="dark" :radius="18">
              <div class="service-card">
                <span class="service-icon" aria-hidden="true">
                  <component :is="serviceIcons[i] ?? CodeXml" :size="21" />
                </span>
                <h3>{{ service.label }}</h3>
                <p>{{ service.description }}</p>
              </div>
            </MetalSurface>
          </li>
        </ul>
      </section>

      <section id="technical-skills">
        <h2 id="tools-title">{{ tools.heading }}</h2>
        <TechMarquee />
        <BeamFrame as="div" flow theme="dark" class="skills-beam">
          <table aria-labelledby="tools-title">
            <thead>
              <tr><th v-for="column in tools.columns" :key="column" scope="col">{{ column }}</th></tr>
            </thead>
            <tbody>
              <tr v-for="([area, technologies], i) in tools.rows" :key="area">
                <th scope="row">
                  <div class="discipline">
                    <div class="skill-avatar" aria-hidden="true">
                      <LazyBotCanvas
                        theme="dark"
                        :options="{
                          type: skillBots[area ?? ''] ?? 'clover', shading: 'smooth', face: 'mouth',
                          seed: i / tools.rows.length, jumpEvery: 0, jumpHeight: 14,
                        }"
                      />
                    </div>
                    {{ area }}
                  </div>
                </th>
                <td>
                  <ul class="technologies">
                    <li v-for="technology in technologies?.split(', ')" :key="technology">{{ technology }}</li>
                  </ul>
                </td>
              </tr>
            </tbody>
          </table>
        </BeamFrame>
      </section>

      <section id="workflows">
        <h2>{{ skills.heading }}</h2>
        <div class="workflows">
          <p>{{ skills.intro }}</p>
          <ul class="skills">
            <li v-for="skill in skills.entries" :key="skill.label">
              <StudioOrb
                class="workflow-orb"
                state="working"
                :size="20"
                dark
                color="#a896ff"
              />
              <strong>{{ skill.label }}</strong>
              <span>{{ skill.description }}</span>
            </li>
          </ul>
        </div>
      </section>
    </div>

    <footer id="footer">
      <div class="profile">
        <div class="footer-base">
          <small>© {{ year }} {{ creator.name }}</small>
          <nav class="social-links" aria-label="Social profiles">
            <a
              v-for="link in footerLinks" :key="link.label"
              :href="link.url" target="_blank" rel="noopener"
              :aria-label="`${creator.name} on ${link.label}`" :title="link.label"
            >
              <MetalSurface variant="circle" theme="dark" :strength="0.9">
                <span class="social-icon">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" aria-hidden="true">
                    <path :id="`footer-${link.label}`" :d="socialIcons[link.label]" />
                    <MetalInk :target="`footer-${link.label}`" />
                  </svg>
                </span>
              </MetalSurface>
            </a>
          </nav>
        </div>
        <svg class="footer-name" viewBox="0 0 1100 182" role="img" :aria-label="creator.name">
          <defs>
            <linearGradient id="name-silver" x1="0" y1="0" x2="0" y2="1">
              <stop stop-color="#f4f4ff" />
              <stop offset=".58" stop-color="#b1afca" />
              <stop offset="1" stop-color="#655d89" />
            </linearGradient>
          </defs>
          <text
            id="footer-letters" x="-11" y="164" textLength="1104" lengthAdjust="spacingAndGlyphs"
            font-size="216" font-weight="740" letter-spacing="-.055em" fill="url(#name-silver)"
          >{{ creator.name }}</text>
          <MetalInk target="footer-letters" />
        </svg>
      </div>
    </footer>
  </article>
</template>

<style scoped>
article {
  --accent: #a896ff;
  --line: #232333;
  --card: #111119;
  color: #b4b7c7;
  /* The metal glow extends past the cards. Keep it from scrolling the page. */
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
  padding-block: clamp(76px, 7.8vw, 120px);
}
.particle-stage {
  left: calc(50% + min(23.5vw, 310px));
  width: min(68%, 1100px);
  transform: translateX(-50%);
  mask-image: linear-gradient(90deg, transparent max(19%, 50% - 275px), black 32% 88%, transparent);
}
@media (scripting: none) {
  .particle-stage { background: url('/img/orbit-particles.webp') center / contain no-repeat; }
}
@media screen {
  header { color: #bec1ca; }
  header #creator-role { color: white; }
}
h1, h2, p { margin: 0; }
h1, h2, strong, th { color: var(--ink); }
.location { display: flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 600; }
#creator-role {
  margin-top: 15px;
  font-size: clamp(46px, 5.3vw, 76px);
  font-weight: 720;
  line-height: 1.05;
  letter-spacing: -.06em;
}
.bio { margin-top: 19px; font-size: 17px; max-width: 58ch; text-wrap: pretty; }
.actions { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; margin-top: 26px; }
.actions > *, .actions a { border-radius: 10px; }
.actions a { padding: 0 17px; height: 43px; }
.dark-action { color: white; background: #14141d; box-shadow: inset 0 0 0 1px #ffffff38; }
.dark-action:hover { background: #30303d; }
.github-link { color: #14141d; background: #f4f4f8; border: 1px solid #f4f4f8; }
.github-link:hover { background: #dedfe5; }
.actions .team-link { gap: 0; padding: 0; border-radius: 22px; }
.team-link img { border-radius: 50%; border: 2px solid #f4f4f8; transition: transform .18s; }
.team-link img + img { margin-left: -12px; }
.team-link span { margin-left: 10px; color: #dedfe5; }
.team-link:hover span { color: white; text-decoration: underline; text-underline-offset: 4px; }
.team-link:hover img { transform: translateY(-2px); }

h2, h3 { line-height: 1.2; letter-spacing: -.04em; }
h2 { font-size: clamp(28px, 2.6vw, 36px); font-weight: 710; }
h3 { margin: 0; font-size: 19px; color: var(--ink); font-weight: 680; letter-spacing: -.025em; }
ul { list-style: none; padding: 0; margin: 0; }
.projects small { color: var(--accent); overflow-wrap: anywhere; }
table { width: 100%; text-align: left; border-spacing: 0; }
th, td { padding: 0; }
tbody th { font-weight: 650; }
.team p, .services p, table { font-size: 15px; }

@media screen {
  .details { padding-top: clamp(40px, 4vw, 64px); }
  section { padding-bottom: clamp(48px, 5vw, 60px); scroll-margin-top: clamp(24px, 3vw, 36px); }
  section > h2 { margin-bottom: 24px; }
  .owners { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 18px; }
  .owners button {
    height: 44px;
    padding: 0 16px 0 8px;
    border-radius: 22px;
    color: #a3a6b8;
    background: var(--card);
    box-shadow: inset 0 0 0 1px #6a6a85;
  }
  .owners button:hover { color: white; background: #1c1c27; }
  .owners button[aria-selected='true'] { color: white; background: #30303d; }
  /* The metal ring sits behind the button, so its host carries the fill. */
  .owners :deep(:is(.metal-surface, .metal-mount, .metal-slot)) { display: inline-flex; }
  .owners :deep(.metal-fx-root) { background: var(--card); transition: background-color .18s; }
  .owners :deep(.metal-fx-root:hover) { background: #1c1c27; }
  .owners :deep(.metal-fx-root:has([aria-selected='true'])) { background: #30303d; }
  .owners .metal-slot > button[aria-selected] { background: none; box-shadow: none; }
  .owners img { border-radius: 50%; }
  .developer-info { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 14px; margin-bottom: 16px; font-size: 14px; }
  .developer-info a { gap: 4px; color: var(--accent); }
  .developer-info a:hover { color: white; }
  .projects { display: grid; gap: 22px; }
  .projects .project {
    position: relative;
    display: grid;
    grid-template-columns: 51% 49%;
    align-items: stretch;
    gap: 0;
    overflow: hidden;
    border-radius: 18px;
    border: 1px solid var(--line);
    background: var(--card);
    transition: border-color .2s, box-shadow .2s;
  }
  .project:has(.repository-link:is(:hover, :focus-visible)) {
    border-color: #6a6a85;
    box-shadow: 0 14px 40px #00000059;
  }
  .project-copy { align-self: center; min-width: 0; padding: clamp(28px, 3vw, 44px); padding-right: 0; }
  .projects small { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; }
  .projects h3 { margin: 16px 0 8px; font-size: clamp(25px, 2vw, 30px); letter-spacing: -.04em; }
  .projects p { max-width: 50ch; text-wrap: pretty; }
  .project-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; margin-top: 24px; }
  .repository-link, .project-action-beam { border-radius: 10px; }
  /* Keep the card clickable without nesting the install button in a link. */
  .repository-link::after { content: ''; position: absolute; inset: 0; z-index: 1; }
  .project-action {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 10px 16px;
    border-radius: 10px;
    background: #14141d;
    color: white;
    box-shadow: inset 0 0 0 1px #ffffff38;
    font-size: 14px;
    font-weight: 620;
    transition: background-color .2s;
  }
  .repository-link:is(:hover, :focus-visible) .project-action { background: #30303d; }

  .team { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 18px; }
  .team-card {
    height: 100%;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: clamp(18px, 1.85vw, 24px) 18px;
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 18px;
  }
  .team :deep(.metal-block .metal-fx-root),
  .services :deep(.metal-block .metal-fx-root) { background: var(--card); }
  .member { flex: 1; min-width: 0; }
  .verified { width: 20px; height: 20px; vertical-align: -4px; fill: #0866ff; stroke: #0866ff; }
  .verified :deep(path:last-child) { fill: none; stroke: white; stroke-width: 2.6; }
  /* Make room for social buttons that open below the text. */
  .team-card:has([data-below='true']) { padding-bottom: 76px; }
  .team-avatar { flex: none; width: 56px; height: 56px; }
  .team-avatar img { display: block; width: 100%; height: 100%; border-radius: 50%; object-fit: cover; }
  .team p { margin-top: 4px; font-size: 14px; line-height: 1.4; text-wrap: pretty; }

  .services { display: grid; gap: 18px; }
  .service-card {
    height: 100%;
    display: grid;
    grid-template-columns: auto 1fr;
    align-content: start;
    align-items: center;
    gap: 14px 13px;
    padding: clamp(18px, 1.85vw, 24px);
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 18px;
  }
  /* Let the metal ring behind the cards show through. */
  .metal-slot > .team-card,
  .metal-slot > .service-card { background: none; border-color: transparent; }
  .service-icon {
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    color: var(--accent);
    background: #1e1938;
    border-radius: 12px;
  }
  .services h3 { font-size: 18px; }
  .services p { grid-column: 1 / -1; text-wrap: pretty; }

  .skills-beam { border-radius: 18px; }
  table { background: var(--card); border: 1px solid var(--line); border-radius: 18px; overflow: hidden; }
  th, td { padding: 13px 26px; vertical-align: middle; }
  th:first-child { width: 32%; padding-right: 12px; }
  thead th { background: #171722; color: #9c9fb3; font-size: 14px; font-weight: 610; }
  tbody :is(th, td) { border-top: 1px solid var(--line); }
  .discipline { display: flex; align-items: center; gap: 14px; font-size: 16px; letter-spacing: -.015em; }
  .skill-avatar { flex: none; width: 38px; height: 38px; cursor: pointer; }
  .technologies { display: flex; gap: 7px; flex-wrap: wrap; }
  .technologies li { padding: 4px 11px; border-radius: 7px; color: #d7d9e4; background: #1c1c2a; font-weight: 530; font-size: 14px; }

  .workflows p { max-width: 86ch; margin-bottom: 28px; line-height: 1.75; text-wrap: pretty; }
  .skills li { display: grid; align-items: baseline; grid-template-columns: 20px calc(32% - 20px) 1fr; gap: 13px; font-size: 15px; }
  .skills li + li { margin-top: 13px; padding-top: 13px; border-top: 1px solid var(--line); }
  .workflow-orb { align-self: start; margin-top: 3px; }
  .skills strong { font-size: 16px; font-weight: 650; letter-spacing: -.01em; }

  footer { background: var(--surface); border-top: 1px solid var(--line); font-size: 14px; }
  .footer-base {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-block: clamp(14px, 2vw, 28px);
  }
  .footer-base small { color: #9c9fb3; font-size: 13px; font-weight: 500; }
  .social-links { display: flex; gap: clamp(8px, 1vw, 14px); }
  .social-links a { border-radius: 50%; color: var(--ink); background: var(--card); }
  .social-links :deep(:is(.metal-surface, .metal-mount, .metal-slot)) { display: inline-flex; }
  .social-links :deep(.metal-fx-root) { background: var(--card); color: inherit; }
  .social-icon { display: grid; place-items: center; width: 44px; height: 44px; --ink-opacity: .55; }
  .social-links a:is(:hover, :focus-visible) { color: var(--accent); }
  .footer-name { display: block; width: 100%; overflow: visible; padding-bottom: 2%; }
}
@media screen and (prefers-reduced-motion: no-preference) {
  .developer { animation: developer-in .35s ease-out; }
}
@keyframes developer-in { from { opacity: 0; transform: translateY(8px); } }
@media (forced-colors: active) { .footer-name text { fill: CanvasText; } }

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
  .particle-stage { width: 52%; left: 76%; mask-image: linear-gradient(90deg, transparent 10%, black 21% 91%, transparent); }
  .team { grid-template-columns: 100%; gap: 14px; }
  .services { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
  .services li:nth-child(odd):last-child { grid-column: 1 / -1; }
  .projects .project { grid-template-columns: 55% 45%; }
  .projects p { font-size: 15px; }
  th, td { padding: 13px 18px; }
  th:first-child { width: 39%; }
  .discipline { gap: 10px; font-size: 15px; }
  .skills li { grid-template-columns: auto 1fr; row-gap: 2px; }
  .workflow-orb { grid-row: span 2; }
}
@media screen and (min-width: 701px) and (max-height: 480px) {
  .intro { padding-block: 24px; }
  .bio { margin-top: 12px; font-size: 16px; line-height: 1.5; }
  nav { margin-top: 18px; }
}
@media screen and (max-width: 700px) {
  .intro { display: block; padding-top: 36px; padding-bottom: 0; }
  .particle-stage {
    position: relative;
    height: clamp(380px, 112vw, 460px);
    width: 100vw;
    left: 50%;
    mask-image: none;
  }
  #creator-role { font-size: clamp(28px, 8.1vw, 46px); }
  .bio { font-size: 16px; margin-top: 15px; }
  .actions { gap: 8px; margin-top: 20px; }
  .actions a { font-size: 13px; padding-inline: 11px; gap: 6px; }
  section > h2 { margin-bottom: 19px; }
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
  .service-icon { grid-row: span 2; height: 36px; width: 36px; border-radius: 10px; }
  .services h3 { font-size: 17px; }
  .services p { grid-column: 2; }
  table, tbody, tr, th, td { display: block; }
  thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  tbody :is(th, td) { padding: 0; border: 0; }
  tbody th:first-child { width: auto; padding: 0; }
  tbody tr { padding: 14px 18px 18px; }
  tbody tr + tr { border-top: 1px solid var(--line); }
  .discipline { font-size: 16px; }
  .skill-avatar { width: 33px; height: 33px; }
  .technologies { margin-top: 10px; gap: 6px; }
  .technologies li { font-size: 13px; padding: 3px 9px; }

  .footer-name { padding-bottom: 5%; }
}
@media screen and (max-width: 355px) {
  .actions a { padding-inline: 8px; }
  section > h2 { font-size: 25px; }
  .team h3 { font-size: 17px; }
  .verified { width: 18px; height: 18px; }
  .project-copy { padding-inline: 17px; }
  .service-card { padding: 16px; column-gap: 10px; }
}
@media screen and (max-width: 389px) {
  .project-actions { gap: 8px; }
  .project-action { min-height: 43px; padding-inline: 8px; gap: 6px; font-size: 13px; }
}
@page { size: A4; margin: 14mm; }
@media print {
  nav, footer, .owners, .developer-info, .projects svg, .project-actions, .agents, .team-avatar, .service-icon, .skill-avatar, .workflow-orb { display: none !important; }
  tbody th, td { vertical-align: top; }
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
  .particle-stage {
    position: relative;
    inset: auto;
    width: 100%;
    aspect-ratio: 1;
    transform: none;
    mask-image: none;
    background: url('/img/orbit-particles.webp') center / cover;
    filter: invert(1) grayscale(1);
  }
  .particle-stage > * { display: none; }
  #creator-role { font-size: 30pt; margin-top: 5px; }
  .location { font-size: 9pt; }
  .bio { font-size: 9pt; max-width: none; margin-top: 8px; }
  section { display: grid; padding-block: 10px; grid-template-columns: 20% minmax(0, 1fr); gap: 3%; break-inside: avoid; border-bottom: 1px solid var(--line); }
  section > h2 { font-size: 13pt; margin-top: 4px; }
  .projects .project { display: block; }
  .project-copy { display: grid; gap: 3px; }
  .projects small { order: 1; }
  .projects .project, .projects small, .team p, .services p, table, thead th { font-size: 9pt; }
  h3 { font-size: 10pt; }
  .team { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
  .services { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 18px; }
  .services p { margin-top: 2px; }
  table { border-collapse: collapse; }
  th, td { padding-block: 3px; }
  th:first-child { width: 35%; padding-right: 10px; }
  tbody tr { border-top: 1px solid var(--line); }
  .technologies li { display: inline; }
  .technologies li + li::before { content: ', '; }
  .skills { margin-top: 8px; padding-left: 15px; list-style: disc; }
  .skills li { margin-top: 4px; }
  .skills li::marker { color: var(--accent); }
  .skills span::before { content: ' — '; }
}
</style>
