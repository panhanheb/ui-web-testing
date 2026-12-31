interface Release { latest: { version: string } }
interface Score { grantedPoints: number | null, maxPoints: number | null, tags?: string[] }

const options = { headers: { 'user-agent': 'portfolio-site' }, timeout: 4000, retry: 0 }
const platforms = { android: 'Android', ios: 'iOS', macos: 'macOS', web: 'Web', windows: 'Windows', linux: 'Linux' }

/** Current versions and scores by package name. The page leaves out what pub.dev does not answer. */
export default defineCachedEventHandler(async () => Object.fromEntries(await Promise.all(teamPackages.map(async ({ name }) => {
  const url = `https://pub.dev/api/packages/${name}`
  const [release, score] = await Promise.all([
    $fetch<Release>(url, options).catch(() => undefined),
    $fetch<Score>(`${url}/score`, options).catch(() => undefined),
  ])
  return [name, {
    version: release?.latest.version,
    points: score?.grantedPoints ?? undefined,
    maxPoints: score?.maxPoints ?? undefined,
    platforms: Object.entries(platforms).filter(([id]) => score?.tags?.includes(`platform:${id}`)).map(([, label]) => label),
  }] as const
}))), { name: 'team-packages', getKey: () => 'latest', maxAge: 3600, swr: true })
