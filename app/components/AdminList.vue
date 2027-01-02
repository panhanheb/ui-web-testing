<script setup lang="ts" generic="T extends object">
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
const list = useTemplateRef('list')
const status = ref('')
const button = (index: number, name: string) => list.value?.children[index]?.querySelector<HTMLButtonElement>(`[data-name="${name}"]`)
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
  const form = list.value?.lastElementChild
  form?.querySelector<HTMLElement>('input, textarea, select')?.focus()
}
</script>

<template>
  <div>
    <p v-if="errors[name]" class="list-error" role="alert">{{ errors[name] }}</p>
    <ol ref="list" class="items">
      <li v-for="(item, i) in items" :key="keyOf(item)" :class="{ bad: hasError(i) }">
        <div class="head">
          <button class="open" type="button" data-name="open" :aria-expanded="open.has(keyOf(item))" @click="toggle(item)">
            <ChevronDown :size="17" aria-hidden="true" />
            <span><strong>{{ title(item) || `New ${noun}` }}</strong> <small>{{ hasError(i) ? 'Needs a change' : detail(item) }}</small></span>
          </button>
          <button class="tool" type="button" data-name="up" :disabled="!i" :aria-label="`Move ${title(item) || noun} up`" title="Move up" @click="move(i, -1)"><ArrowUp :size="17" /></button>
          <button class="tool" type="button" data-name="down" :disabled="i === items.length - 1" :aria-label="`Move ${title(item) || noun} down`" title="Move down" @click="move(i, 1)"><ArrowDown :size="17" /></button>
          <button class="tool remove" type="button" :aria-label="`Remove ${title(item) || noun}`" title="Remove" @click="remove(i)"><Trash2 :size="17" /></button>
        </div>
        <div v-if="open.has(keyOf(item))" class="form">
          <AdminField
            v-for="field in fields" :key="field.key" :field="field" :error="errors[`${name}.${i}.${field.key}`]"
            :model-value="read(item, field.key)" @update:model-value="emit('change', item, field.key, $event)"
          />
        </div>
      </li>
    </ol>
    <button ref="adder" class="add" type="button" @click="add"><Plus :size="17" aria-hidden="true" /> Add {{ noun }}</button>
    <p class="sr-only" role="status">{{ status }}</p>
  </div>
</template>

<style scoped>
.items { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; }
li { min-width: 0; border: 1px solid var(--line); border-radius: 14px; background: var(--card); }
li.bad { border-color: #a4564b; }
.head { display: flex; align-items: center; gap: 2px; padding: 6px 8px 6px 4px; }
.open { flex: 1; justify-content: flex-start; gap: 10px; min-width: 0; min-height: 50px; padding: 4px 10px; border-radius: 10px; text-align: left; white-space: normal; }
.open svg { flex: none; color: var(--muted); transition: transform .18s; }
.open[aria-expanded='false'] svg { transform: rotate(-90deg); }
.open span { min-width: 0; }
strong { display: block; color: var(--ink); font-size: 15.5px; font-weight: 620; overflow-wrap: anywhere; }
small { display: block; overflow: hidden; color: var(--muted); font-size: 13px; font-weight: 450; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; }
.bad small { color: #ffa99d; }
.tool { flex: none; width: 42px; height: 42px; border-radius: 10px; color: var(--muted); }
.tool:hover:not(:disabled) { color: var(--ink); background: #2a221a; }
.tool.remove:hover { color: #ffa99d; }
.tool:disabled { opacity: .3; cursor: default; }
.form { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 18px 16px; padding: 16px 18px 20px; border-top: 1px solid var(--line); }
.add { min-height: 46px; margin-top: 12px; padding: 0 16px; border: 1px dashed var(--edge); border-radius: 12px; color: var(--accent); }
.add:hover { border-color: var(--accent); background: #1a1510; }
.list-error { margin: 0 0 12px; color: #ffa99d; font-size: 14px; }
:is(button):focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
@media (max-width: 480px) { .tool { width: 38px; } .form { padding-inline: 14px; } }
@media (prefers-reduced-motion: reduce) { .open svg { transition: none; } }
</style>
