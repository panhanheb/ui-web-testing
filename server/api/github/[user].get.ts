interface Account {
  name: string | null
  bio: string | null
  company: string | null
  location: string | null
  followers: number
  public_repos: number
  created_at: string
}
interface Ranking {
  country: string | null
  country_rank: number | null
  country_tracked: number
  tracked: number
  periods: { period: string, count: number, rank: number | null }[]
  nearby: { users: { login: string, name: string | null, avatar_url: string, count: number, rank: number }[] }
}
interface Day { date: string, count: number, level: number }

const headers = { 'user-agent': 'portfolio-site' }
const dayMs = 86_400_000
const isoDay = (time: number) => new Date(time).toISOString().slice(0, 10)

/** GitHub's public calendar for one year. It needs no token. */
async function readYear(user: string, year: number) {
  const html = await $fetch<string>(`https://github.com/users/${user}/contributions`, {
    query: { from: `${year}-01-01`, to: `${year}-12-31` }, headers, responseType: 'text', timeout: 15_000, retry: 2, retryDelay: 400,
  })
  const counts = new Map(Array.from(
    html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions?/g),
    ([, id = '', count = '']) => [id, count === 'No' ? 0 : Number(count.replaceAll(',', ''))],
  ))
  return Array.from(html.matchAll(/<td[^>]*\bdata-date="[^>]*>/g), ([cell]): Day => {
    const read = (name: string) => cell.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] ?? ''
    return { date: read('data-date'), count: counts.get(read('id')) ?? 0, level: Number(read('data-level')) }
  }).filter(day => day.date.startsWith(`${year}-`))
}

/** GitHub allows 60 profile lookups an hour for each network without a token, so keep them longer than the calendar. */
const readAccount = defineCachedFunction((user: string, token: string) => $fetch<Account>(`https://api.github.com/users/${user}`, {
  headers: token ? { ...headers, authorization: `Bearer ${token}` } : headers, timeout: 15_000,
}), { name: 'github-account', maxAge: 3600, getKey: (user: string) => user })

const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': '\'' }

