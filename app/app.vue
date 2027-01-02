<script setup lang="ts">
// What chat apps and social networks show when someone sends a link.
const route = useRoute()
const creator = useCreator()
useSeoMeta({
  ogSiteName: creator.name,
  ogUrl: () => siteUrl + (route.path === '/about' ? '/' : route.path),
  ogImage: `${siteUrl}/img/share.jpg?v=3`,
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
