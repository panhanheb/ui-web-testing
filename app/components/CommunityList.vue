<script setup lang="ts">
import { ArrowUpRight, BadgeCheck, Check, Copy, Package, ShieldCheck } from '@lucide/vue'

/** `verified` has the names of packages with a blue tick. Every profile here has one. */
const props = defineProps<{ items: SharedItem[], verified: string[] }>()
const isPackage = (item: SharedItem) => item.kind === 'package' || item.kind === 'verify-package'
const ticked = (item: SharedItem) => item.kind === 'profile' || (isPackage(item) && props.verified.includes(item.name))
const siteOf = (item: SharedItem) => isPackage(item) ? 'pub.dev' : 'GitHub'
const shown = ref(6)
const libraryOf = ({ name, summary, repository, source, folder }: SharedItem): SkillLibrary => ({
  repository, folder: '',
  skills: [{ id: name, title: name, summary, url: skillFileUrl({ repository, folder }), source: source || undefined }],
})
const command = (name: string) => `flutter pub add ${name}`
const copied = ref(0)
async function copy({ id, name }: SharedItem) {
  try {
    await navigator.clipboard.writeText(command(name))
    copied.value = id
  } catch {
    // Without clipboard access the command is selected, ready to copy by hand.
    const text = document.getElementById(`community-${id}`)
    if (text) window.getSelection()?.selectAllChildren(text)
  }
}
</script>

<template>
  <div class="shared">
    <ul>
      <li v-for="item in items.slice(0, shown)" :key="item.id">
        <div class="who">
          <span v-if="isPackage(item)" class="tile" aria-hidden="true"><Package :size="19" /></span>
          <img v-else :class="{ round: item.kind === 'profile' }" :src="githubPhoto(`https://github.com/${item.kind === 'profile' ? item.folder : item.repository.split('/')[0]}`, 96)" alt="" width="36" height="36" loading="lazy">
          <div><h3>{{ item.name }} <BadgeCheck v-if="ticked(item)" class="verified" role="img" aria-label="Verified" :aria-hidden="false" /></h3><small>{{ item.kind === 'profile' ? `@${item.folder}` : item.repository || 'pub.dev' }}</small></div>
        </div>
        <p v-if="item.summary">{{ item.summary }}</p>
        <code v-if="isPackage(item)" :id="`community-${item.id}`">{{ command(item.name) }}</code>
        <div class="actions">
          <button v-if="isPackage(item)" class="copy" type="button" :aria-label="`Copy the install command of ${item.name}`" @click="copy(item)">
            <component :is="copied === item.id ? Check : Copy" :size="16" aria-hidden="true" /> {{ copied === item.id ? 'Copied' : 'Copy command' }}
          </button>
          <SkillInstaller v-else-if="item.kind === 'skill'" :library="libraryOf(item)" :selected="item.name" />
          <a :href="requestUrl(item)" target="_blank" rel="noopener" :aria-label="`${item.kind === 'profile' ? 'View' : 'Read'} ${item.name} on ${siteOf(item)}`">{{ item.kind === 'profile' ? 'View on GitHub' : 'Read' }} <ArrowUpRight :size="15" aria-hidden="true" /></a>
        </div>
      </li>
    </ul>
    <button v-if="items.length > shown" class="more" type="button" @click="shown = items.length">Show all {{ items.length }}</button>
    <p class="sr-only" role="status">{{ copied ? 'Command copied.' : '' }}</p>
    <p class="note"><ShieldCheck :size="16" aria-hidden="true" /> <span>Checked when approved. Authors can change their work later, so read it before you install it.<template v-if="items.some(ticked)"> A blue tick means an admin verified the owner.</template></span></p>
  </div>
</template>

<style scoped>
.shared { display: grid; gap: 18px; }
h3, p, ul { margin: 0; }
h3 { color: var(--ink); font-size: 17px; font-weight: 650; line-height: 1.3; letter-spacing: -.015em; overflow-wrap: anywhere; }
li { border: 1px solid var(--line); border-radius: var(--radius); background: var(--card); }
ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 310px), 1fr)); gap: 18px; padding: 0; list-style: none; }
li { display: flex; flex-direction: column; gap: 14px; padding: 20px; transition: border-color .2s; }
li:hover { border-color: #5d4a38; }
li > p { display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 4; font-size: 15px; line-height: 1.5; overflow-wrap: anywhere; }
.who { display: flex; align-items: center; gap: 12px; }
.tile { flex: none; display: grid; place-items: center; width: 36px; height: 36px; border: 1px solid #4d3a29; border-radius: 10px; color: var(--accent); background: var(--tile); }
code { padding: 9px 12px; border: 1px solid var(--line); border-radius: 9px; color: var(--code); background: var(--surface); font: 13px/1.5 ui-monospace, 'Cascadia Code', Consolas, monospace; overflow-wrap: anywhere; }
.copy { min-height: 43px; padding-inline: 16px; border-radius: 10px; color: #14141d; background: var(--ink); }
.copy:hover { background: #dedfe5; }
.who div { min-width: 0; }
.who img { flex: none; border-radius: 10px; }
.who img.round { border-radius: 50%; }
small { display: block; color: var(--accent); font-size: 13px; overflow-wrap: anywhere; }
.actions { display: flex; align-items: center; gap: 18px; margin-top: auto; }
.actions a { min-height: 43px; gap: 5px; color: var(--accent); }
.actions a:hover { color: white; }
.more { justify-self: center; min-height: 44px; padding-inline: 18px; border: 1px solid var(--edge); border-radius: 10px; }
.more:hover { background: #1f1a15; }
.verified { display: inline-block; width: 1em; height: 1em; vertical-align: -.14em; fill: #0866ff; stroke: #0866ff; }
.verified :deep(path:last-child) { fill: none; stroke: white; stroke-width: 2.6; }
.note { display: flex; gap: 8px; font-size: 14px; }
.note svg { flex: none; margin-top: 3px; color: var(--accent); }
</style>
