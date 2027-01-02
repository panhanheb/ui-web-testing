<script setup lang="ts">
definePageMeta({ validate: route => useCreator().accounts.includes(String(route.params.user)) })
const names = githubNames(useSavedContent().value ?? defaultContent)
const user = String(useRoute().params.user)
const { data, status, refresh } = await useFetch(`/api/github/${user}`, { key: `github-${user}`, lazy: true })
const title = () => `${data.value?.name ?? names[user] ?? user} (@${user}) · GitHub contributions${data.value?.ranking ? ' & rank' : ''}`
const description = () => data.value ? githubSummary(data.value) : `GitHub activity of ${user}`
// A sent link shows a picture of this page. The date makes chat apps fetch a new one each day.
// Accounts added on the admin page have no picture until they are in githubUsers.ts too.
const drawn = githubUsers.includes(user)
useSeoMeta({
  title, description, ogTitle: title, ogDescription: description,
  ...drawn && {
    ogImage: () => `${siteUrl}/share/${user}.png${data.value ? `?v=${data.value.updated.slice(0, 10)}` : ''}`,
    ogImageType: 'image/png' as const, ogImageAlt: description,
  },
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
