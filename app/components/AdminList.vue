<script setup lang="ts" generic="T extends object">
import type { Component } from 'vue'
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from '@lucide/vue'
import type { AdminFieldInfo } from './AdminField.vue'

const props = defineProps<{
  /** The name of the list in the data. Errors use it, as in team.2.label. */
  name: string
  fields: AdminFieldInfo[]
  noun: string
  blank: () => T
  title: (item: T) => string
  detail: (item: T) => string
  /** A photo address or an icon for the start of each row. */
  picture: (item: T) => string | Component | undefined
  errors: ContentErrors
}>()
const emit = defineEmits<{ change: [item: T, key: string, value: string] }>()
const items = defineModel<T[]>({ required: true })

// Stable keys keep each form with its item while the order changes.
const keys = new WeakMap<object, number>()
let last = 0
function keyOf(item: T) {
  const raw = toRaw(item)
  if (!keys.has(raw)) keys.set(raw, ++last)
  return keys.get(raw)!
}
const open = ref(new Set<number>())
function toggle(item: T) {
  const key = keyOf(item)
  if (!open.value.delete(key)) open.value.add(key)
}
const hasError = (index: number) => Object.keys(props.errors).some(path => path.startsWith(`${props.name}.${index}.`))
// Show the forms that need a change.
watch(() => props.errors, () => items.value.forEach((item, i) => { if (hasError(i)) open.value.add(keyOf(item)) }), { immediate: true })

function read(item: T, key: string): string {
  return String(key.split('.').reduce<unknown>((value, part) => (value as Record<string, unknown>)[part], item) ?? '')
}
const list = useTemplateRef<{ $el: HTMLElement }>('list')
/** The rows on the page, without one that is still fading out. */
const row = (index: number) => list.value?.$el.querySelectorAll<HTMLElement>(':scope > li:not(.row-leave-active)')[index]
const status = ref('')
const button = (index: number, name: string) => row(index)?.querySelector<HTMLButtonElement>(`[data-name="${name}"]`)
async function move(index: number, by: 1 | -1) {
  const to = index + by
  const moved = [...items.value]
  moved.splice(to, 0, ...moved.splice(index, 1))
  items.value = moved
  status.value = `${props.title(moved[to]!)} is now number ${to + 1} of ${moved.length}`
  await nextTick()
  const again = button(to, by < 0 ? 'up' : 'down')
  ;(again?.disabled ? button(to, by < 0 ? 'down' : 'up') : again)?.focus()
}
async function remove(index: number) {
  status.value = `${props.title(items.value[index]!)} removed. Discard brings it back until you save.`
  items.value = items.value.filter((_, i) => i !== index)
  await nextTick()
  ;(button(Math.min(index, items.value.length - 1), 'open') ?? adder.value)?.focus()
}
const adder = useTemplateRef<HTMLButtonElement>('adder')
async function add() {
  const item = props.blank()
  open.value.add(keyOf(item))
  items.value = [...items.value, item]
  await nextTick()
  row(items.value.length - 1)?.querySelector<HTMLElement>('input, textarea, select')?.focus()
}
</script>

<template>
  <div>
    <p v-if="errors[name]" class="list-error" role="alert">{{ errors[name] }}</p>
    <TransitionGroup ref="list" tag="ol" name="row" class="items">
      <li v-for="(item, i) in items" :key="keyOf(item)" :class="{ bad: hasError(i), opened: open.has(keyOf(item)) }">
        <div class="head">
          <button class="open" type="button" data-name="open" :aria-expanded="open.has(keyOf(item))" @click="toggle(item)">
            <span class="picture" aria-hidden="true">
              <img v-if="typeof picture(item) === 'string'" :key="String(picture(item))" :src="String(picture(item))" alt="" width="40" height="40" loading="lazy">
              <component :is="picture(item)" v-else-if="picture(item)" :size="18" />
              <template v-else>{{ (title(item) || '+').slice(0, 1).toUpperCase() }}</template>
            </span>
            <span class="text"><strong>{{ title(item) || `New ${noun}` }}</strong> <small>{{ hasError(i) ? 'Needs a change' : detail(item) }}</small></span>
            <ChevronDown class="arrow" :size="18" aria-hidden="true" />
          </button>
          <span class="tools">
            <button class="tool" type="button" data-name="up" :disabled="!i" :aria-label="`Move ${title(item) || noun} up`" title="Move up" @click="move(i, -1)"><ArrowUp :size="17" /></button>
            <button class="tool" type="button" data-name="down" :disabled="i === items.length - 1" :aria-label="`Move ${title(item) || noun} down`" title="Move down" @click="move(i, 1)"><ArrowDown :size="17" /></button>
            <button class="tool remove" type="button" :aria-label="`Remove ${title(item) || noun}`" title="Remove" @click="remove(i)"><Trash2 :size="17" /></button>
          </span>
        </div>
        <Transition name="fold">
          <div v-if="open.has(keyOf(item))" class="fold">
            <div class="clip">
              <div class="form">
                <AdminField
                  v-for="field in fields" :key="field.key" :field="field" :error="errors[`${name}.${i}.${field.key}`]"
                  :model-value="read(item, field.key)" @update:model-value="emit('change', item, field.key, $event)"
                />
              </div>
            </div>
          </div>
        </Transition>
      </li>
    </TransitionGroup>
    <button ref="adder" class="add" type="button" @click="add"><Plus :size="18" aria-hidden="true" /> Add {{ noun }}</button>
    <p class="sr-only" role="status">{{ status }}</p>
  </div>
