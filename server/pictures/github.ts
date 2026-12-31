import { githubCalendar, githubRank, githubStats, plural, showDate } from '#shared/utils/githubStats'
import { siteUrl } from '#shared/utils/site'
import { box, draw, ink, picture, readPhoto, verified } from './draw'

// The same colors as GithubDashboard.vue.
const levels = ['#24252c', '#17406f', '#1f77a8', '#48b5e4', '#b4efff']
const line = '#26262f'
const card = { background: '#141419', border: `1px solid ${line}`, borderRadius: 28 }
const glow = { ...card, backgroundImage: 'linear-gradient(215deg, #18343a, rgba(20,20,25,0) 45%), linear-gradient(145deg, #14233a, rgba(20,20,25,0) 45%)' }

type Profile = Parameters<typeof githubStats>[0] & { days: { date: string, count: number, level: number }[], followers: number | null }

/** The link picture of a GitHub page. */
export async function drawGithubCard(profile: Profile) {
  const photo = await readPhoto(profile.user, 240)
  const { cells, weeks, months } = githubCalendar(profile.days)
  const active = cells.filter(cell => cell.count).length
  const rank = githubRank(profile)
  const step = 754 / weeks

  const person = box({ ...glow, flexDirection: 'column', width: 316, padding: '28px 24px' },
    photo && picture(photo, 128, { borderRadius: 64 }),
    box({ alignItems: 'center', flexWrap: 'wrap', marginTop: 22, color: ink, fontSize: 30, fontWeight: 600, lineHeight: 1.2, letterSpacing: -0.6 },
      box({ marginRight: 8, maxWidth: 264, wordBreak: 'break-word' }, profile.name), picture(verified, 26)),
    box({ marginTop: 6, fontSize: 21 }, `@${profile.user}`),
    box({ flexDirection: 'column', gap: 10, marginTop: 22, paddingTop: 22, borderTop: `1px solid ${line}`, fontSize: 20 },
      rank && box({ color: '#ffc84a' }, rank),
      profile.followers !== null && box({}, plural(profile.followers, 'follower')),
      box({}, `Joined ${showDate(profile.joined, 'month')}`)),
    box({ marginTop: 'auto', color: ink, fontSize: 20, fontWeight: 600 }, new URL(siteUrl).host),
  )
  const numbers = box({ ...card, flexWrap: 'wrap', overflow: 'hidden' }, ...githubStats(profile).map((stat, i) =>
    box({
      flexDirection: 'column', alignItems: 'flex-start', width: 267, height: 146, padding: '20px 24px',
      ...(i % 3 && { borderLeft: `1px solid ${line}` }), ...(i > 2 && { borderTop: `1px solid ${line}` }),
    },
    box({ fontSize: 18 }, stat.label),
    box({ color: ink, fontSize: 34, fontWeight: 600, lineHeight: 1.25, letterSpacing: -0.6 }, stat.value),
    box({ marginTop: 6, marginLeft: -4, padding: '3px 12px', borderRadius: 14, color: '#d7d9e4', background: '#26262e', fontSize: 16 }, stat.note))))
  const calendar = box({ ...glow, flexDirection: 'column', flexGrow: 1, padding: '20px 24px' },
    box({ color: ink, fontSize: 23, fontWeight: 600 }, `${plural(profile.year.count, 'contribution')} in the past year`),
    box({ position: 'relative', height: 24, marginTop: 10, fontSize: 16 },
      ...months.map(({ name, column }) => box({ position: 'absolute', left: column * step }, name))),
    box({ position: 'relative', height: step * 7 },
      ...cells.map(({ row, column, level }) => box({
        position: 'absolute', left: column * step, top: row * step, width: step - 2.4, height: step - 2.4, borderRadius: 3, background: levels[level] ?? levels[0]!,
      }))),
    box({ alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', fontSize: 17 },
      box({}, `Active ${active} of the last ${profile.days.length} days`),
      box({ alignItems: 'center', gap: 4 }, box({ marginRight: 4 }, 'Less'),
        ...levels.map(background => box({ width: 13, height: 13, borderRadius: 3, background })), box({ marginLeft: 4 }, 'More'))),
  )

  return draw({ padding: 30, gap: 20 }, person, box({ flexDirection: 'column', gap: 20, width: 804 }, numbers, calendar))
}
