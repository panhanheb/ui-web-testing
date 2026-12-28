<script setup lang="ts">
import { ArrowUpRight, Menu, X } from '@lucide/vue'

const props = defineProps<{ name: string, github: string, sections: { id: string, label: string }[] }>()
const open = ref(false)
const current = ref('')
const toggle = useTemplateRef('toggle')
const bar = useTemplateRef('bar')

function close(event: KeyboardEvent) {
  if (!open.value) return
  event.stopPropagation()
  open.value = false
  toggle.value?.focus()
}

onMounted(() => {
  // The current section is the last one whose top has passed the upper third of the window.
  function sync() {
    const page = document.documentElement
    const atEnd = page.scrollHeight > innerHeight && scrollY + innerHeight >= page.scrollHeight - 2
    const passed = props.sections.filter(({ id }) => {
      const top = document.getElementById(id)?.getBoundingClientRect().top
      return top !== undefined && top <= innerHeight / 3
    })
    current.value = (atEnd ? props.sections : passed).at(-1)?.id ?? ''
  }
  function outside(event: Event) {
    // Not `contains`: tapping the menu icon replaces it before this runs.
    if (bar.value && !event.composedPath().includes(bar.value)) open.value = false
  }
  sync()
  window.addEventListener('scroll', sync, { passive: true })
  window.addEventListener('resize', sync)
  document.addEventListener('click', outside)
  onBeforeUnmount(() => {
    window.removeEventListener('scroll', sync)
    window.removeEventListener('resize', sync)
    document.removeEventListener('click', outside)
  })
})
</script>

<template>
  <div ref="bar" class="site-bar" @keydown.esc="close">
    <div class="inner">
      <a class="name" href="#about">{{ name }}</a>
      <nav id="site-sections" :class="{ open }" aria-label="Sections">
        <a
          v-for="section in sections" :key="section.id" :href="`#${section.id}`"
          :aria-current="current === section.id ? 'location' : undefined" @click="open = false"
        >{{ section.label }}</a>
      </nav>
      <a class="github" :href="github" target="_blank" rel="noopener">GitHub <ArrowUpRight :size="15" aria-hidden="true" /></a>
      <button
        ref="toggle" class="toggle" type="button" aria-controls="site-sections" :aria-expanded="open"
        :aria-label="open ? 'Close menu' : 'Open menu'" @click="open = !open"
      >
        <component :is="open ? X : Menu" :size="20" aria-hidden="true" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.site-bar {
  position: sticky;
  top: 0;
  z-index: 10;
  border-bottom: 1px solid var(--line);
  background: #0b0b10f2;
}
.inner { display: flex; align-items: center; gap: 28px; width: min(88%, 1110px); height: 64px; margin-inline: auto; }
.name { margin-right: auto; min-height: 44px; color: var(--ink); font-size: 16px; font-weight: 680; letter-spacing: -.015em; }
nav { display: flex; gap: 28px; }
nav a { min-height: 44px; color: #b4b7c7; font-weight: 540; }
nav a:hover { color: var(--ink); }
nav [aria-current] { color: var(--ink); box-shadow: inset 0 -2px var(--accent); }
.github { gap: 5px; height: 38px; padding-inline: 14px; border: 1px solid #3a3a4e; border-radius: 10px; color: var(--ink); }
.github:hover { border-color: #6a6a85; background: #1c1c2a; }
.toggle { display: none; width: 44px; height: 44px; margin-right: -12px; border-radius: 10px; color: var(--ink); }
@media (max-width: 940px) { .inner { width: min(90%, 760px); } }
@media (max-width: 700px) {
  .inner { gap: 8px; height: 58px; }
  .toggle { display: inline-flex; }
  nav { display: none; }
  nav.open {
    position: absolute;
    inset: 100% 0 auto;
    display: grid;
    gap: 0;
    padding: 6px 5% 14px;
    border-bottom: 1px solid var(--line);
    background: var(--surface);
    box-shadow: 0 24px 40px #0008;
  }
  nav.open a { justify-content: flex-start; min-height: 48px; font-size: 16px; }
  nav.open a + a { border-top: 1px solid var(--line); }
  nav.open [aria-current] { color: var(--accent); box-shadow: none; }
}
/* Without scripts the menu button cannot open anything. */
@media (scripting: none) { .toggle { display: none; } }
@media print { .site-bar { display: none; } }
</style>
