import markdown from '~~/Nheb-Panha.md?raw'

// Keep profile copy editable in Markdown. Render text and links through Vue.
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
    const link = title?.match(/^\[(.+?)\]\((https:\/\/(?:github\.com|pub\.dev)\/[^)]+)\)$/)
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

/** The page on this site for the owner of a GitHub link, or the link itself for other accounts. */
export function githubPage(url: string) {
  const user = githubUsers.find(name => url === `https://github.com/${name}` || url.startsWith(`https://github.com/${name}/`))
  return user ? `/github/${user}` : url
}

/** Public contact details for the footer. An empty one shows no button. */
const contact = {
  telegram: 'panhanheb', // username without the @
  email: 'nhebpanha78@gmail.com',
}

export const creator = {
  name: 'Nheb Panha',
  github: 'https://github.com/panhanheb',
  contact,
  role: role.replace(/^# /, ''),
  location: location.replaceAll('**', ''),
  bio,
  work: list(work),
  team: list(team),
  services: list(services),
  tools: { ...toolsSection, columns, rows },
  skills: list(skills),
}
