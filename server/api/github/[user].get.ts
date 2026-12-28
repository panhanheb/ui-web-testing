interface Account {
  name: string | null
  bio: string | null
  company: string | null
  location: string | null
  followers: number
  public_repos: number
  created_at: string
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

export default defineCachedEventHandler(async (event) => {
  const user = githubUsers.find(name => name === getRouterParam(event, 'user'))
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
    const known = githubAccounts[user]!
    const joined = account?.created_at.slice(0, 10) ?? known.joined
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
      name: account?.name ?? known.name,
      bio: account?.bio ?? null,
      company: account?.company ?? null,
      location: account?.location ?? null,
      followers: account?.followers ?? null,
      repositories: account?.public_repos ?? null,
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
}, { maxAge: 600, getKey: event => getRouterParam(event, 'user') ?? '' })
