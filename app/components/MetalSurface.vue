<script setup lang="ts">
import { createElement, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { isMetalFxSupported, MetalBadge, MetalFx, MetalText, useMetalBend } from 'metal-fx'

const props = withDefaults(defineProps<{
  variant?: 'button' | 'circle' | 'text' | 'badge'
  label?: string
  radius?: number
  strength?: number
  theme?: 'light' | 'dark'
  /** Fill the parent instead of shrinking to the content. */
  block?: boolean
}>(), { theme: 'light' })

const mount = useTemplateRef('mount')
const content = shallowRef<HTMLSpanElement | null>(null)
const enabled = ref(false)

function setContent(element: HTMLSpanElement | null) {
  content.value = element
}

// React owns the shader. Vue keeps the original button, its listeners and its
// accessible name, moving it into the measured host when the effect is ready.
function Ring({ circle, radius, strength, theme, block }: {
  circle: boolean
  radius: number
  strength?: number
  theme: 'light' | 'dark'
  block?: boolean
}) {
  const ring = useRef<HTMLDivElement>(null)
  useMetalBend(ring)
  return createElement(MetalFx, {
    ref: ring,
    theme,
    preset: 'chromatic',
    strength,
    variant: circle ? 'circle' : 'button',
    innerShadow: true,
    // The halo is sized for buttons and gets a hard edge on wide cards.
    disableGlow: block,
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
        theme: props.theme,
        font: '810 1em/1.45 "DM Sans Variable", sans-serif',
        color: '#19181f',
        innerShadow: null,
        metalOpacity: 0.38,
      }))
    } else if (props.variant === 'badge') {
      root.render(createElement(MetalBadge, { children: props.label, theme: props.theme, scale: 0.85 }))
    } else {
      root.render(createElement(Ring, {
        circle: props.variant === 'circle', radius: props.radius ?? 100, theme: props.theme,
        block: props.block, strength: props.strength,
      }))
    }
  })
  cleanup(() => {
    stop()
    root.unmount()
  })
}, { flush: 'post' })
</script>

<template>
  <component :is="block ? 'div' : 'span'" class="metal-surface" :class="{ 'metal-block': block }">
    <span ref="mount" class="metal-mount" />
    <template v-if="label">
      <span v-if="!enabled">{{ label }}</span>
    </template>
    <Teleport v-else :to="content ?? 'body'" :disabled="!content">
      <slot />
    </Teleport>
  </component>
</template>

<style scoped>
.metal-block { display: block; height: 100%; }
.metal-block :deep(:is(.metal-mount, .metal-fx-root, .metal-fx-content, .metal-slot)) { display: block; width: 100%; height: 100%; }
.metal-block :deep(.metal-fx-root) { color: inherit; }
.metal-block > .metal-mount:empty { display: none; }
@media print {
  .metal-block :deep(.metal-fx-root) { background: none; }
  .metal-block :deep(.metal-fx-root > :not(.metal-fx-content)) { display: none; }
  .metal-block :deep(.metal-fx-root)::before,
  .metal-block :deep(.metal-fx-root)::after { display: none; }
}
</style>
