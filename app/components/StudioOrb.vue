<script setup lang="ts">
import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { ThinkingOrb, type OrbState } from 'thinking-orbs'

const props = defineProps<{
  state: OrbState
  size: 20 | 64
  speed: number
  paused: boolean
  dark?: boolean
}>()
const host = useTemplateRef('host')

onMounted(() => {
  const root = createRoot(host.value!)
  watchEffect(() => {
    root.render(createElement(ThinkingOrb, {
      state: props.state,
      size: props.size,
      speed: props.speed,
      paused: props.paused,
      theme: props.dark ? 'dark' : 'light',
    }))
  })
  onBeforeUnmount(() => root.unmount())
})
</script>

<template>
  <span ref="host" aria-hidden="true" :style="{ width: size + 'px', height: size + 'px' }" />
</template>
