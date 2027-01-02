<script setup lang="ts">
// The address people send. Text after a # never reaches the server, so chat apps can't tell /#team/... links apart.
definePageMeta({ validate: route => useCreator().team.entries.some(({ label }) => teamId(label) === route.params.member) })
const creator = useCreator()
const id = String(useRoute().params.member)
const { label: name, description: role } = creator.team.entries.find(({ label }) => teamId(label) === id)!
const title = role ? `${name} · ${role}` : name
const description = name === creator.name ? creator.bio : `See ${name}’s profile, work and GitHub activity.`
// The build draws the pictures from Nheb-Panha.md. After a change on the admin page the main picture is better than an old one.
const drawn = defaultContent.team.some(({ label, description }) => label === name && description === role)
useSeoMeta({
  title, description, ogTitle: title, ogDescription: description, ogType: 'profile',
  ...drawn && { ogImage: `${siteUrl}/share/team/${id}.png`, ogImageType: 'image/png', ogImageAlt: title },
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
