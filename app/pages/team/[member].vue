<script setup lang="ts">
// The address people send. Text after a # never reaches the server, so chat apps can't tell /#team/... links apart.
definePageMeta({ validate: route => creator.team.entries.some(({ label = '' }) => teamId(label) === route.params.member) })
const id = String(useRoute().params.member)
const { label: name = '', description: role } = creator.team.entries.find(({ label = '' }) => teamId(label) === id)!
const title = role ? `${name} · ${role}` : name
const description = name === creator.name ? creator.bio : `See ${name}’s profile, work and GitHub activity.`
useSeoMeta({
  title, description, ogTitle: title, ogDescription: description, ogType: 'profile',
  ogImage: `${siteUrl}/share/team/${id}.png`, ogImageType: 'image/png', ogImageAlt: title,
})
const router = useRouter()
// The home page opens the profile. TeamProfiles.vue then puts this address back.
onMounted(() => router.replace({ path: '/', hash: `#team/${id}` }))
</script>

<template>
  <main>
    <CreatorProfile />
  </main>
</template>
