<script setup lang="ts">
import { BorderBeam } from 'border-beam'
import { createElement } from 'react'
import { createRoot } from 'react-dom/client'

const props = withDefaults(defineProps<{
  active?: boolean
  inline?: boolean
  theme?: 'light' | 'dark'
}>(), { active: true, theme: 'light' })
const frame = useTemplateRef<HTMLElement>('frame')
const mount = useTemplateRef('mount')
const content = shallowRef<HTMLDivElement | null>(null)

function setContent(element: HTMLDivElement | null) {
  content.value = element
}

onMounted(() => {
  const card = frame.value!
  const root = createRoot(mount.value!)
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const child = createElement('div', {
    ref: setContent,
    style: props.inline ? { display: 'flex' } : { height: '100%' },
  })

  function render() {
    root.render(createElement(BorderBeam, {
      size: 'md',
      colorVariant: 'colorful',
      strength: 0.7,
      theme: props.theme,
      active: props.active && !motion.matches,
      borderRadius: parseFloat(getComputedStyle(card).borderTopLeftRadius),
      style: props.inline ? undefined : { width: '100%', height: '100%' },
      children: child,
    }))
  }

  const observer = new ResizeObserver(render)
  observer.observe(card)
  motion.addEventListener('change', render)
  watch(() => [props.active, props.theme], render, { immediate: true, flush: 'post' })
  onBeforeUnmount(() => {
    observer.disconnect()
    motion.removeEventListener('change', render)
    root.unmount()
  })
})
</script>

<template>
  <component :is="inline ? 'div' : 'section'" ref="frame" :class="{ 'inline-beam': inline }">
    <div ref="mount" class="beam-mount" />
    <!-- Keep the server-rendered controls in place until React supplies the wrapper. -->
    <Teleport :to="content ?? 'body'" :disabled="!content">
      <slot />
    </Teleport>
  </component>
</template>

<style scoped>
.beam-mount {
  position: absolute;
  inset: 0;
  --beam-stroke-opacity: 4;
}
/* Size inline frames from the control and keep the focus outline outside the glow. */
.inline-beam { display: inline-flex; }
.inline-beam .beam-mount { position: static; }
.inline-beam:has(:focus-visible) { outline: 3px solid #8065ee; outline-offset: 3px; }
</style>
