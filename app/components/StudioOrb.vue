<script setup lang="ts">
import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { ThinkingOrb, type OrbState } from 'thinking-orbs'

const props = withDefaults(defineProps<{
  state: OrbState
  size: 20 | 64
  speed?: number
  paused?: boolean
  dark?: boolean
  color?: string
}>(), { speed: 1, paused: false })
const host = useTemplateRef('host')

onMounted(() => {
  const container = host.value
  if (!(container instanceof Element)) return
  const root = createRoot(container)
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const reduced = ref(motion.matches)
  function syncMotion() {
    reduced.value = motion.matches
  }
  motion.addEventListener('change', syncMotion)
  const stop = watchEffect(() => {
    root.render(createElement(ThinkingOrb, {
      state: props.state,
      size: props.size,
      speed: props.speed,
      paused: props.paused || reduced.value,
      theme: props.dark ? 'dark' : 'light',
      color: props.color,
    }))
  })
  onBeforeUnmount(() => {
    stop()
    motion.removeEventListener('change', syncMotion)
    root.unmount()
  })
})
</script>

<template>
  <span
    ref="host" aria-hidden="true"
    :style="{ display: 'inline-flex', flex: 'none', width: size + 'px', height: size + 'px' }"
  />
</template>
