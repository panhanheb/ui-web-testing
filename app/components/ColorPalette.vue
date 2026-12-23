<script setup lang="ts">
import { Check, Pipette } from '@lucide/vue'

const color = defineModel<string>({ required: true })
const props = defineProps<{ label: string, palette?: string[] }>()
const paletteColors = computed(() => props.palette ?? colors)
const custom = computed(() => !paletteColors.value.includes(color.value))

function applyHex(event: Event) {
  const field = event.target as HTMLInputElement
  const hex = field.value.trim().replace(/^#/, '')
  if (/^[a-f\d]{6}$/i.test(hex)) color.value = '#' + hex.toUpperCase()
  field.value = color.value
}
</script>

<template>
  <div class="control" role="group" :aria-label="label">
    <label class="control-label">
      {{ label }}
      <input
        class="hex" :aria-label="label + ' hex value'" :value="color" maxlength="7"
        spellcheck="false" @change="applyHex" @keydown.enter="($event.target as HTMLInputElement).blur()"
      >
    </label>
    <div class="swatches">
      <button
        v-for="swatch in paletteColors" :key="swatch" :title="swatch"
        :aria-label="swatch" :aria-pressed="color === swatch"
        :style="{ backgroundColor: swatch }" @click="color = swatch"
      >
        <Check v-if="color === swatch" :size="17" :stroke-width="3" />
      </button>
      <label class="picker" :class="{ custom }" title="Choose a custom color">
        <Pipette :size="15" />
        <input :value="color" type="color" :aria-label="'Custom ' + label.toLowerCase()" @input="applyHex">
      </label>
    </div>
  </div>
</template>
