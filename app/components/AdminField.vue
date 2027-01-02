<script setup lang="ts">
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
    <select v-if="field.kind === 'select'" :id="id" v-model="model" :aria-invalid="!!error" :aria-describedby="`${id}-note`">
      <option v-if="!field.options?.some(option => option.value === model)" :value="model" disabled>{{ model || 'Choose…' }}</option>
      <option v-for="option in field.options" :key="option.value" :value="option.value">{{ option.label }}</option>
    </select>
    <textarea v-else-if="field.kind === 'long'" :id="id" v-model="model" rows="3" :aria-invalid="!!error" :aria-describedby="`${id}-note`" />
    <input
      v-else :id="id" v-model="model" :type="field.kind === 'email' ? 'email' : 'text'" :inputmode="field.kind === 'url' ? 'url' : undefined"
      autocomplete="off" :spellcheck="field.kind !== 'url'" :placeholder="field.kind === 'url' ? 'https://' : undefined" :aria-invalid="!!error" :aria-describedby="`${id}-note`"
    >
    <p :id="`${id}-note`" class="note" :class="{ error }">{{ error ?? field.hint }}</p>
  </div>
</template>

<style scoped>
.field { display: grid; align-content: start; gap: 6px; min-width: 0; }
.wide { grid-column: 1 / -1; }
label { color: var(--ink); font-size: 14px; font-weight: 600; }
input, textarea, select {
  width: 100%;
  min-height: 46px;
  padding: 10px 13px;
  border: 1px solid var(--edge);
  border-radius: 10px;
  color: var(--ink);
  background: #0a0909;
  font: inherit;
  font-size: 16px; /* Smaller text makes iPhones zoom in. */
  line-height: 1.45;
}
:is(input, textarea, select) { scroll-margin-block: 90px 130px; }
textarea { resize: vertical; field-sizing: content; min-height: 74px; }
:is(input, textarea, select):focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
[aria-invalid='true'] { border-color: #f08a7c; }
::placeholder { color: #857a6e; }
.note { margin: 0; color: var(--muted); font-size: 13px; line-height: 1.4; }
.note:empty { display: none; }
.note.error { color: #ffa99d; }
</style>