/** The first paragraph with words in a profile README, for people who left their GitHub bio empty. */
const readIntro = defineCachedFunction(async (user: string, token: string) => {
  const html = await $fetch<string>(`https://api.github.com/repos/${user}/${user}/readme`, {
    headers: { ...headers, accept: 'application/vnd.github.html', ...(token && { authorization: `Bearer ${token}` }) },
    responseType: 'text', timeout: 15_000,
  })
  return Array.from(html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g), ([, paragraph = '']) => paragraph
    .replace(/\s+/g, ' ').replace(/<br[^>]*>\s*/g, '\n').replace(/<[^>]*>/g, '')
    .replace(/&(amp|lt|gt|quot|#39);/g, (_, name: string) => entities[name]!).trim(),
  ).find(text => /\p{L}{2}/u.test(text)) ?? null
}, { name: 'github-intro', maxAge: 3600, getKey: (user: string) => user })

/** The first year on someone's GitHub page, for people whose join date GitHub refuses to look up. It needs no token. */
const readFirstYear = defineCachedFunction(async (user: string) => {
  const html = await $fetch<string>(`https://github.com/${user}`, {
    query: { action: 'show', controller: 'profiles', tab: 'contributions' },
    headers: { ...headers, 'x-requested-with': 'XMLHttpRequest' }, responseType: 'text', timeout: 15_000,
  })
  const years = Array.from(html.matchAll(/id="year-link-(\d{4})"/g), ([, year]) => Number(year))
  if (!years.length) throw new Error('No years found')
  // Commits can carry an older date than GitHub itself, which opened in 2008.
  return String(Math.max(2008, Math.min(...years)))
}, { name: 'github-first-year', maxAge: 86_400, getKey: (user: string) => user })

const missing = (error: { statusCode?: number }) => {
  if (error.statusCode === 404) return null
  throw error
}

/** The badges on the profile. GitHub answers 404 for people without any. */
const readAchievements = defineCachedFunction(async (user: string) => {
  const html = await $fetch<string>(`https://github.com/${user}`, {
    query: { tab: 'achievements' }, headers, responseType: 'text', timeout: 15_000,
  }).catch(missing)
  return Array.from(
    (html ?? '').matchAll(/<summary[^>]*class="achievement-card[\s\S]*?<img src="(https:\/\/github\.githubassets\.com\/[^"]+)"[\s\S]*?<h3[^>]*>([^<]+)<\/h3>([\s\S]*?)<\/summary>/g),
    ([, image = '', name = '', rest = '']) => ({ name: name.trim(), image, times: Number(rest.match(/>x(\d+)</)?.[1] ?? 1) }),
  )
}, { name: 'github-achievements', maxAge: 3600, getKey: (user: string) => user })

/** Ranks on topcontributor.dev, a public leaderboard. Null for people who are not on it. */
const readRanking = defineCachedFunction(async (user: string) => {
  const found = await $fetch<Ranking>(`https://topcontributor.dev/api/users/${user}`, { headers, timeout: 15_000 }).catch(missing)
  if (!found) return null
  const rank = (period: string) => found.periods.find(item => item.period === period)?.rank ?? null
  return {
    people: found.tracked,
    /** Contributions in the past year as the leaderboard counted them, to match the people nearby. */
    count: found.periods.find(item => item.period === '1y')?.count ?? 0,
    nearby: found.nearby.users.map(({ login, name, avatar_url, count, rank }) => ({ login, name: name?.trim() || login, photo: avatar_url, count, rank })),
    day: rank('24h'), week: rank('7d'), month: rank('1m'), year: rank('1y'), total: rank('total'),
    country: found.country && found.country_rank
      ? { name: new Intl.DisplayNames(['en'], { type: 'region' }).of(found.country) ?? found.country, rank: found.country_rank, people: found.country_tracked }
      : null,
  }
}, { name: 'topcontributor-nearby', maxAge: 3600, getKey: (user: string) => user })

export default defineCachedEventHandler(async (event) => {
  const [team, joined] = await Promise.all([readTeamAccounts(event), listJoined(event)])
  const names = { ...Object.fromEntries(joined.map(({ user, name }) => [user, name])), ...team }
  const user = Object.keys(names).find(name => name === getRouterParam(event, 'user'))
  if (!user) throw createError({ statusCode: 404, statusMessage: 'Unknown account' })

  const { githubToken } = useRuntimeConfig(event)
  const now = Date.now()
  const today = isoDay(now)
  const thisYear = Number(today.slice(0, 4))
  try {
    // The calendar has no such limit, so the page still works without the profile.
    const account = await readAccount(user, githubToken).catch((error: Error) => {
      console.warn(`GitHub profile for ${user}:`, error.message)
    })
    const bio = account && (account.bio || await readIntro(user, githubToken).catch((error: Error) => {
      console.warn(`GitHub README for ${user}:`, error.message)
    }))
    const [achievements, ranking] = await Promise.all([
      readAchievements(user).catch((error: Error) => {
        console.warn(`GitHub achievements for ${user}:`, error.message)
        return []
      }),
      readRanking(user).catch((error: Error) => {
        console.warn(`Ranking for ${user}:`, error.message)
        return null
      }),
    ])
    const joined = account?.created_at.slice(0, 10) ?? githubAccounts[user]?.joined ?? await readFirstYear(user)
    const firstYear = Number(joined.slice(0, 4))
    const calendars = await Promise.all(Array.from({ length: thisYear - firstYear + 1 }, (_, i) => readYear(user, firstYear + i)))
    const days = calendars.flat().filter(day => day.date <= today).sort((a, b) => a.date.localeCompare(b.date))
    // An empty calendar means GitHub changed its page, not that nobody worked.
    if (!days.length) throw new Error('No calendar found')

    const sum = (list: Day[]) => list.reduce((total, day) => total + day.count, 0)
    /** Today so far plus the given number of days before it. */
    const period = (before: number) => {
      const from = isoDay(now - before * dayMs)
      return { from, count: sum(days.filter(day => day.date >= from)) }
    }
    let streak = 0
    // A day that has no contributions yet does not end the streak.
    for (let i = days.length - (days.at(-1)?.count ? 1 : 2); i >= 0 && days[i]!.count; i--) streak++

    const yearAgo = isoDay(now - 365 * dayMs)
    return {
      user,
      name: account?.name ?? names[user]!,
      bio: bio ?? null,
      company: account?.company ?? null,
      location: account?.location ?? null,
      followers: account?.followers ?? null,
      repositories: account?.public_repos ?? null,
      achievements,
      ranking,
      joined,
      updated: new Date(now).toISOString(),
      day: period(1), week: period(7), month: period(30), year: period(365),
      total: sum(days),
      streak,
      days: days.filter(day => day.date >= yearAgo),
      years: calendars.map((list, i) => ({ label: String(firstYear + i), count: sum(list.filter(day => day.date <= today)) })),
      months: Array.from({ length: 13 }, (_, i) => {
        const month = new Date(Date.UTC(thisYear, Number(today.slice(5, 7)) - 13 + i, 1)).toISOString().slice(0, 7)
        return { label: month, count: sum(days.filter(day => day.date.startsWith(month))) }
      }),
    }
  } catch (error) {
    console.error(`GitHub data for ${user}:`, (error as Error).message)
    throw createError({ statusCode: 502, statusMessage: 'GitHub did not answer' })
  }
}, { maxAge: 600, getKey: event => `${getRouterParam(event, 'user')}-v6` })
