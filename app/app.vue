<script setup lang="ts">
// What chat apps and social networks show when someone sends a link. They need full addresses.
const site = 'https://ui.nhebpanha.cyou'
const route = useRoute()
useSeoMeta({
  ogSiteName: creator.name,
  ogUrl: () => site + (route.path === '/about' ? '/' : route.path),
  ogImage: `${site}/img/share.jpg?v=1`,
  ogImageType: 'image/jpeg',
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: `${creator.name}, ${creator.role} in ${creator.location}`,
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <NuxtRouteAnnouncer />
  <NuxtPage />
</template>
