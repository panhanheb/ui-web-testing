<script setup lang="ts">
import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { BotAvatar, type BotAvatarProps } from 'bot-avatars'

const props = defineProps<{ options: BotAvatarProps }>()
const host = useTemplateRef('host')
const size = ref(0)

// One React root per mounted avatar keeps the library's animation rig alive
// between Vue updates. The measured size also works for a paused canvas.
onMounted(() => {
  const element = host.value!
  const root = createRoot(element)
  const observer = new ResizeObserver(([entry]) => {
    size.value = Math.round(entry!.contentRect.width)
  })
  observer.observe(element)

  watchEffect(() => {
    if (size.value) {
      root.render(createElement(BotAvatar, { ...props.options, size: size.value, theme: 'light' }))
    }
  })

  onBeforeUnmount(() => {
    observer.disconnect()
    root.unmount()
  })
})
</script>

<template>
  <div ref="host" class="bot-canvas" />
</template>

<style scoped>
.bot-canvas {
  display: flex;
  width: 100%;
  aspect-ratio: 1;
  flex: none;
  align-items: flex-start;
}
</style>
