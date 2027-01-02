import type { H3Event } from 'h3'

interface Release { latest: { version: string, published: string, pubspec: { repository?: string, environment?: { flutter?: string } } } }
interface Metrics {
  score?: { grantedPoints: number | null, maxPoints: number | null, downloadCount30Days?: number | null, tags?: string[] }
  scorecard?: { panaReport?: { report?: { sections?: { id: string, grantedPoints: number, maxPoints: number }[] } } }
}

const options = { headers: { 'user-agent': 'portfolio-site' }, timeout: 4000, retry: 0 }
const platforms = { android: 'Android', ios: 'iOS', web: 'Web', macos: 'macOS', windows: 'Windows', linux: 'Linux' }

/** The packages on the admin page, or the ones in shared/utils/packages.ts. */
const packageNames = async (event: H3Event) => ((await readSavedContent(event))?.packages ?? teamPackages).map(({ name }) => name)

/** Current details by package name. The page leaves out what pub.dev does not answer. */
export default defineCachedEventHandler(async event => Object.fromEntries(await Promise.all((await packageNames(event)).map(async (name) => {
  const url = `https://pub.dev/api/packages/${name}`
  const [release, metrics] = await Promise.all([
    $fetch<Release>(url, options).catch(() => undefined),
    $fetch<Metrics>(`${url}/metrics`, options).catch(() => undefined),
  ])
  const score = metrics?.score
  return [name, {
    version: release?.latest.version,
    published: release?.latest.published,
    repository: release?.latest.pubspec.repository,
    flutter: release?.latest.pubspec.environment?.flutter?.match(/\d+\.\d+/)?.[0],
    points: score?.grantedPoints ?? undefined,
    maxPoints: score?.maxPoints ?? undefined,
    downloads: score?.downloadCount30Days ?? undefined,
    checks: metrics?.scorecard?.panaReport?.report?.sections?.map(({ id, grantedPoints, maxPoints }) => ({ id, points: grantedPoints, max: maxPoints })) ?? [],
    license: score?.tags?.find(tag => /^license:(?!fsf|osi)/.test(tag))?.slice(8).toUpperCase(),
    platforms: Object.entries(platforms).filter(([id]) => score?.tags?.includes(`platform:${id}`)).map(([, label]) => label),
  }] as const
}))), { name: 'team-packages', getKey: async event => `v4-${(await packageNames(event)).join('-')}`, maxAge: 3600, swr: true })
