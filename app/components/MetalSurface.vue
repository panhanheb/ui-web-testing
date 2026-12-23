<script setup lang="ts">
import { createElement, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { isMetalFxSupported, MetalBadge, MetalFx, MetalText, useMetalBend } from 'metal-fx'

const props = defineProps<{
  variant?: 'button' | 'circle' | 'text' | 'badge'
  label?: string
  radius?: number
}>()

const mount = useTemplateRef('mount')
const content = shallowRef<HTMLSpanElement | null>(null)
const enabled = ref(false)

function setContent(element: HTMLSpanElement | null) {
  content.value = element
}

// React owns the shader. Vue keeps the original button, its listeners and its
// accessible name, moving it into the measured host when the effect is ready.
function Ring({ circle, radius }: { circle: boolean, radius: number }) {
  const ring = useRef<HTMLDivElement>(null)
  useMetalBend(ring)
  return createElement(MetalFx, {
    ref: ring,
    theme: 'light',
    preset: 'chromatic',
    strength: 1,
    variant: circle ? 'circle' : 'button',
    innerShadow: true,
    borderRadius: radius,
    ringCssPx: circle ? 2 : 1.8,
    normalizeHostStyles: false,
    children: createElement('span', { ref: setContent, className: 'metal-slot' }),
  })
}

onMounted(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let mounted = true
  function sync() {
    if (mounted) enabled.value = !motion.matches && isMetalFxSupported()
  }
  // Let the browser finish measuring the local font before baking the text mask.
  if (props.variant === 'text') document.fonts.ready.then(sync)
  else sync()
  motion.addEventListener('change', sync)
  onBeforeUnmount(() => {
    mounted = false
    motion.removeEventListener('change', sync)
  })
})

watch(enabled, (active, _, cleanup) => {
  if (!active || !mount.value) return
  const root = createRoot(mount.value)
  const stop = watchEffect(() => {
    if (props.variant === 'text') {
      root.render(createElement(MetalText, {
        children: props.label ?? '',
        theme: 'light',
        font: '810 1em/1.45 "DM Sans Variable", sans-serif',
        color: '#19181f',
        innerShadow: null,
        metalOpacity: 0.38,
      }))
    } else if (props.variant === 'badge') {
      root.render(createElement(MetalBadge, { children: props.label, theme: 'light', scale: 0.85 }))
    } else {
      root.render(createElement(Ring, { circle: props.variant === 'circle', radius: props.radius ?? 100 }))
    }
  })
  cleanup(() => {
    stop()
    root.unmount()
  })
}, { flush: 'post' })
</script>

<template>
  <span class="metal-surface">
    <span ref="mount" class="metal-mount" />
    <template v-if="label">
      <span v-if="!enabled">{{ label }}</span>
    </template>
    <Teleport v-else :to="content ?? 'body'" :disabled="!content">
      <slot />
    </Teleport>
  </span>
</template>
