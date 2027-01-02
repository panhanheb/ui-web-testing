import markdown from '~~/Nheb-Panha.md?raw'

// The content until something is saved on the admin page, and when the database does not answer.
const [intro = '', work, team, services, tools, skills] = markdown.trim().split(/^## /m)
const [role = '', location = '', bio = ''] = intro.trim().split(/\r?\n\s*\r?\n/)

function section(text = '') {
  const [heading = '', ...body] = text.trim().split(/\r?\n/)
  return { heading, body: body.join('\n').trim() }
}

function list(text?: string) {
  const { heading, body } = section(text)
  const entries = Array.from(body.matchAll(/^- \*\*(.+?)\*\*(?: — (.+))?$/gm), ([, title, text]) => {
    const [details, links = ''] = text?.split(/ _(\[.+\))_$/) ?? []
    const [description, owner] = details?.split(/ _by (.+)_$/) ?? []
    const socials = Array.from(
      links.matchAll(/\[(Facebook|X|Telegram|GitHub)\]\((https:\/\/(?:www\.)?(?:(?:facebook|x|twitter|github)\.com|t\.me)\/[^)\s]+)\)/g),
      ([, label = '', url = '']) => ({ label, url }),
    )
    const link = title?.match(/^\[(.+?)\]\((https:\/\/github\.com\/[^)]+)\)$/)
    return { label: link?.[1] ?? title, url: link?.[2], description, owner, socials }
  })
  return { heading, entries, intro: body.startsWith('- ') ? '' : body.split('\n\n')[0] }
}

const toolsSection = section(tools)
const [columns, , ...rows] = toolsSection.body.split('\n')
  .map(row => row.slice(1, -1).split('|').map(cell => cell.trim()))

/** The current profile picture of a GitHub account, from its link. */
export function githubPhoto(url: string | undefined, size: number) {
  const user = url?.match(/^https:\/\/(?:www\.)?github\.com\/([\w-]+)\/?$/)?.[1]
  return user && `https://github.com/${user}.png?size=${size}`
}

/** Public contact details for the footer. An empty one shows no button. */
const contact = {
  telegram: 'panhanheb', // username without the @
  email: 'nhebpanha78@gmail.com',
}
const parts = { work: list(work), team: list(team), services: list(services), skills: list(skills) }

/** Section titles are not on the admin page. */
export const headings = { work: parts.work.heading, team: parts.team.heading, services: parts.services.heading, tools: toolsSection.heading, columns }
/** The files of the /skills page, by name. */
export const ruleNames = parts.skills.entries.map(({ label = '' }) => label)

export const defaultContent: SiteContent = {
  name: 'Nheb Panha',
  github: 'https://github.com/panhanheb',
  ...contact,
  role: role.replace(/^# /, ''),
  location: location.replaceAll('**', ''),
  bio,
  work: parts.work.entries.map(({ label = '', url = '', description = '', owner = '' }) => ({ label, url, description, owner })),
  team: parts.team.entries.map(({ label = '', description = '', socials }) => ({
    label, description,
    links: Object.fromEntries(socialNames.map(name => [name, socials.find(social => social.label === name)?.url ?? ''])) as Record<SocialName, string>,
  })),
  services: parts.services.entries.map(({ label = '', description = '' }, i) => ({ label, description, icon: serviceIconNames[i] ?? 'code' })),
  skills: rows.map(([area = '', list = '']) => ({ area, list })),
  packages: teamPackages.map(({ name, owner, summary, install = '' }) => ({ name, owner, summary, install })),
}
