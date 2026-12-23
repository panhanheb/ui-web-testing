<script setup lang="ts">
import { ChevronRight, ImagePlus, Pause, Play, Sparkles, X } from '@lucide/vue'
import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { isMetalFxSupported, pauseShared, resumeShared } from 'metal-fx'
import type { ImageGenerationCycleEvent, ImageGenerationPreset } from 'img-fx'

const props = defineProps<{ images: string[] }>()
const emit = defineEmits<{ close: [] }>()
const dialog = useTemplateRef('dialog')
const mount = useTemplateRef('mount')
const picker = useTemplateRef('picker')
const presets = {
  'pixels-organic': 'Organic',
  'pixels-mechanic': 'Mechanic',
  'sweep-gradient': 'Sweep',
} satisfies Record<ImageGenerationPreset, string>

const preset = ref<ImageGenerationPreset>('pixels-organic')
const localImages = shallowRef<string[]>([])
const images = computed(() => localImages.value.length ? localImages.value : props.images)
const paused = ref(false)
const animated = ref(false)
const loaded = ref(false)
const index = ref(0)
const error = ref('')
const selecting = ref(false)

onMounted(() => {
  dialog.value!.showModal()
  pauseShared()
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  function syncMotion() {
    animated.value = !motion.matches && isMetalFxSupported()
  }
  syncMotion()
  motion.addEventListener('change', syncMotion)
  onBeforeUnmount(() => {
    motion.removeEventListener('change', syncMotion)
    localImages.value.forEach(url => URL.revokeObjectURL(url))
    resumeShared()
  })
})

// Load Three.js only when the preview can actually use it.
watch(animated, async (active, _, cleanup) => {
  if (!active) return
  let disposed = false
  cleanup(() => { disposed = true })
  try {
    const { ImageGeneration } = await import('img-fx')
    if (disposed || !mount.value) return
    const root = createRoot(mount.value, { onUncaughtError: () => { animated.value = false } })
    let revision = 0
    const stop = watch([images, preset], ([pool, style], _, onChange) => {
      const key = ++revision
      let first = true
      index.value = 0
      paused.value = false
      const stopRender = watchEffect(() => {
        root.render(createElement(ImageGeneration, {
          key,
          preset: style,
          images: pool,
          autoReveal: true,
          theme: 'light',
          paused: paused.value,
          cardBg: '#efecff',
          borderRadius: 20,
          revealInitialDelay: 0.8,
          revealDelayRange: [1, 1.5],
          revealHoldMs: 2400,
          style: { width: '100%' },
          children: createElement('div', { style: { aspectRatio: '1', borderRadius: 20 } }),
          // Start with the user's image before letting the scheduler shuffle.
          excludeSrcs: () => first ? pool.slice(1) : [],
          onCycle: ({ phase, src }: ImageGenerationCycleEvent) => {
            if (phase === 'reveal' && src) {
              first = false
              index.value = pool.indexOf(src)
            }
          },
        }))
      })
      onChange(stopRender)
    }, { immediate: true })
    cleanup(() => {
      stop()
      root.unmount()
    })
    loaded.value = true
  } catch {
    animated.value = false
  }
}, { flush: 'post' })

function setImages(urls: string[]) {
  localImages.value.forEach(url => URL.revokeObjectURL(url))
  localImages.value = urls
  index.value = 0
  error.value = ''
}

async function chooseImages() {
  const input = picker.value!
  const files = Array.from(input.files ?? [])
  if (!files.length) return
  input.value = ''
  selecting.value = true
  const urls = files.map(file => URL.createObjectURL(file))
  try {
    await Promise.all(urls.map(url => {
      const image = new Image()
      image.src = url
      return image.decode()
    }))
    if (dialog.value?.open) setImages(urls)
    else urls.forEach(url => URL.revokeObjectURL(url))
  } catch {
    urls.forEach(url => URL.revokeObjectURL(url))
    error.value = 'Choose valid PNG, JPEG, WebP or AVIF images.'
  } finally {
    selecting.value = false
  }
}
</script>

