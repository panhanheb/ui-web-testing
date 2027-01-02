/** Everything the admin page can change. The first version comes from Nheb-Panha.md, saved ones from the database. */
export const socialHosts = {
  GitHub: ['github.com'],
  Facebook: ['facebook.com'],
  X: ['x.com', 'twitter.com'],
  Telegram: ['t.me'],
} as const
export type SocialName = keyof typeof socialHosts
export const socialNames = Object.keys(socialHosts) as SocialName[]
export const serviceIconNames = ['phone', 'design', 'package', 'bot', 'tools', 'code'] as const
export type ServiceIcon = typeof serviceIconNames[number]

export interface SiteContent {
  name: string
  role: string
  location: string
  bio: string
  github: string
  telegram: string
  email: string
  work: { label: string, url: string, description: string, owner: string }[]
  team: { label: string, description: string, links: Record<SocialName, string> }[]
  services: { label: string, description: string, icon: ServiceIcon }[]
  skills: { area: string, list: string }[]
  packages: { name: string, owner: string, summary: string, install: string }[]
}
/** Where a problem is, such as team.2.label, and what to do about it. */
export type ContentErrors = Record<string, string>

/** A member's part of an address: "Im Vannet" is im-vannet in /team/im-vannet. */
export const teamId = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-')

/** Accounts with a page under /github, and whose they are. */
export function githubNames(content: Pick<SiteContent, 'name' | 'github' | 'team'>): Record<string, string> {
  const user = (url: string) => url.match(/^https:\/\/github\.com\/([\w-]+)\/?$/)?.[1]
  return Object.fromEntries([
    [user(content.github), content.name],
    ...content.team.map(member => [user(member.links.GitHub), member.label]),
  ].filter(([account]) => account))
}

/** Someone who asked to join the team and was approved. */
export interface Joined { name: string, role: string, user: string }

/** Adds the people who joined after the team from the admin page. Someone who is in both is shown once, as on the admin page. */
export function withJoined<T extends Pick<SiteContent, 'name' | 'github' | 'team'>>(content: T, joined: Joined[]): T {
  const known = new Set(Object.keys(githubNames(content)).map(user => user.toLowerCase()))
  const ids = new Set(content.team.map(member => teamId(member.label)))
  const added = joined.filter(({ user }) => !known.has(user.toLowerCase())).map(({ name, role, user }) => {
    // Two people can have the same name, but not the same address.
    const label = ids.has(teamId(name)) ? `${name} (${user})` : name
    ids.add(teamId(label))
    return { label, description: role, links: { GitHub: `https://github.com/${user}`, Facebook: '', X: '', Telegram: '' } }
  })
  return added.length ? { ...content, team: [...content.team, ...added] } : content
}

