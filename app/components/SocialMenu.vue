<script setup lang="ts">
import { Liquid } from 'liquid-gooey'
import { createElement as h, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'

const props = defineProps<{ name: string, links: { label: string, url: string }[] }>()
const mount = useTemplateRef('mount')
const router = useRouter()
const { githubPage } = useCreator()

// While developing, also show accounts that still need a link. Never publish them.
const items = computed(() => Object.keys(socialIcons)
  .map((label) => {
    const url = props.links.find(link => link.label === label)?.url
    return { label, url: url && githubPage(url) }
  })
  .filter(item => item.url || import.meta.dev))

/** Pages on this site open in the same tab, without a reload. Ctrl-click and the like keep working. */
function follow(event: { button: number, ctrlKey: boolean, metaKey: boolean, shiftKey: boolean, altKey: boolean, preventDefault: () => void }, url: string) {
  if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  router.push(url)
}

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
              className: 'social-button', href: url, inert: !open,
              ...(url.startsWith('/') ? { onClick: (event: MouseEvent) => follow(event, url) } : { target: '_blank', rel: 'noopener' }),
              'aria-label': `${name} on ${label}`, 'data-open': open,
            }, icon(socialIcons[label]!, 17))
          : h('span', {
              className: 'social-button missing', title: `Add the ${label} link in Nheb-Panha.md`, 'data-open': open,
            }, icon(socialIcons[label]!, 17)),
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
