const files = import.meta.glob<string>('../rules/*.md', { query: '?raw', import: 'default', eager: true })

/** The workflows in Nheb-Panha.md that have a rule file named after them. */
export const workflows = creator.skills.entries.flatMap(({ label = '' }) => {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const source = files[`../rules/${id}.md`]?.replaceAll('\r\n', '\n').trim()
  return source ? [{ id, source }] : []
})

export type MarkdownBlock =
  | { kind: 'h1', text: string } | { kind: 'h2', text: string } | { kind: 'p', text: string } | { kind: 'quote', text: string }
  | { kind: 'list', lines: string[] } | { kind: 'code', lines: string[], prose: boolean }

/** Read the small part of Markdown that the rule files use. */
export function markdownBlocks(source: string) {
  const blocks: MarkdownBlock[] = []
  let code: string[] | undefined
  let prose = false
  for (const line of source.split('\n')) {
    if (line.startsWith('```')) {
      if (code) blocks.push({ kind: 'code', lines: code, prose })
      else prose = line === '```md'
      code = code ? undefined : []
    } else if (code) code.push(line)
    else if (line.startsWith('- ')) {
      const last = blocks.at(-1)
      if (last?.kind === 'list') last.lines.push(line.slice(2))
      else blocks.push({ kind: 'list', lines: [line.slice(2)] })
    } else if (line.startsWith('## ')) blocks.push({ kind: 'h2', text: line.slice(3) })
    else if (line.startsWith('# ')) blocks.push({ kind: 'h1', text: line.slice(2) })
    else if (line.startsWith('> ')) blocks.push({ kind: 'quote', text: line.slice(2) })
    else if (line) blocks.push({ kind: 'p', text: line })
  }
  return blocks
}