/** Cleans up what the admin page sends and lists what is wrong with it. Nothing else may reach the database. */
export function checkContent(input: unknown): { content: SiteContent, errors: ContentErrors } {
  const errors: ContentErrors = {}
  const record = (value: unknown) => (value && typeof value === 'object' && !Array.isArray(value) ? value : {}) as Record<string, unknown>
  const source = record(input)

  function text(path: string, value: unknown, max: number, required = true) {
    const clean = typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : ''
    if (required && !clean) errors[path] = 'Fill this in.'
    else if (clean.length > max) errors[path] = `Use at most ${max} characters. This has ${clean.length}.`
    return clean
  }
  function link(path: string, value: unknown, hosts?: readonly string[], required = false) {
    const clean = text(path, value, 300, required)
    if (!clean || errors[path]) return clean
    const url = URL.canParse(clean) ? new URL(clean) : undefined
    if (url?.protocol !== 'https:' || url.username || url.password) errors[path] = 'Use a full address that starts with https://'
    else if (hosts && !hosts.includes(url.hostname.replace(/^www\./, ''))) errors[path] = `Use an address on ${hosts.join(' or ')}.`
    return clean
  }
  function account(path: string, value: unknown, required = false) {
    const clean = link(path, value, socialHosts.GitHub, required).replace('https://www.', 'https://').replace(/\/$/, '')
    if (clean && !errors[path] && !/^https:\/\/github\.com\/[\w-]+$/.test(clean)) errors[path] = 'Use the address of a profile, such as https://github.com/name'
    return clean
  }
  function list<T>(key: keyof SiteContent, max: number, read: (item: Record<string, unknown>, path: string) => T, min = 1) {
    const items = Array.isArray(source[key]) ? source[key] : []
    if (items.length < min) errors[key] = 'Keep at least one here.'
    if (items.length > max) errors[key] = `Keep at most ${max} here.`
    return items.slice(0, max).map((item, i) => read(record(item), `${key}.${i}`))
  }
  function unique(key: string, field: string, values: string[]) {
    values.forEach((value, i) => {
      if (value && values.indexOf(value) !== i) errors[`${key}.${i}.${field}`] ??= 'Another one already has this name.'
    })
  }

  const team = list('team', 40, (item, path) => {
    const links = record(item.links)
    return {
      label: text(`${path}.label`, item.label, 60),
      description: text(`${path}.description`, item.description, 80, false),
      links: Object.fromEntries(socialNames.map(name => [name, name === 'GitHub'
        ? account(`${path}.links.GitHub`, links.GitHub)
        : link(`${path}.links.${name}`, links[name], socialHosts[name])])) as Record<SocialName, string>,
    }
  })
  team.forEach(({ label }, i) => {
    // The address of a profile is made of these letters.
    if (label && !/[a-z0-9]/i.test(label)) errors[`team.${i}.label`] = 'Use some Latin letters (a to z). The link to the profile is made from them.'
  })
  unique('team', 'label', team.map(({ label }) => teamId(label)))
  const names = team.map(member => member.label)
  function owner(path: string, value: unknown) {
    const clean = text(path, value, 60)
    if (clean && !names.includes(clean)) errors[path] = 'Pick someone from the team.'
    return clean
  }

  const content: SiteContent = {
    name: text('name', source.name, 60),
    role: text('role', source.role, 60),
    location: text('location', source.location, 60),
    bio: text('bio', source.bio, 300),
    github: account('github', source.github, true),
    telegram: text('telegram', source.telegram, 33, false).replace(/^@/, ''),
    email: text('email', source.email, 120, false),
    team,
    work: list('work', 30, (item, path) => ({
      label: text(`${path}.label`, item.label, 80),
      url: link(`${path}.url`, item.url).replace(/\/$/, ''),
      description: text(`${path}.description`, item.description, 400),
      owner: owner(`${path}.owner`, item.owner),
    })),
    services: list('services', 12, (item, path) => ({
      label: text(`${path}.label`, item.label, 60),
      description: text(`${path}.description`, item.description, 240),
      icon: serviceIconNames.find(icon => icon === item.icon) ?? 'code',
    })),
    skills: list('skills', 8, (item, path) => {
      const parts = text(`${path}.list`, item.list, 300).split(',').map(part => part.trim()).filter(Boolean)
      if (parts.length > 8) errors[`${path}.list`] = 'Use at most 8, so they fit on the layer.'
      return { area: text(`${path}.area`, item.area, 40), list: [...new Set(parts)].join(', ') }
    }),
    packages: list('packages', 12, (item, path) => {
      const name = text(`${path}.name`, item.name, 64)
      const install = text(`${path}.install`, item.install, 200, false)
      if (name && !/^[a-z_][a-z0-9_]*$/.test(name)) errors[`${path}.name`] = 'Use the name on pub.dev: small letters, numbers and _'
      if (install && !/^[a-z0-9_ ]+$/.test(install)) errors[`${path}.install`] = 'Use package names with spaces between them.'
      return { name, owner: owner(`${path}.owner`, item.owner), summary: text(`${path}.summary`, item.summary, 200), install }
    }, 0),
  }
  if (content.name && !names.includes(content.name)) errors.name = 'This name must also be in the team.'
  if (content.telegram && !/^[A-Za-z]\w{4,31}$/.test(content.telegram)) errors.telegram = 'Use the username only, such as panhanheb.'
  if (content.email && !/^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(content.email)) errors.email = 'This is not an email address.'
  unique('services', 'label', content.services.map(({ label }) => label))
  unique('skills', 'area', content.skills.map(({ area }) => area))
  unique('packages', 'name', content.packages.map(({ name }) => name))
  unique('work', 'label', content.work.map(({ label, owner }) => label && `${owner} ${label}`))
  return { content, errors }
}
