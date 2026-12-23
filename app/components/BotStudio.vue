<script setup lang="ts">
import '~/assets/css/studio.css'
import {
  ArrowUpRight, Check, ChevronDown, CodeXml, Download, Maximize, Minimize, Moon,
  Pause, Play, Shuffle, Smile, Sparkles, X,
} from '@lucide/vue'
import { STATE_TO_MODE, type OrbState } from 'thinking-orbs'

const states = [
  { value: 'default', label: 'Idle', icon: Smile },
  { value: 'working', label: 'Working' },
  { value: 'sleeping', label: 'Sleeping', icon: Moon },
] as const
const bot = ref(newBot())
const orbState = ref<OrbState>('searching')
const expanded = ref(false)
const revealImages = shallowRef<string[] | null>(null)
const previewPaused = computed(() => bot.value.paused || !!revealImages.value)
const preview = useTemplateRef('preview')
const codeDialog = useTemplateRef('codeDialog')
const notice = ref('')
let noticeTimer: ReturnType<typeof setTimeout>

function notify(text: string) {
  clearTimeout(noticeTimer)
  notice.value = text
  noticeTimer = setTimeout(() => { notice.value = '' }, 2300)
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && !revealImages.value) expanded.value = false
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  clearTimeout(noticeTimer)
  window.removeEventListener('keydown', onKeydown)
})

async function copyCode() {
  try {
    await navigator.clipboard.writeText(avatarCode(bot.value))
    notify('React code copied')
  } catch {
    codeDialog.value?.showModal()
  }
}

function snapshot() {
  const canvas = preview.value?.querySelector('canvas')
  if (canvas && Number(getComputedStyle(canvas).opacity)) return avatarPng(canvas)
}

function openImageFx() {
  const avatar = snapshot()
  const sample = '/img/cat-bot.png'
  revealImages.value = avatar ? [avatar, sample] : [sample]
}

function download() {
  const png = snapshot()
  if (!png) return notify('Your bot is still loading. Try again in a moment.')
  const link = document.createElement('a')
  link.download = `${bot.value.type}-bot.png`
  link.href = png
  link.click()
}
</script>

<template>
  <header id="studio" class="topbar" :inert="expanded">
    <div class="frame toolbar">
      <div class="brand">
        <MetalSurface variant="text" label="Bot Studio" />
      </div>
      <a class="docs" href="https://libraries.dev/bots.html" target="_blank" rel="noopener">
        Docs <ArrowUpRight :size="16" />
      </a>
      <button class="action copy" aria-label="Copy React code" title="Copy React code" @click="copyCode">
        <CodeXml :size="18" /> <span>Copy code</span>
      </button>
      <MetalSurface class="download-frame" :radius="12">
        <button class="action download" title="Download transparent PNG" @click="download">
          <Download :size="17" /> Download
          <MetalSurface class="format-badge" variant="badge" label="PNG" />
        </button>
      </MetalSurface>
    </div>
  </header>

  <main class="frame studio">
    <BeamFrame
      :active="!previewPaused"
      class="stage" :class="{ expanded }" aria-label="Avatar preview"
      :role="expanded ? 'dialog' : undefined" :aria-modal="expanded || undefined"
    >
      <div class="stage-tools">
        <MetalSurface class="shuffle-frame">
          <button class="float shuffle" @click="Object.assign(bot, randomLook(bot.type))">
            <Shuffle :size="17" /> Randomize
          </button>
        </MetalSurface>
        <button class="float image-fx" aria-label="Image FX" title="Image FX" aria-haspopup="dialog" @click="openImageFx">
          <Sparkles :size="16" /> <span>Image FX</span>
        </button>
        <MetalSurface variant="circle">
          <button
            class="float circle" :aria-label="bot.paused ? 'Play animation' : 'Pause animation'"
            :title="bot.paused ? 'Play' : 'Pause'" @click="bot.paused = !bot.paused"
          >
            <component :is="bot.paused ? Play : Pause" :size="16" fill="currentColor" />
          </button>
        </MetalSurface>
        <MetalSurface variant="circle">
          <button
            class="float circle" :aria-label="expanded ? 'Close expanded preview' : 'Expand preview'"
            :title="expanded ? 'Close (Esc)' : 'Expand'" @click="expanded = !expanded"
          >
            <component :is="expanded ? Minimize : Maximize" :size="17" />
          </button>
        </MetalSurface>
      </div>

      <div
        ref="preview" class="hero"
        :class="{ wearing: bot.hat !== 'none' || bot.headphones, interactive: bot.interactive && !bot.paused }"
      >
        <svg class="glints" viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <path id="spark" d="M0-10C1.5-2 2-1.5 9 0 2 1.5 1.5 2 0 10-1.5 2-2 1.5-9 0-2-1.5-1.5-2 0-10Z" />
          </defs>
          <use href="#spark" transform="translate(-5 25) scale(.58)" />
          <use href="#spark" transform="translate(3 16) scale(.26)" />
          <use href="#spark" transform="translate(104 66) scale(.48)" />
          <use href="#spark" transform="translate(98 74) scale(.21)" />
        </svg>
        <BotCanvas :options="revealImages ? { ...bot, paused: true } : bot" />
      </div>

      <div v-if="bot.state === 'working'" class="thought" :title="'Change thinking orb (' + orbState + ')'">
        <StudioOrb :state="orbState" :size="64" :speed="bot.speed" :paused="previewPaused" />
        <ChevronDown :size="22" aria-hidden="true" />
        <select v-model="orbState" aria-label="Thinking orb">
          <option v-for="(_, name) in STATE_TO_MODE" :key="name" :value="name">
            {{ name.charAt(0).toUpperCase() + name.slice(1) }}
          </option>
        </select>
      </div>

      <div class="moods float" role="group" aria-label="Bot state">
        <button
          v-for="state in states" :key="state.value" :aria-pressed="bot.state === state.value"
          @click="bot.state = state.value; bot.paused = false"
        >
          <StudioOrb
            v-if="state.value === 'working'" :state="orbState" :size="20" :speed="bot.speed"
            :dark="bot.state === 'working'" :paused="previewPaused || bot.state !== 'working'"
          />
          <component v-else :is="state.icon" :size="17" />
          {{ state.label }}
        </button>
      </div>
    </BeamFrame>

    <BotEditor v-model="bot" :inert="expanded" @reset="bot = newBot(); orbState = 'searching'" />
  </main>

  <ImageFxDialog v-if="revealImages" :images="revealImages" @close="revealImages = null" />

  <div class="notice" role="status">
    <span v-if="notice"><Check v-if="notice === 'React code copied'" :size="16" /> {{ notice }}</span>
  </div>
  <dialog ref="codeDialog" aria-labelledby="code-label">
    <form method="dialog">
      <h2 id="code-label">React code</h2>
      <button aria-label="Close"><X /></button>
    </form>
    <textarea readonly aria-label="React snippet" :value="avatarCode(bot)" @focus="($event.target as HTMLTextAreaElement).select()" />
  </dialog>
</template>
