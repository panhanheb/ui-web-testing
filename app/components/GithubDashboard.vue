<script setup lang="ts">
import { ArrowLeft, ArrowUpRight, BadgeCheck, BookMarked, Building2, CalendarDays, MapPin, Trophy, Users } from '@lucide/vue'
import type { InternalApi } from 'nitropack'

type Profile = InternalApi['/api/github/:user']['get']
const props = defineProps<{ profile: Profile }>()

// Written out, because servers and browsers can shorten month names differently.
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
function show(date: string, form: 'day' | 'full' | 'month' = 'day') {
  const [year, month, day] = date.split('-')
  const name = months[Number(month) - 1]
  return form === 'month' ? `${name} ${year}` : form === 'day' ? `${Number(day)} ${name}` : `${Number(day)} ${name} ${year}`
}
const plural = (count: number, word: string) => `${count.toLocaleString('en-US')} ${word}${count === 1 ? '' : 's'}`

const today = computed(() => props.profile.updated.slice(0, 10))
const ranking = computed(() => props.profile.ranking)
const rankingPage = `https://topcontributor.dev/users/${props.profile.user}`
const homeRank = computed(() => {
  const country = ranking.value?.country
  if (country) return `Rank ${country.rank} of ${country.people} in ${country.name}`
  return ranking.value?.year ? `Rank ${ranking.value.year} of ${ranking.value.people}` : ''
})
/** A rank when the person has one, otherwise the dates the number covers. */
const rankOr = (period: 'day' | 'week' | 'month' | 'year' | 'total', dates: string) =>
  ranking.value?.[period] ? `Rank ${ranking.value[period]} of ${ranking.value.people}` : dates
const stats = computed(() => [
  { label: '24h', value: props.profile.day.count.toLocaleString('en-US'), note: rankOr('day', `${show(props.profile.day.from)} – ${show(today.value)}`) },
  { label: '7 days', value: props.profile.week.count.toLocaleString('en-US'), note: rankOr('week', `Since ${show(props.profile.week.from)}`) },
  { label: '1 month', value: props.profile.month.count.toLocaleString('en-US'), note: rankOr('month', `Since ${show(props.profile.month.from)}`) },
  { label: '1 year', value: props.profile.year.count.toLocaleString('en-US'), note: rankOr('year', `Since ${show(props.profile.year.from, 'full')}`) },
  { label: 'Total', value: props.profile.total.toLocaleString('en-US'), note: rankOr('total', `Since ${show(props.profile.joined, 'month')}`) },
  { label: 'Current streak', value: plural(props.profile.streak, 'day'), note: 'Days in a row' },
])
const active = computed(() => props.profile.days.filter(day => day.count).length)
const facts = computed(() => [
  { icon: Building2, text: props.profile.company },
  { icon: MapPin, text: props.profile.location },
  { icon: Users, text: props.profile.followers === null ? null : plural(props.profile.followers, 'follower') },
  { icon: BookMarked, text: props.profile.repositories === null ? null : props.profile.repositories === 1 ? '1 public repository' : `${props.profile.repositories} public repositories` },
  { icon: CalendarDays, text: `Joined ${show(props.profile.joined, 'month')}` },
].filter(fact => fact.text))
/** Repositories from the Selected work section that belong to this account. */
const repositories = creator.work.entries.flatMap(({ url }) =>
  url?.startsWith(`https://github.com/${props.profile.user}/`) ? [{ url, name: url.split('/').at(-1) }] : [])

// The calendar: one column a week, starting on Sunday.
const weekday = (date: string) => new Date(`${date}T00:00Z`).getUTCDay()
const cells = computed(() => {
  const offset = weekday(props.profile.days[0]!.date)
  return props.profile.days.map((day, i) => ({ ...day, row: (offset + i) % 7 + 2, column: Math.floor((offset + i) / 7) + 2 }))
})
const monthLabels = computed(() => {
  const starts = cells.value.filter((cell, i) => !i || cell.date.endsWith('-01')).map(({ date, column }) => ({ name: months[Number(date.slice(5, 7)) - 1], column }))
  const last = cells.value.at(-1)!.column
  return starts.filter(({ column }, i) => (starts[i + 1]?.column ?? last + 2) - column > 2)
})
const day = ref<{ date: string, count: number }>()
const shownDay = computed(() => day.value ?? props.profile.days.at(-1)!)

const charts = computed(() => [
  { title: 'By year', bars: props.profile.years.map(bar => ({ ...bar, name: bar.label, tick: bar.label })), every: Math.ceil(props.profile.years.length / 6) },
  { title: 'By month', bars: props.profile.months.map(bar => ({ ...bar, name: show(bar.label, 'month'), tick: show(bar.label, 'month').slice(0, 3) })), every: 2 },
].map((chart) => {
  const top = chart.bars.reduce((best, bar) => bar.count >= best.count ? bar : best)
  return { ...chart, top, scale: Math.max(top.count, 1) }
}))
const bar = ref<{ chart: string, name: string, count: number }>()

