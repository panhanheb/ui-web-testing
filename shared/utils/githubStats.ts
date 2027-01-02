interface Period { from: string, count: number }
interface Profile {
  user: string
  name: string
  joined: string
  updated: string
  streak: number
  total: number
  day: Period
  week: Period
  month: Period
  year: Period
  ranking: {
    people: number
    day: number | null
    week: number | null
    month: number | null
    year: number | null
    total: number | null
    country: { name: string, rank: number, people: number } | null
  } | null
}

// Written out, because servers and browsers can shorten month names differently.
export const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function showDate(date: string, form: 'day' | 'full' | 'month' = 'day') {
  const [year, month, day] = date.split('-')
  if (!month) return date // only the year is known
  const name = monthNames[Number(month) - 1]
  return form === 'month' ? `${name} ${year}` : form === 'day' ? `${Number(day)} ${name}` : `${Number(day)} ${name} ${year}`
}

export const plural = (count: number, word: string) => `${count.toLocaleString('en-US')} ${word}${count === 1 ? '' : 's'}`

/** "Rank 38 of 48 in Cambodia", or the worldwide rank for people without a country. */
export function githubRank({ ranking }: Pick<Profile, 'ranking'>) {
  if (ranking?.country) return `Rank ${ranking.country.rank} of ${ranking.country.people} in ${ranking.country.name}`
  return ranking?.year ? `Rank ${ranking.year} of ${ranking.people}` : ''
}

/** The six numbers on the page and on its link picture. */
export function githubStats(profile: Profile) {
  const { ranking } = profile
  /** A rank when the person has one, otherwise the dates the number covers. */
  const rankOr = (period: 'day' | 'week' | 'month' | 'year' | 'total', dates: string) =>
    ranking?.[period] ? `Rank ${ranking[period]} of ${ranking.people}` : dates
  return [
    { label: '24h', value: profile.day.count.toLocaleString('en-US'), note: rankOr('day', `${showDate(profile.day.from)} – ${showDate(profile.updated.slice(0, 10))}`) },
    { label: '7 days', value: profile.week.count.toLocaleString('en-US'), note: rankOr('week', `Since ${showDate(profile.week.from)}`) },
    { label: '1 month', value: profile.month.count.toLocaleString('en-US'), note: rankOr('month', `Since ${showDate(profile.month.from)}`) },
    { label: '1 year', value: profile.year.count.toLocaleString('en-US'), note: rankOr('year', `Since ${showDate(profile.year.from, 'full')}`) },
    { label: 'Total', value: profile.total.toLocaleString('en-US'), note: rankOr('total', `Since ${showDate(profile.joined, 'month')}`) },
    { label: 'Current streak', value: plural(profile.streak, 'day'), note: 'Days in a row' },
  ]
}

/** The calendar: one column a week, starting on Sunday. Rows and columns count from 0. */
export function githubCalendar<Day extends { date: string }>(days: Day[]) {
  const offset = new Date(`${days[0]!.date}T00:00Z`).getUTCDay()
  const cells = days.map((day, i) => ({ ...day, row: (offset + i) % 7, column: Math.floor((offset + i) / 7) }))
  const starts = cells.filter((cell, i) => !i || cell.date.endsWith('-01')).map(({ date, column }) => ({ name: monthNames[Number(date.slice(5, 7)) - 1]!, column }))
  const last = cells.at(-1)!.column
  return { cells, weeks: last + 1, months: starts.filter(({ column }, i) => (starts[i + 1]?.column ?? last + 2) - column > 2) }
}

/** What a sent link says under its title. */
export function githubSummary(profile: Profile) {
  const rank = githubRank(profile)
  return `${profile.name} made ${plural(profile.year.count, 'GitHub contribution')} in the past year${rank && `, r${rank.slice(1)} on TopContributor`}. ${profile.total.toLocaleString('en-US')} in total since ${showDate(profile.joined, 'month')}.`
}
