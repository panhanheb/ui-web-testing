<script setup lang="ts">
import { particleConfig } from '~/config/particle.config'
import type { ParticleProps } from '~/types/particle.types'
import type { useParticleScene } from '~/composables/particles/useParticleScene'

const props = withDefaults(defineProps<ParticleProps>(), particleConfig)
const canvas = useTemplateRef('canvas')
const fallback = ref(false)
let scene: ReturnType<typeof useParticleScene> | undefined

// Nuxt can mount the client placeholder before the real canvas is attached.
watch(canvas, async (element, _, onCleanup) => {
  if (!element) return
  try {
    const context = element.getContext('webgl2', { alpha: false, depth: false, antialias: false })
    if (!context) {
      fallback.value = true
      return
    }
    let cancelled = false
    onCleanup(() => {
      cancelled = true
      if (scene) scene.dispose()
      else context.getExtension('WEBGL_lose_context')?.loseContext()
      scene = undefined
    })
    const { useParticleScene } = await import('~/composables/particles/useParticleScene')
    if (cancelled) return
    scene = useParticleScene(element, context, props, visible => { fallback.value = visible })
  } catch (error) {
    if (import.meta.dev) console.warn('Particle renderer unavailable', error)
    fallback.value = true
  }
}, { flush: 'post' })

watch(props, () => scene?.update())
</script>

<template>
  <div
    aria-hidden="true" class="pointer-events-none absolute inset-0 overflow-hidden"
    :style="{ backgroundColor: background }"
  >
    <canvas ref="canvas" class="block size-full" :class="{ invisible: fallback }" aria-hidden="true" />
    <img
      v-if="fallback" src="/img/organic-particles.webp" alt=""
      class="absolute inset-0 size-full object-contain"
    >
  </div>
</template>
