import markdown from '~~/Nheb-Panha.md?raw'

// Keep profile copy editable in Markdown. Render text and links through Vue.
const [intro = '', work, team, services, tools, skills] = markdown.trim().split(/^## /m)
const [name = '', subtitle = '', bio = ''] = intro.trim().split(/\r?\n\s*\r?\n/)
const [role, location] = subtitle.replaceAll('**', '').split(' · ')

function section(text = '') {
  const [title = '', ...body] = text.trim().split(/\r?\n/)
  const [number, heading] = title.split('. ')
  return { number, heading, body: body.join('\n').trim() }
}

function list(text?: string) {
  const { number, heading, body } = section(text)
  const entries = Array.from(body.matchAll(/^- \*\*(.+?)\*\*(?: — (.+))?$/gm), ([, title, text]) => {
    const [description, owner] = text?.split(/ _by (.+)_$/) ?? []
    const link = title?.match(/^\[(.+?)\]\((https:\/\/github\.com\/[^)]+)\)$/)
    return { label: link?.[1] ?? title, url: link?.[2], description, owner }
  })
  return { number, heading, entries, intro: body.startsWith('- ') ? '' : body.split('\n\n')[0] }
}

const toolsSection = section(tools)
const [columns, , ...rows] = toolsSection.body.split('\n')
  .map(row => row.slice(1, -1).split('|').map(cell => cell.trim()))

export const creator = {
  name: name.replace(/^# /, ''),
  role,
  location,
  bio,
  work: list(work),
  team: list(team),
  services: list(services),
  tools: { ...toolsSection, columns, rows },
  skills: list(skills),
}
