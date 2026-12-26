<script setup lang="ts">
// Logos live in public/img/tech. `light` turns a black logo white for the dark cards.
const rows = [
  [
    { label: 'Flutter', icon: 'flutter' },
    { label: 'Dart', icon: 'dart' },
    { label: 'Kotlin', icon: 'kotlin' },
    { label: 'SwiftUI', icon: 'swift' },
  ],
  [
    { label: 'Android', icon: 'android' },
    { label: 'iOS', icon: 'apple', light: true },
    { label: 'Jetpack Compose', icon: 'jetpackcompose' },
    { label: 'Android Studio', icon: 'androidstudio' },
    { label: 'Xcode', icon: 'xcode' },
  ],
  [
    { label: 'SQLite', icon: 'sqlite' },
    { label: 'Git', icon: 'git' },
    { label: 'GitHub', icon: 'github', light: true },
    { label: 'GitHub Actions', icon: 'githubactions' },
    { label: 'VS Code', icon: 'vscode' },
  ],
]
// Enough copies that the row still fills the widest layout after moving by one copy.
const copies = 6
</script>

<template>
  <div class="marquee">
    <div v-for="(row, i) in rows" :key="i" class="track" :class="{ reverse: i % 2 }">
      <ul v-for="copy in copies" :key="copy" :aria-hidden="copy > 1 || undefined">
        <li v-for="tech in row" :key="tech.label">
          <img :src="`/img/tech/${tech.icon}.svg`" :class="{ light: tech.light }" alt="" width="20" height="20">
          {{ tech.label }}
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.marquee {
  --gap: 8px;
  display: grid;
  gap: var(--gap);
  margin-bottom: 24px;
  overflow: hidden;
  mask-image: linear-gradient(90deg, transparent, black 9% 91%, transparent);
}
.track { display: flex; width: max-content; animation: slide 36s linear infinite; }
.track.reverse { animation-direction: reverse; }
.marquee:hover .track { animation-play-state: paused; }
/* The trailing gap keeps every copy the same width, so the loop has no jump. */
ul { display: flex; gap: var(--gap); margin: 0; padding: 0 var(--gap) 0 0; list-style: none; }
li {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 42px;
  padding: 0 14px 0 11px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--card);
  color: var(--ink);
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
}
img { flex: none; width: 20px; height: 20px; object-fit: contain; }
.light { filter: brightness(0) invert(1); }
@keyframes slide { to { transform: translateX(calc(-100% / 6)); } }

@media (max-width: 700px) {
  .marquee { --gap: 7px; margin-bottom: 16px; }
  li { height: 36px; gap: 7px; padding: 0 11px 0 9px; font-size: 12px; }
  img { width: 17px; height: 17px; }
}
@media (prefers-reduced-motion: reduce) {
  .marquee { mask-image: none; }
  .track { width: auto; animation: none; }
  ul { flex-wrap: wrap; padding: 0; }
  ul[aria-hidden] { display: none; }
}
@media print { .marquee { display: none; } }
</style>
