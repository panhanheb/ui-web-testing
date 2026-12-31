<script setup lang="ts">
definePageMeta({ validate: route => githubUsers.includes(String(route.params.user)) })
const user = String(useRoute().params.user)
const { data, status, refresh } = await useFetch(`/api/github/${user}`, { key: `github-${user}`, lazy: true })
const title = () => `${data.value?.name ?? githubAccounts[user]?.name ?? user} on GitHub`
const description = () => data.value?.bio ?? `GitHub activity of ${user}`
// A sent link shows this person's own picture.
useSeoMeta({
  title, description, ogTitle: title, ogDescription: description,
  ogImage: githubPhoto(`https://github.com/${user}`, 460), ogImageType: null, ogImageWidth: 460, ogImageHeight: 460,
  ogImageAlt: title, twitterCard: 'summary',
})
</script>

<template>
  <main>
    <GithubDashboard v-if="data" :profile="data" />
    <div v-else class="wait">
      <p role="status">{{ status === 'error' ? 'GitHub data isn’t available right now.' : 'Loading GitHub activity…' }}</p>
      <p v-if="status === 'error'">
        <button type="button" @click="refresh()">Try again</button>
        <a :href="`https://github.com/${user}`" target="_blank" rel="noopener">View on GitHub</a>
        <NuxtLink to="/">Back to profile</NuxtLink>
      </p>
    </div>
  </main>
</template>

<style scoped>
.wait { display: grid; place-content: center; justify-items: center; min-height: 80vh; padding: 20px; color: #b4b7c7; }
.wait p + p { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
.wait :is(a, button) { min-height: 42px; padding: 0 16px; border: 1px solid #3a3a4e; border-radius: 21px; color: white; background: #14141d; }
</style>
