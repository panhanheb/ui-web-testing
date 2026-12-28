<script setup lang="ts">
import { createElement, Fragment } from 'react'
import { createRoot } from 'react-dom/client'
import { createPortal } from 'react-dom'
import { isMetalFxSupported, MetalText } from 'metal-fx'

const props = defineProps<{ text: string }>()
const words = computed(() => props.text.split(' '))
const overlays = useTemplateRef<HTMLElement[]>('overlays')
const enabled = ref(false)

onMounted(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let mounted = true
  function sync() {
    if (mounted) enabled.value = !motion.matches && isMetalFxSupported()
  }
  // The metal is masked with the letter shapes, so wait for the real font.
  document.fonts.ready.then(sync)
  motion.addEventListener('change', sync)
  onBeforeUnmount(() => {
    mounted = false
    motion.removeEventListener('change', sync)
  })
})

watch([enabled, words], ([active], _, cleanup) => {
  if (!active || !overlays.value) return
  const root = createRoot(document.createElement('div'))
  root.render(createElement(Fragment, null, ...overlays.value.map((target, i) => createPortal(
    createElement(MetalText, {
      children: words.value[i] ?? '',
      theme: 'dark',
      font: '720 1em/1.4 "DM Sans Variable", sans-serif',
      // The real heading shows through; this copy only shapes the metal.
      color: 'transparent',
      metalOpacity: 0.25,
    }), target,
  ))))
  cleanup(() => root.unmount())
}, { flush: 'post' })
</script>

<template>
  <h1>
    <template v-for="(word, i) in words" :key="i">
      <span class="word" :style="{ '--i': i }">{{ word }}<span ref="overlays" class="metal" aria-hidden="true" /></span>{{ ' ' }}
    </template>
  </h1>
</template>

<style scoped>
.word { position: relative; display: inline-block; }
.metal { position: absolute; left: 0; top: 50%; translate: 0 -50%; pointer-events: none; }
.metal :deep(.metal-fx-root) { display: block; }
.metal :deep(.metal-fx-content) { display: block; }
.metal :deep(.metal-fx-content > span) { display: block; }
@media screen {
  /* metal-fx draws letters without tracking. Match it so both copies line up. */
  h1 { letter-spacing: 0 !important; }
}
@media screen and (prefers-reduced-motion: no-preference) {
  .word { animation: rise .8s cubic-bezier(.2, .8, .2, 1) calc(var(--i) * .12s) backwards; }
}
@keyframes rise { from { opacity: 0; transform: translateY(.45em); filter: blur(8px); } }
@media print { .metal { display: none; } }
</style>
