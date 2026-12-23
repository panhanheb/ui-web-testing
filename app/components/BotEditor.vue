<script setup lang="ts">
import { Activity, Glasses, RotateCcw, Shapes } from '@lucide/vue'
import { botAvatarTypes } from 'bot-avatars'

const bot = defineModel<StudioBot>({ required: true })
const emit = defineEmits<{ reset: [] }>()
const tabs = [
  { name: 'Body', icon: Shapes },
  { name: 'Accessories', icon: Glasses },
  { name: 'Motion', icon: Activity },
] as const
const tab = ref<string>('Body')
const faces = { eyes: 'Eyes only', mouth: 'Smile' } as const
const motionControls = [
  { key: 'speed', label: 'Animation speed', min: 0.25, max: 2, step: 0.05, unit: '×' },
  { key: 'turn', label: 'Head turn', min: 0, max: 2, step: 0.1, unit: '×' },
  { key: 'jumpHeight', label: 'Jump height', min: 0, max: 40, step: 1, unit: '' },
  { key: 'jumpEvery', label: 'Idle jump interval', min: 0, max: 20, step: 1, unit: 's' },
  { key: 'jumpSpin', label: 'Spins per jump', min: 0, max: 3, step: 1, unit: '' },
  { key: 'whirl', label: 'Spin ring strength', min: 0, max: 2, step: 0.1, unit: '×' },
] as const
</script>

<template>
  <section class="editor" aria-label="Customize bot">
    <div class="editor-heading">
      <h1>Customize</h1>
      <button class="reset" @click="emit('reset')"><RotateCcw :size="15" /> Reset</button>
    </div>

    <div class="tabs" role="group" aria-label="Settings">
      <button v-for="item in tabs" :key="item.name" :aria-pressed="tab === item.name" @click="tab = item.name">
        <component :is="item.icon" :size="17" /> {{ item.name }}
      </button>
    </div>

    <div v-if="tab === 'Body'" class="controls">
      <div class="control" role="group" aria-label="Shape">
        <div class="control-label">Shape <span>{{ bot.type }}</span></div>
        <div class="shapes">
          <button
            v-for="type in botAvatarTypes" :key="type" class="choice"
            :aria-pressed="bot.type === type" :title="type" :aria-label="type"
            @click="bot.type = type; bot.color = shapeColor(type)"
          >
            <BotCanvas :options="{ type, color: shapeColor(type), shading: 'smooth', paused: true, interactive: false }" />
          </button>
        </div>
      </div>

      <ColorPalette v-model="bot.color" label="Color" />

      <div class="control" role="group" aria-label="Material">
        <div class="control-label">Material</div>
        <div class="row materials">
          <button
            v-for="(name, value) in materials" :key="value" class="choice"
            :aria-pressed="bot.shading === value" @click="bot.shading = value"
          >
            {{ name }}
          </button>
        </div>
      </div>

      <div class="control" role="group" aria-label="Face">
        <div class="control-label">Face</div>
        <div class="row faces">
          <button
            v-for="(name, value) in faces" :key="value" class="choice"
            :aria-pressed="bot.face === value" @click="bot.face = value"
          >
            <svg viewBox="0 0 24 18" width="22" height="18" fill="currentColor" aria-hidden="true">
              <ellipse cx="5" cy="7" rx="2.3" ry="3.6" />
              <ellipse cx="19" cy="7" rx="2.3" ry="3.6" />
              <path v-if="value === 'mouth'" d="M9 11q3 5 6 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
            {{ name }}
          </button>
        </div>
      </div>
    </div>

    <div v-else-if="tab === 'Accessories'" class="controls">
      <div class="control" role="group" aria-label="Hat">
        <div class="control-label">Hat</div>
        <div class="row wear">
          <button
            v-for="hat in hats" :key="hat" class="choice" :aria-label="hat + ' hat'"
            :aria-pressed="bot.hat === hat" @click="bot.hat = hat"
          >
            <BotCanvas :options="{ type: bot.type, color: bot.color, hat, accessoryColor: bot.accessoryColor, paused: true, interactive: false }" />
            {{ hat }}
          </button>
        </div>
      </div>
      <div class="control" role="group" aria-label="Glasses">
        <div class="control-label">Glasses</div>
        <div class="row wear">
          <button
            v-for="pair in glasses" :key="pair" class="choice" :aria-label="pair + ' glasses'"
            :aria-pressed="bot.glasses === pair" @click="bot.glasses = pair"
          >
            <BotCanvas :options="{ type: bot.type, color: bot.color, glasses: pair, paused: true, interactive: false }" />
            {{ pair }}
          </button>
        </div>
      </div>
      <ColorPalette v-model="bot.accessoryColor" label="Accessory color" :palette="['#27272B', ...colors.slice(0, 7)]" />
      <label class="toggle">Headphones <input v-model="bot.headphones" type="checkbox" role="switch"></label>
      <label class="toggle">Bow tie <input v-model="bot.bowTie" type="checkbox" role="switch"></label>
    </div>

    <div v-else class="controls motion">
      <label v-for="item in motionControls" :key="item.key" class="control">
        <span class="control-label">
          {{ item.label }}
          <output>{{ !bot[item.key] ? 'Off' : bot[item.key] + item.unit }}</output>
        </span>
        <input
          v-model.number="bot[item.key]" type="range" :min="item.min" :max="item.max" :step="item.step"
          :aria-label="item.label"
        >
      </label>
      <label class="toggle">Follow pointer and jump on click <input v-model="bot.interactive" type="checkbox" role="switch"></label>
    </div>
  </section>
</template>