</template>

<style scoped>
.items { position: relative; display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }
li { width: 100%; min-width: 0; border: 1px solid var(--line); border-radius: 16px; background: var(--card); transition: border-color .2s, background-color .2s; }
li:hover { border-color: #493c30; }
li.opened { border-color: var(--edge); background: #16110d; }
li.bad { border-color: #a4564b; }
.head { display: flex; align-items: center; padding: 6px 10px 6px 6px; }
.open { flex: 1; justify-content: flex-start; gap: 14px; min-width: 0; min-height: 56px; padding: 6px 10px; border-radius: 12px; text-align: left; white-space: normal; }
.open:active { transform: none; }
.picture { display: grid; flex: none; place-items: center; width: 40px; height: 40px; overflow: hidden; border: 1px solid #4d3a29; border-radius: 12px; color: var(--accent); background: #1f1710; font-size: 15px; }
.picture img { width: 100%; height: 100%; object-fit: cover; }
.text { flex: 1; min-width: 0; }
strong { display: block; color: var(--ink); font-size: 15px; font-weight: 620; line-height: 1.35; overflow-wrap: anywhere; }
small { overflow: hidden; color: var(--muted); font-size: 13px; font-weight: 450; display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; }
.bad small { color: #ffa99d; }
.arrow { color: var(--muted); transition: transform .3s cubic-bezier(.3, .8, .3, 1); }
.open[aria-expanded='true'] .arrow { transform: rotate(180deg); }
.tools { display: flex; flex: none; margin-left: 6px; padding-left: 8px; border-left: 1px solid var(--line); }
.tool { width: 40px; height: 44px; border-radius: 10px; color: var(--muted); }
.tool:hover:not(:disabled) { color: var(--ink); background: #2a2119; }
.tool.remove:hover { color: #ffa99d; background: #33191580; }
.tool:disabled { opacity: .25; cursor: default; }
.fold { display: grid; grid-template-rows: minmax(0, 1fr); }
.clip { min-height: 0; overflow: hidden; }
/* The padding leaves room for the ring around a field, which .clip would cut off. */
.form { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 20px 18px; margin-inline: 16px; padding: 20px 4px 24px; border-top: 1px solid var(--line); }
.add { width: 100%; min-height: 52px; margin-top: 10px; border: 1px dashed var(--edge); border-radius: 16px; color: var(--accent); }
.add:hover { border-color: var(--accent); background: #1a140e; }
.list-error { margin: 0 0 12px; color: #ffa99d; font-size: 14px; }
button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

.fold-enter-active, .fold-leave-active { transition: grid-template-rows .32s cubic-bezier(.3, .8, .3, 1), opacity .24s; }
.fold-enter-from, .fold-leave-to { grid-template-rows: minmax(0, 0fr); opacity: 0; }
.row-move, .row-enter-active, .row-leave-active { transition: transform .32s cubic-bezier(.3, .8, .3, 1), opacity .2s; }
.row-enter-from { opacity: 0; transform: translateY(10px); }
.row-leave-to { opacity: 0; transform: scale(.98); }
.row-leave-active { position: absolute; z-index: -1; transition-duration: .18s; pointer-events: none; }
@media (max-width: 560px) {
  .head { flex-wrap: wrap; }
  .open { gap: 12px; }
  .tools { display: none; }
  .opened .tools { display: flex; flex-basis: 100%; justify-content: flex-end; margin: 0 6px; padding: 0; border: 0; }
  .tool { width: 48px; }
  .form { margin-inline: 10px; }
}
@media (prefers-reduced-motion: reduce) { li, .arrow, .fold-enter-active, .fold-leave-active, .row-move, .row-enter-active, .row-leave-active { transition: none; } }
</style>
