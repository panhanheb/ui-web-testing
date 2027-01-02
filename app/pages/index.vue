<script setup lang="ts">
definePageMeta({ alias: '/about' })
const creator = useCreator()

// The team menus load in the browser, so `npm run generate` cannot find their links by itself.
prerenderRoutes([...creator.accounts.map(user => `/github/${user}`), ...creator.team.entries.map(({ label }) => `/team/${teamId(label)}`)])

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
