<script setup lang="ts">
import { createInstance, destroyInstance, isMetalFxSupported } from 'metal-fx'

defineProps<{ target: string }>()
const canvas = useTemplateRef('canvas')
const clipId = useId()

onMounted(() => {
  const element = canvas.value
  if (!element) return
  const motion = window.matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)')
  let visible = false
  let ink: ReturnType<typeof createInstance> | undefined

  const sync = () => {
    if (!visible || motion.matches) {
      if (ink) destroyInstance(ink)
      ink = undefined
      return
    }
    if (ink || !isMetalFxSupported()) return
    // SVG supplies the sharp outline at any size. Only the moving texture needs pixels.
    const bounds = element.getBoundingClientRect()
    ink = createInstance({
      hostCanvas: element,
      cssWidth: Math.min(192, Math.ceil(bounds.width)),
      cssHeight: Math.min(96, Math.ceil(bounds.height)),
      cornerRadius: 0,
      kind: 'pill',
      shaderScale: 1,
      mask: (ctx, width, height) => ctx.fillRect(0, 0, width, height),
    })
  }

  const observer = new IntersectionObserver((entries) => {
    visible = !!entries.at(-1)?.isIntersecting
    sync()
  }, { rootMargin: '100px 0px' })
  observer.observe(element.closest('svg') ?? element)
  motion.addEventListener('change', sync)
  onBeforeUnmount(() => {
    observer.disconnect()
    motion.removeEventListener('change', sync)
    if (ink) destroyInstance(ink)
  })
})
</script>

<template>
  <clipPath :id="clipId"><use :href="`#${target}`" /></clipPath>
  <foreignObject width="100%" height="100%" :clip-path="`url(#${clipId})`" aria-hidden="true" pointer-events="none">
    <canvas ref="canvas" />
  </foreignObject>
</template>

<style scoped>
canvas { display: block; width: 100%; height: 100%; opacity: var(--ink-opacity, .76); }
@media (prefers-reduced-motion: reduce), (forced-colors: active), print {
  canvas { display: none; }
}
</style>
