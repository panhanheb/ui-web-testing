<script setup lang="ts">
import { Liquid } from 'liquid-gooey'
import { createElement as h, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'

const props = defineProps<{ name: string, links: { label: string, url: string }[] }>()
const mount = useTemplateRef('mount')

const icons: Record<string, string> = {
  Facebook: 'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z',
  X: 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z',
  Telegram: 'M22.5 3.2 1.9 11.1c-1.1.4-1 1.7.1 2l5.1 1.6 2 6.1c.3.9 1.4 1 2 .3l2.7-2.7 5.2 3.8c.7.5 1.6.1 1.8-.7L24 4.5c.2-1-.6-1.7-1.5-1.3ZM9 14.2l9.6-7.4-7.7 8.6-.4 3.3Z',
  GitHub: 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
}
// While developing, also show accounts that still need a link. Never publish them.
const items = computed(() => Object.keys(icons)
  .map(label => ({ label, url: props.links.find(link => link.label === label)?.url }))
  .filter(item => item.url || import.meta.dev))

function icon(path: string, size: number) {
  return h('svg', { viewBox: '0 0 24 24', width: size, height: size, fill: 'currentColor', fillRule: 'evenodd', 'aria-hidden': true }, h('path', { d: path }))
}

function Menu({ name, items }: { name: string, items: { label: string, url?: string }[] }) {
  const [open, setOpen] = useState(false)
  // A narrow card has no room beside the text, so its buttons open in a row below.
  const [below, setBelow] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const transition = still ? { duration: 1 } : 'bouncy' as const

  useLayoutEffect(() => {
    if (!open) return
    function measure() {
      // Each button needs 54px beside the text.
      const needed = 380 + 54 * items.length
      setBelow((root.current?.closest('.team-card')?.clientWidth ?? needed) < needed)
    }
    function outside(event: Event) {
      // Closing moves the page, so let a tap on another control finish first.
      if (event.type === 'pointerdown' && (event.target as Element).closest('a, button')) return
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setOpen(false)
      toggle.current?.focus()
    }
    measure()
    window.addEventListener('resize', measure)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('click', outside)
    document.addEventListener('keydown', escape)
    return () => {
      window.removeEventListener('resize', measure)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('click', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open, items.length])

  return h('div', { ref: root, 'data-below': open && below }, h(Liquid, {
    blur: 6, contrast: 18, fill: '#33334a', filterPadding: 240, className: 'social-liquid',
    children: [
      ...items.map(({ label, url }, i) => h(Liquid.Item, {
        key: label, className: 'social-item', transition, delay: still ? 0 : i * 40,
        x: open ? -54 * (items.length - i - (below ? 1 : 0)) : 0, y: open && below ? 54 : 0,
        children: url
          ? h('a', {
              className: 'social-button', href: url, target: '_blank', rel: 'noopener', inert: !open,
              'aria-label': `${name} on ${label}`, 'data-open': open,
            }, icon(icons[label]!, 17))
          : h('span', {
              className: 'social-button missing', title: `Add the ${label} link in Nheb-Panha.md`, 'data-open': open,
            }, icon(icons[label]!, 17)),
      })),
      h(Liquid.Item, {
        key: 'toggle', className: 'social-item', x: 0, y: 0,
        children: h('button', {
          ref: toggle, type: 'button', className: 'social-button social-toggle',
          'aria-expanded': open, 'aria-label': `Social links for ${name}`,
          onClick: () => setOpen(!open),
        }, h('svg', {
          viewBox: '0 0 24 24', width: 19, height: 19, fill: 'none', stroke: 'currentColor',
          strokeWidth: 2.2, strokeLinecap: 'round', 'aria-hidden': true,
        }, h('path', { d: 'M12 5v14M5 12h14' }))),
      }),
    ],
  }))
}

onMounted(() => {
  if (!mount.value || !items.value.length) return
  const root = createRoot(mount.value)
  watchEffect(() => root.render(h(Menu, { name: props.name, items: items.value })))
  onBeforeUnmount(() => root.unmount())
})
</script>

<template>
  <div v-if="items.length" ref="mount" class="social" />
</template>

<style scoped>
.social { flex: none; width: 42px; height: 42px; }
.social :deep(.social-liquid) { position: relative; width: 42px; height: 42px; }
.social :deep(.social-item) { position: absolute; left: 0; top: 0; }
.social :deep(.social-button) {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  color: white;
  background: none;
  cursor: pointer;
}
.social :deep(.social-button:hover) { color: #c9bcff; }
.social :deep(.social-button:focus-visible) { outline: 3px solid #8065ee; outline-offset: 2px; }
.social :deep(.social-button svg) { transition: opacity .2s, transform .3s; }
.social :deep(.social-button[data-open='false'] svg) { opacity: 0; transform: scale(.5); }
.social :deep(.social-toggle[aria-expanded='true'] svg) { transform: rotate(45deg); }
.social :deep(.missing) { color: #a3a6b8; cursor: not-allowed; }
@media (prefers-reduced-motion: reduce) { .social :deep(.social-button svg) { transition: none; } }
@media print { .social { display: none; } }
</style>
