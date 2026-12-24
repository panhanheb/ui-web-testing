<script setup lang="ts">
definePageMeta({ alias: '/about' })

const title = `${creator.role} · ${creator.location}`
useSeoMeta({
  title,
  description: creator.bio,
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