<template>
  <dialog ref="dialog" class="fx-dialog" aria-labelledby="fx-title" @close="emit('close')">
    <header>
      <h2 id="fx-title"><Sparkles :size="20" /> Image FX</h2>
      <button class="close" aria-label="Close image preview" @click="dialog?.close()"><X :size="20" /></button>
    </header>
    <div class="card">
      <div ref="mount" role="img" :aria-label="'Image reveal ' + (index + 1) + ' of ' + images.length" />
      <img v-if="!animated" :src="images[index]" alt="Image preview">
      <span v-else-if="!loaded" class="loading" role="status">Loading preview…</span>
      <div v-if="images.length > 1" class="counter">{{ index + 1 }} / {{ images.length }}</div>
      <button
        v-if="animated" class="float circle" :aria-label="paused ? 'Resume reveal' : 'Pause reveal'"
        @click="paused = !paused"
      >
        <component :is="paused ? Play : Pause" fill="currentColor" :size="15" />
      </button>
      <button
        v-else-if="images.length > 1" class="float circle" aria-label="Next image"
        @click="index = (index + 1) % images.length"
      >
        <ChevronRight :size="20" />
      </button>
    </div>
    <div v-if="animated" class="row" role="group" aria-label="Reveal style">
      <button
        v-for="(label, value) in presets" :key="value" class="choice"
        :aria-pressed="preset === value" @click="preset = value"
      >{{ label }}</button>
    </div>
    <p v-else>Static preview with reduced motion or without WebGL2.</p>
    <footer>
      <input ref="picker" hidden multiple type="file" accept="image/png,image/jpeg,image/webp,image/avif" @change="chooseImages">
      <button class="action" :disabled="selecting" @click="picker?.click()">
        <ImagePlus :size="17" /> {{ selecting ? 'Loading…' : 'Choose images' }}
      </button>
      <button v-if="localImages.length" class="reset" @click="setImages([])">Use bots</button>
    </footer>
    <p v-if="error" role="alert">{{ error }}</p>
  </dialog>
</template>

<style scoped>
.fx-dialog {
  width: min(92%, 368px);
  padding: clamp(16px, 5vw, 24px);
  border-radius: 26px;
  color: var(--ink);
  box-shadow: 0 22px 90px #1f124630;
}
.fx-dialog::backdrop { background: #18122c6b; backdrop-filter: blur(6px); }
header, h2, footer { display: flex; align-items: center; gap: 10px; }
header { justify-content: space-between; }
h2 { font-size: 21px; letter-spacing: -.04em; }
h2 svg { color: var(--accent); }
.close { color: var(--muted); width: 32px; height: 32px; border-radius: 50%; }
.close:hover { background: var(--tint); color: var(--ink); }
.card {
  margin: 18px auto;
  position: relative;
  border-radius: 20px;
  overflow: hidden;
  background: #efecff;
  aspect-ratio: 1;
  max-width: max(185px, 100svh - 260px);
}
.card img { width: 100%; height: 100%; object-fit: cover; display: block; }
.loading { position: absolute; inset: 0; display: grid; place-items: center; color: var(--muted); font-size: 14px; }
.card button { position: absolute; bottom: 12px; right: 12px; width: 36px; height: 36px; }
.counter {
  position: absolute;
  bottom: 14px;
  left: 14px;
  background: #19181fcc;
  color: white;
  border-radius: 50px;
  padding: 5px 10px;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
.choice { font-size: 13px; height: 38px; }
footer { margin-top: 20px; }
.action { flex: 1; color: white; background: var(--ink); }
.action:hover { background: #37353f; }
.action:disabled { opacity: .55; }
p { color: var(--muted); font-size: 14px; margin: 12px 0 0; text-align: center; }
</style>