const calendar = useTemplateRef('calendar')
// On narrow screens the calendar scrolls. Start at the latest weeks.
onMounted(() => { if (calendar.value) calendar.value.scrollLeft = calendar.value.scrollWidth })
</script>

<template>
  <div class="dashboard">
    <NuxtLink class="back" to="/"><ArrowLeft :size="15" aria-hidden="true" /> Back to profile</NuxtLink>
    <div class="layout">
      <aside class="card person">
        <img :src="githubPhoto(`https://github.com/${profile.user}`, 240)" alt="" width="112" height="112">
        <h1>{{ profile.name }} <BadgeCheck class="verified" role="img" aria-label="Verified team member" :aria-hidden="false" /></h1>
        <p class="handle">@{{ profile.user }}</p>
        <p v-if="profile.bio" class="bio">{{ profile.bio }}</p>
        <a class="visit" :href="`https://github.com/${profile.user}`" target="_blank" rel="noopener">View on GitHub <ArrowUpRight :size="14" aria-hidden="true" /></a>
        <a v-for="repository in repositories" :key="repository.url" class="visit repository" :href="repository.url" target="_blank" rel="noopener">
          <BookMarked :size="14" aria-hidden="true" /> {{ repository.name }} <ArrowUpRight :size="14" aria-hidden="true" />
        </a>
        <ul class="facts">
          <li v-if="homeRank"><Trophy :size="15" class="trophy" aria-hidden="true" /> <a :href="rankingPage" target="_blank" rel="noopener">{{ homeRank }}</a></li>
          <li v-for="fact in facts" :key="fact.text!"><component :is="fact.icon" :size="15" aria-hidden="true" /> {{ fact.text }}</li>
          <li><i class="dot" :class="{ idle: !active }" aria-hidden="true" /> Active {{ active }} of the last {{ profile.days.length }} days</li>
        </ul>
      </aside>

      <div class="activity">
        <dl class="card stats">
          <div v-for="stat in stats" :key="stat.label">
            <dt>{{ stat.label }}</dt>
            <dd><strong>{{ stat.value }}</strong> <span>{{ stat.note }}</span></dd>
          </div>
        </dl>

        <section v-if="profile.achievements.length" class="card">
          <h2>Achievements</h2>
          <ul class="achievements">
            <li v-for="item in profile.achievements" :key="item.name">
              <span class="badge"><img :src="item.image" alt="" width="72" height="72" loading="lazy"><b v-if="item.times > 1"><span class="sr-only">Earned at level </span>x{{ item.times }}</b></span>
              {{ item.name }}
            </li>
          </ul>
        </section>

        <section class="card year">
          <h2>{{ plural(profile.year.count, 'contribution') }} in the past year</h2>
          <div ref="calendar" class="scroll" tabindex="0" role="img" :aria-label="`Calendar of contributions. Active on ${active} of ${profile.days.length} days. The totals by month are listed below.`">
            <div class="calendar" @mouseleave="day = undefined">
              <span v-for="label in monthLabels" :key="label.column" class="month" :style="{ gridColumn: `${label.column} / span 3` }">{{ label.name }}</span>
              <span v-for="row in [1, 3, 5]" :key="row" class="weekday" :style="{ gridRow: row + 2 }">{{ weekdays[row] }}</span>
              <i
                v-for="cell in cells" :key="cell.date" :data-level="cell.level" :style="{ gridRow: cell.row, gridColumn: cell.column }"
                @mouseenter="day = cell" @click="day = cell"
              />
            </div>
          </div>
          <div class="legend">
            <p><strong>{{ shownDay.count }}</strong> {{ shownDay.count === 1 ? 'contribution' : 'contributions' }} on {{ weekdays[weekday(shownDay.date)] }}, {{ show(shownDay.date, 'full') }}</p>
            <p class="scale" aria-hidden="true">Less <i v-for="level in 5" :key="level" :data-level="level - 1" /> More</p>
          </div>
        </section>

        <section v-if="ranking?.nearby.length" class="card">
          <div class="chart-head">
            <h2>Ranked near {{ profile.name }}{{ ranking.country ? ` in ${ranking.country.name}` : '' }}</h2>
            <p>Contributions in the past year</p>
          </div>
          <ol class="nearby">
            <li v-for="person in ranking.nearby" :key="person.login">
              <a :href="`https://topcontributor.dev/users/${person.login}`" target="_blank" rel="noopener">
                <img :src="person.photo" alt="" width="40" height="40" loading="lazy">
                <span><strong>{{ person.name }}</strong> Rank {{ person.rank }} · {{ person.count.toLocaleString('en-US') }}<span class="sr-only"> contributions</span></span>
              </a>
            </li>
          </ol>
        </section>

        <div class="charts">
          <section v-for="chart in charts" :key="chart.title" class="card">
            <div class="chart-head">
              <h2>{{ chart.title }}</h2>
              <p aria-hidden="true">
                <template v-if="bar?.chart === chart.title">{{ bar.name }} <strong>{{ bar.count }}</strong></template>
                <template v-else-if="chart.top.count">Most in {{ chart.top.name }} <strong>{{ chart.top.count }}</strong></template>
              </p>
            </div>
            <ol class="bars" @mouseleave="bar = undefined">
              <li
                v-for="(item, i) in chart.bars" :key="item.label" :class="{ top: item === chart.top && item.count }"
                @mouseenter="bar = { chart: chart.title, name: item.name, count: item.count }" @click="bar = { chart: chart.title, name: item.name, count: item.count }"
              >
                <span class="sr-only">{{ item.name }}: {{ plural(item.count, 'contribution') }}</span>
                <span class="track" aria-hidden="true"><i :style="{ height: `${item.count / chart.scale * 100}%` }" /></span>
                <span class="tick" aria-hidden="true">{{ (chart.bars.length - 1 - i) % chart.every ? '' : item.tick }}</span>
              </li>
            </ol>
          </section>
        </div>
        <p class="note">Updated {{ show(today, 'full') }}, {{ profile.updated.slice(11, 16) }} UTC. Counts come from GitHub. Each period is today so far plus the days before it.<template v-if="ranking"> Ranks are among the {{ ranking.people }} people listed on <a :href="rankingPage" target="_blank" rel="noopener">TopContributor</a>.</template></p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dashboard {
  --card: #141419;
  --line: #26262f;
  --quiet: #a3a6b8;
  --bar: #56cfff;
  width: min(92%, 1080px);
  margin-inline: auto;
  padding-block: 44px 64px;
  color: var(--quiet);
  font-size: 14px;
}
h1, h2, p, ul, ol, dl, dd { margin: 0; }
ul, ol { padding: 0; list-style: none; }
h1, h2, strong { color: var(--ink); }
h2 { font-size: 16px; font-weight: 640; letter-spacing: -.01em; }
.back { min-height: 36px; margin-bottom: 12px; color: var(--quiet); }
.back:hover { color: white; }
.layout { display: grid; grid-template-columns: 280px minmax(0, 1fr); align-items: start; gap: 20px; }
.activity, .charts { display: grid; gap: 20px; min-width: 0; }
.charts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.card { min-width: 0; padding: 22px; border: 1px solid var(--line); border-radius: 22px; background: var(--card); }
.person, .year { background: radial-gradient(120% 90% at 100% 0, #18343a, transparent 60%), radial-gradient(90% 80% at 0 0, #14233a, transparent 65%), var(--card); }

.person img { display: block; border-radius: 50%; object-fit: cover; }
.verified { display: inline-block; width: .8em; height: .8em; vertical-align: -.08em; fill: #0866ff; stroke: #0866ff; }
.verified :deep(path:last-child) { fill: none; stroke: white; stroke-width: 2.6; }
h1 { margin-top: 18px; font-size: 24px; font-weight: 640; line-height: 1.2; letter-spacing: -.02em; overflow-wrap: anywhere; }
.bio { margin-top: 14px; color: var(--ink); line-height: 1.5; text-wrap: pretty; white-space: pre-line; overflow-wrap: anywhere; }
.visit { display: flex; min-height: 42px; margin-top: 18px; padding-inline: 14px; border-radius: 21px; color: #14141d; background: white; }
.visit:hover { background: #dedfe5; }
.visit.repository { margin-top: 8px; border: 1px solid #3a3a46; color: white; background: #1f1f26; }
.visit.repository:hover { background: #2c2c36; }
.facts { display: grid; gap: 11px; margin-top: 20px; padding-top: 20px; border-top: 1px solid var(--line); }
.facts li { display: flex; align-items: center; gap: 10px; }
.dot { flex: none; width: 7px; height: 7px; margin-inline: 4px; border-radius: 50%; background: #34d399; box-shadow: 0 0 8px #34d399; }
.dot.idle { background: #6b6e80; box-shadow: none; }

.trophy { color: #ffc84a; }
.facts a, .note a { display: inline; color: var(--ink); text-decoration: underline; text-decoration-color: #ffffff50; text-underline-offset: 3px; }
.facts a:hover, .note a:hover { text-decoration-color: currentColor; }
.achievements { display: flex; flex-wrap: wrap; gap: 16px 24px; margin-top: 16px; }
.achievements li { display: grid; justify-items: center; gap: 8px; width: 96px; color: var(--ink); font-size: 13px; line-height: 1.35; text-align: center; align-content: start; }
.badge { position: relative; }
.badge img { display: block; width: 72px; height: 72px; }
.badge b { position: absolute; right: -6px; bottom: 0; padding: 1px 8px; border-radius: 10px; color: #2a1505; background: #f0b48a; font-size: 12px; font-weight: 680; }

.stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1px; overflow: hidden; padding: 0; background: var(--line); }
.stats > div { padding: 18px 20px; background: #18181e; }
.stats strong { display: block; margin: 3px 0 7px; font-size: 24px; font-weight: 640; line-height: 1.2; letter-spacing: -.02em; }
.stats dd span { display: inline-block; margin-left: -4px; padding: 3px 10px; border-radius: 12px; color: #d7d9e4; background: #26262e; font-size: 12.5px; font-weight: 560; }

.scroll { margin-top: 18px; padding-bottom: 6px; overflow-x: auto; scrollbar-width: thin; scrollbar-color: #3b3b4d transparent; }
.calendar { display: grid; grid-template-columns: 34px; grid-auto-columns: minmax(9px, 1fr); grid-template-rows: 20px; gap: 0; min-width: 620px; font-size: 12px; }
.month { grid-row: 1; white-space: nowrap; }
.weekday { grid-column: 1; align-self: center; line-height: 1; }
/* The cell is the pointer target; the drawn square is a little smaller. */
.calendar i { aspect-ratio: 1; padding: 1px; }
.calendar i::before, .scale i { content: ''; display: block; height: 100%; border-radius: 3px; background: var(--level); }
.calendar i:hover::before { outline: 1.5px solid white; }
[data-level='0'] { --level: #24252c; }
[data-level='1'] { --level: #17406f; }
[data-level='2'] { --level: #1f77a8; }
[data-level='3'] { --level: #48b5e4; }
[data-level='4'] { --level: #b4efff; }
.legend { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px 16px; margin-top: 12px; padding-top: 14px; border-top: 1px solid var(--line); }
.scale { display: flex; align-items: center; gap: 3px; }
.scale i { width: 11px; height: 11px; }
.scale i:first-of-type { margin-left: 5px; }
.scale i:last-of-type { margin-right: 5px; }

.chart-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 10px; }
.chart-head h2 { overflow-wrap: anywhere; }
.chart-head p { font-size: 13px; text-align: right; }
.chart-head strong { margin-left: 4px; font-size: 15px; }
.bars { display: flex; margin-top: 18px; }
.bars li { position: relative; flex: 1; min-width: 0; }
.track { display: flex; align-items: flex-end; justify-content: center; height: 150px; border-bottom: 1px solid #3a3a46; }
.track i { width: min(24px, 100% - 3px); min-height: 2px; border-radius: 4px 4px 0 0; background: #2f6076; transition: background-color .15s; }
.top .track i { background: var(--bar); }
.bars li:hover .track i { background: #9be2ff; }
.tick { display: flex; justify-content: center; height: 18px; margin-top: 8px; font-size: 12px; line-height: 18px; white-space: nowrap; }
.nearby { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px 12px; margin: 12px -8px -8px; }
.nearby a { display: flex; align-items: center; justify-content: flex-start; gap: 12px; min-height: 56px; padding: 8px; border-radius: 14px; color: var(--quiet); font-size: 13px; line-height: 1.4; text-align: left; white-space: normal; }
.nearby a:hover { background: #1f1f26; }
.nearby img { flex: none; width: 40px; height: 40px; border-radius: 50%; object-fit: cover; }
.nearby a > span { min-width: 0; font-variant-numeric: tabular-nums; }
.nearby strong { display: block; font-size: 15px; font-weight: 620; overflow-wrap: anywhere; }
.note { font-size: 13px; text-align: center; text-wrap: balance; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

@media (max-width: 860px) {
  .layout { grid-template-columns: minmax(0, 1fr); }
  .dashboard { padding-top: 24px; }
}
@media (max-width: 560px) {
  .nearby { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; }
  .nearby a { gap: 10px; }
  .nearby img { width: 36px; height: 36px; }
  .nearby strong { font-size: 14px; }
  .stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .stats > div { padding: 15px 16px; }
  .charts { grid-template-columns: minmax(0, 1fr); }
  .card:not(.stats) { padding: 18px; }
}
@media (max-width: 360px) {
  .nearby { grid-template-columns: minmax(0, 1fr); }
}
</style>
