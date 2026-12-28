<script setup lang="ts">
import { ArrowLeft } from '@lucide/vue'

const title = `AI coding rules · ${creator.name}`
const description = 'Example rules that tell AI coding agents how to plan, build and check a Flutter app.'
useSeoMeta({ title, description, ogTitle: title, ogDescription: description })
</script>

<template>
  <main class="rules">
    <NuxtLink class="back" to="/#workflows"><ArrowLeft :size="15" aria-hidden="true" /> Back to profile</NuxtLink>
    <h1>Rules for AI coding agents</h1>
    <p class="intro">An agent reads files like these before it writes code. Open one to see its rules, a prompt to try and an example of the result.</p>
    <RuleEditor />
  </main>
</template>

<style scoped>
.rules { --accent: #a896ff; width: min(90%, 1110px); margin-inline: auto; padding-block: 44px 72px; color: #b4b7c7; line-height: 1.6; }
.back { min-height: 44px; color: #a3a6b8; }
.back:hover { color: white; }
h1 { margin-top: 14px; color: var(--ink); font-size: clamp(32px, 4.4vw, 54px); font-weight: 710; line-height: 1.08; letter-spacing: -.035em; text-wrap: balance; }
.intro { max-width: 60ch; margin: 14px 0 34px; font-size: 17px; text-wrap: pretty; }
@media (max-width: 800px) { .rules { padding-top: 20px; } .intro { margin-bottom: 24px; font-size: 16px; } }
</style>
