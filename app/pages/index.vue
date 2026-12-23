<script setup lang="ts">
definePageMeta({ alias: '/about' })

const title = `${creator.name} · ${creator.role}`
useSeoMeta({
  title,
  description: creator.bio,
  author: creator.name,
  ogTitle: title,
  ogDescription: creator.bio,
  ogType: 'profile',
})
</script>

<template>
  <main>
    <CreatorProfile />
  </main>
</template>
