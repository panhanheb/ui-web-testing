<script setup lang="ts">
import { BorderBeam } from 'border-beam'
import { createElement } from 'react'
import { createRoot } from 'react-dom/client'

const props = withDefaults(defineProps<{
  active?: boolean
  as?: 'div' | 'section'
  flow?: boolean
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
  const card = frame.value
  const container = mount.value
  if (!card || !(container instanceof Element)) return
  const target: HTMLElement = card
  const root = createRoot(container)
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const child = createElement('div', {
    ref: setContent,
    style: props.inline ? { display: 'flex' } : props.flow ? undefined : { height: '100%' },
  })

  function render() {
    root.render(createElement(BorderBeam, {
      size: 'md',
      colorVariant: 'colorful',
      strength: 0.7,
      theme: props.theme,
      active: props.active && !motion.matches,
      borderRadius: parseFloat(getComputedStyle(target).borderTopLeftRadius),
      style: props.inline ? undefined : props.flow ? { width: '100%' } : { width: '100%', height: '100%' },
      children: child,
    }))
  }

  const observer = new ResizeObserver(render)
  observer.observe(target)
  motion.addEventListener('change', render)
  const stop = watch(() => [props.active, props.theme], render, { immediate: true, flush: 'post' })
  onBeforeUnmount(() => {
    stop()
    observer.disconnect()
    motion.removeEventListener('change', render)
    root.unmount()
  })
})
</script>

<template>
  <component :is="as ?? (inline ? 'div' : 'section')" ref="frame" :class="{ 'inline-beam': inline, 'flow-beam': flow }">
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
/* Size inline and flow frames from their content and keep the focus outline outside the glow. */
.inline-beam { display: inline-flex; }
:is(.inline-beam, .flow-beam) .beam-mount { position: static; }
.inline-beam:has(:focus-visible) { outline: 3px solid #8065ee; outline-offset: 3px; }
@media print {
  .beam-mount :deep([data-beam]) {
    border-radius: 0;
    overflow: visible;
  }
  .beam-mount :deep([data-beam]::before),
  .beam-mount :deep([data-beam]::after),
  .beam-mount :deep([data-beam-bloom]) {
    display: none;
  }
}
</style>
