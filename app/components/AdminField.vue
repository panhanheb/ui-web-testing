<script setup lang="ts">
import { ChevronDown } from '@lucide/vue'

export interface AdminFieldInfo {
  /** The name in the data, such as label or links.GitHub. */
  key: string
  label: string
  hint?: string
  kind?: 'text' | 'long' | 'url' | 'email' | 'select'
  options?: { value: string, label: string }[]
}
defineProps<{ field: AdminFieldInfo, error?: string }>()
const model = defineModel<string>({ required: true })
const id = useId()
</script>

<template>
  <div class="field" :class="{ wide: field.kind === 'long' }">
    <label :for="id">{{ field.label }}</label>
    <div v-if="field.kind === 'select'" class="select">
      <select :id="id" v-model="model" :aria-invalid="!!error" :aria-describedby="`${id}-note`">
        <option v-if="!field.options?.some(option => option.value === model)" :value="model" disabled>{{ model || 'Choose…' }}</option>
        <option v-for="option in field.options" :key="option.value" :value="option.value">{{ option.label }}</option>
      </select>
      <ChevronDown :size="17" aria-hidden="true" />
    </div>
    <textarea v-else-if="field.kind === 'long'" :id="id" v-model="model" rows="3" :aria-invalid="!!error" :aria-describedby="`${id}-note`" />
    <input
      v-else :id="id" v-model="model" :type="field.kind === 'email' ? 'email' : 'text'" :inputmode="field.kind === 'url' ? 'url' : undefined"
      autocomplete="off" :spellcheck="field.kind !== 'url'" :placeholder="field.kind === 'url' ? 'https://' : undefined" :aria-invalid="!!error" :aria-describedby="`${id}-note`"
    >
    <p :id="`${id}-note`" class="note" :class="{ error }">{{ error ?? field.hint }}</p>
  </div>
</template>

<style scoped>
.field { display: grid; align-content: start; gap: 7px; min-width: 0; }
.wide { grid-column: 1 / -1; }
label { color: #ddd2c6; font-size: 13.5px; font-weight: 600; }
input, textarea, select {
  width: 100%;
  min-height: 46px;
  padding: 10px 14px;
  border: 1px solid var(--edge);
  border-radius: 12px;
  color: var(--ink);
  background: #0b0908;
  font: inherit;
  font-size: 16px; /* Smaller text makes iPhones zoom in. */
  line-height: 1.45;
  scroll-margin-block: 130px 120px;
  transition: border-color .2s, box-shadow .2s, background-color .2s;
}
:is(input, textarea, select):hover { border-color: #7d6954; }
:is(input, textarea, select):focus { border-color: var(--accent); outline: 2px solid transparent; background: #0f0c0a; box-shadow: 0 0 0 3px #e6bd9438; }
textarea { resize: none; field-sizing: content; min-height: 76px; }
.select { position: relative; }
.select select { padding-right: 42px; appearance: none; cursor: pointer; }
.select svg { position: absolute; top: 15px; right: 14px; color: var(--muted); pointer-events: none; }
option { color: var(--ink); background: #17120e; }
[aria-invalid='true'] { border-color: #f08a7c; }
[aria-invalid='true']:focus { border-color: #f08a7c; box-shadow: 0 0 0 3px #f08a7c38; }
::placeholder { color: #857a6e; }
.note { margin: 0; color: var(--muted); font-size: 13px; line-height: 1.4; }
.note:empty { display: none; }
.note.error { color: #ffa99d; }
@media (pointer: fine) { input, textarea, select { font-size: 15px; } }
@media (prefers-reduced-motion: reduce) { input, textarea, select { transition: none; } }
</style>
