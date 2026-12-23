<script setup lang="ts">
import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { BotAvatar, type BotAvatarProps } from 'bot-avatars'

const props = withDefaults(defineProps<{
  options: BotAvatarProps
  theme?: 'light' | 'dark'
}>(), { theme: 'light' })
const host = useTemplateRef('host')

// Nuxt may mount a placeholder first. Attach React once Vue supplies the
// real container, then keep the same animation rig across option changes.
watch(host, (element, _, onCleanup) => {
  if (!(element instanceof Element)) return
  const root = createRoot(element)
  const size = ref(element.clientWidth)
  const observer = new ResizeObserver(([entry]) => {
    size.value = Math.round(entry!.contentRect.width)
  })
  observer.observe(element)

  const stop = watchEffect(() => {
    if (size.value) {
      root.render(createElement(BotAvatar, { ...props.options, size: size.value, theme: props.theme }))
    }
  })

  onCleanup(() => {
    stop()
    observer.disconnect()
    root.unmount()
  })
}, { flush: 'post' })
</script>

<template>
  <div ref="host" class="bot-canvas" />
</template>

<style scoped>
.bot-canvas {
  display: flex;
  aspect-ratio: 1;
  flex: none;
  align-items: flex-start;
}
</style>
