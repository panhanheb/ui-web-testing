<script setup lang="ts">
defineProps<{ active: boolean }>()

const agents = [
  { type: 'star', color: '#FFC453' },
  { type: 'clover', color: '#9872FA' },
  { type: 'flower', color: '#50DDB5' },
] as const
</script>

<template>
  <div class="agents" aria-hidden="true">
    <div class="orbit">
      <svg viewBox="0 0 540 280" fill="none">
        <g transform="rotate(-16 270 140)" stroke="#8973d8">
          <ellipse cx="270" cy="140" rx="170" ry="66" opacity=".3" />
          <ellipse cx="270" cy="140" rx="235" ry="103" opacity=".23" />
          <ellipse cx="270" cy="140" rx="305" ry="141" opacity=".16" />
          <circle cx="270" cy="37" r="4" fill="white" />
          <circle cx="454" cy="204" r="3" fill="#8973d8" />
        </g>
        <path fill="white" d="M145 44q2 17 17 18-15 2-17 18-2-16-17-18 15-1 17-18Zm224 142q2 13 14 15-12 1-14 15-2-14-14-15 12-2 14-15Z" />
        <path fill="#9173ec" d="M165 77q1 8 9 9-8 1-9 9-1-8-9-9 8-1 9-9Zm238 76q1 10 11 11-10 1-11 11-1-10-11-11 10-1 11-11Z" />
      </svg>
      <div v-for="(agent, i) in agents" :key="agent.type" class="satellite" :class="agent.type">
        <LazyBotCanvas
          theme="dark"
          :options="{
            ...agent, face: 'mouth', shading: 'fabric', seed: i / agents.length, interactive: false,
            state: agent.type === 'flower' && active ? 'working' : 'default',
            jumpEvery: 0, jumpHeight: 14,
          }"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.agents {
  position: relative;
  display: grid;
  align-items: center;
  pointer-events: none;
}
.agents::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(#a48eff3d .8px, transparent 1px) center / 17px 17px;
  mask-image: linear-gradient(90deg, transparent, black 40%);
}
.orbit { position: relative; aspect-ratio: 540 / 280; }
svg { width: 100%; height: 100%; position: absolute; overflow: visible; }
.satellite { position: absolute; aspect-ratio: 1; translate: -50% -50%; }
.satellite::before {
  content: '';
  position: absolute;
  inset: 99% 15% -12%;
  background: radial-gradient(ellipse, #09061a99, transparent 70%);
}
.star { width: 19%; left: 21%; top: 61%; }
.clover { width: 31%; left: 50%; top: 48%; }
.flower { width: 20%; left: 78%; top: 34%; }
.star .bot-canvas { rotate: -14deg; }
.flower .bot-canvas { rotate: 12deg; }
</style>
