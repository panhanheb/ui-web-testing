<script setup lang="ts">
const dark = ref(false)
</script>

<template>
  <div class="welcome" :class="{ dark }">
    <header>
      <img src="/favicon.svg" width="34" height="34" alt="">
      ui-web-testing
      <button type="button" aria-label="Dark mode" :aria-pressed="dark" @click="dark = !dark">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <g v-if="dark">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
          </g>
          <path v-else d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z" />
        </svg>
      </button>
    </header>

    <main>
      <h1>Hello, world<span>.</span></h1>
      <p>Edit <code>app/pages/index.vue</code> to get started.</p>
      <nav aria-label="Documentation">
        <a href="https://nuxt.com/docs/4.x/getting-started/introduction">
          <img src="/favicon.svg" width="24" height="24" alt="">
          Nuxt 4 docs
        </a>
        <a href="https://vuejs.org/guide/introduction.html">
          <svg viewBox="0 0 24 21" width="20" height="20" aria-hidden="true">
            <path fill="#42b883" d="M0 0h9l3 5 3-5h9L12 21Z" />
            <path fill="#35495e" d="M5 0h4l3 5 3-5h4l-7 12Z" />
          </svg>
          Vue 3 docs
        </a>
      </nav>
    </main>

    <MountainRange />
  </div>
</template>

<style scoped>
:global(body) { margin: 0; }

.welcome {
  --ink: #102c30;
  --accent: #00ba7c;
  --surface: #ffffffa6;
  --border: #102c3024;
  min-height: 100svh;
  overflow-x: clip;
  display: grid;
  grid-template-rows: auto 1fr auto;
  color: var(--ink);
  background: linear-gradient(#fafdfc 15%, #ddf6f1 62%, #fff1c9 80%);
  font-family: system-ui, sans-serif;
}

.dark {
  color-scheme: dark;
  --ink: #f1fffc;
  --accent: #41e5ad;
  --surface: #ffffff10;
  --border: #ffffff36;
  background: linear-gradient(#071428 15%, #223356 60%, #82739c 80%);
}

header, nav, a, button {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

header {
  padding: 1.5rem 5%;
  font-weight: 650;
  letter-spacing: -0.025em;
  font-size: 1.125rem;
}

button, a {
  background: var(--surface);
  border: 1px solid var(--border);
  color: inherit;
  cursor: pointer;
  justify-content: center;
}

button {
  margin-left: auto;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 50%;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
}

main {
  align-self: center;
  text-align: center;
  padding: 2rem 1rem;
}

h1 {
  margin: 0;
  font-size: clamp(2.5rem, 13vw, 6rem);
  letter-spacing: -0.04em;
  word-spacing: 0.05em;
  line-height: 1.1;
}

h1 span { color: var(--accent); }

p {
  margin: 1.25rem 0 2rem;
  line-height: 2;
  font-size: clamp(0.9375rem, 2vw, 1.125rem);
  text-wrap: balance;
}

code {
  background: var(--surface);
  padding: 0.25rem 0.45rem;
  border: 1px solid var(--border);
  border-radius: 6px;
  white-space: nowrap;
}

nav {
  justify-content: center;
  align-items: stretch;
  flex-wrap: wrap;
  gap: 0.875rem;
}

a {
  padding: 0.75rem 1.125rem;
  font-size: 0.9375rem;
  font-weight: 600;
  text-decoration: none;
  border-radius: 0.8rem;
}

a:first-child { background: #102c30; color: white; }
:is(a, button):hover { border-color: var(--accent); }

@media (max-width: 23rem) {
  a { padding-inline: 0.625rem; gap: 0.375rem; font-size: 0.875rem; }
}
</style>
