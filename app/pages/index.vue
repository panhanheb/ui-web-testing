<script setup lang="ts">
import {
  ArrowUpRight, Check, CodeXml, Download, Maximize, Minimize, Moon,
  Pause, Play, Shuffle, Smile, X, Zap,
} from '@lucide/vue'

const states = [
  { value: 'default', label: 'Idle', icon: Smile },
  { value: 'working', label: 'Working', icon: Zap },
  { value: 'sleeping', label: 'Sleeping', icon: Moon },
] as const
const bot = ref(newBot())
const expanded = ref(false)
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
  if (event.key === 'Escape') expanded.value = false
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

function download() {
  const canvas = preview.value?.querySelector('canvas')
  if (!canvas || !Number(getComputedStyle(canvas).opacity)) {
    notify('Your bot is still loading. Try again in a moment.')
    return
  }
  // Export the transparent animation frame, without the studio background.
  const link = document.createElement('a')
  link.download = `${bot.value.type}-bot.png`
  link.href = canvas.toDataURL('image/png')
  link.click()
}
</script>

<template>
  <header class="topbar" :inert="expanded">
    <div class="frame toolbar">
      <div class="brand">
        <img width="38" height="38" src="/favicon.svg" alt="">
        Bot Studio
      </div>
      <a class="docs" href="https://libraries.dev/bots.html" target="_blank" rel="noopener">
        Docs <ArrowUpRight :size="16" />
      </a>
      <button class="action copy" aria-label="Copy React code" title="Copy React code" @click="copyCode">
        <CodeXml :size="18" /> <span>Copy code</span>
      </button>
      <button class="action download" title="Download transparent PNG" @click="download">
        <Download :size="17" /> Download
      </button>
    </div>
  </header>

  <main class="frame studio">
    <section
      class="stage" :class="{ expanded }" aria-label="Avatar preview"
      :role="expanded ? 'dialog' : undefined" :aria-modal="expanded || undefined"
    >
      <div class="stage-tools">
        <button class="float shuffle" @click="Object.assign(bot, randomLook(bot.type))">
          <Shuffle :size="17" /> Randomize
        </button>
        <button
          class="float circle" :aria-label="bot.paused ? 'Play animation' : 'Pause animation'"
          :title="bot.paused ? 'Play' : 'Pause'" @click="bot.paused = !bot.paused"
        >
          <component :is="bot.paused ? Play : Pause" :size="16" fill="currentColor" />
        </button>
        <button
          class="float circle" :aria-label="expanded ? 'Close expanded preview' : 'Expand preview'"
          :title="expanded ? 'Close (Esc)' : 'Expand'" @click="expanded = !expanded"
        >
          <component :is="expanded ? Minimize : Maximize" :size="17" />
        </button>
      </div>

      <div ref="preview" class="hero" :class="{ wearing: bot.hat !== 'none' || bot.headphones }">
        <svg class="glints" viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <path id="spark" d="M0-10C1.5-2 2-1.5 9 0 2 1.5 1.5 2 0 10-1.5 2-2 1.5-9 0-2-1.5-1.5-2 0-10Z" />
          </defs>
          <use href="#spark" transform="translate(-5 25) scale(.58)" />
          <use href="#spark" transform="translate(3 16) scale(.26)" />
          <use href="#spark" transform="translate(104 66) scale(.48)" />
          <use href="#spark" transform="translate(98 74) scale(.21)" />
        </svg>
        <BotCanvas :options="bot" />
      </div>

      <div class="moods float" role="group" aria-label="Bot state">
        <button
          v-for="state in states" :key="state.value" :aria-pressed="bot.state === state.value"
          @click="bot.state = state.value; bot.paused = false"
        >
          <component :is="state.icon" :size="17" />
          {{ state.label }}
        </button>
      </div>
    </section>

    <BotEditor v-model="bot" :inert="expanded" />
  </main>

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
