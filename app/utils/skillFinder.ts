export interface FoundRepository {
  name: string
  url: string
  description: string
  avatar: string
  language: string
  stars: number
}
export interface FoundSkills {
  repository: FoundRepository
  library: SkillLibrary
  /** Folders whose SKILL.md has not been read yet. */
  remaining: string[]
  branch: string
  /** GitHub shortens the file list of very large repositories. */
  partial: boolean
}
type Skill = SkillLibrary['skills'][number]

const pageSize = 12
// Visitors paste the command into a terminal, so only plain names and paths may enter it.
const safeName = /^[a-z0-9][\w.-]*$/i
const safePath = /^[\w./-]*$/

/** Accepts owner/repo, or any github.com link to a repository. */
export function parseRepository(input: string) {
  const path = input.trim().replace(/^(?:https?:\/\/)?(?:www\.)?github\.com\//i, '')
  const [, owner, name] = path.match(/^([a-z\d][a-z\d-]*)\/([\w.-]+?)(?:\.git)?(?:[/?#].*)?$/i) ?? []
  return owner && name && !/^\.+$/.test(name) ? `${owner}/${name}` : undefined
}

/** Reads the name and description from the block at the top of a SKILL.md. */
export function parseSkill(text: string) {
  const lines = text.replace(/^\uFEFF/, '').match(/^---\s*\r?\n([\s\S]*?)\r?\n---/)?.[1]?.split(/\r?\n/) ?? []
  function field(key: string) {
    const start = lines.findIndex(line => line.startsWith(`${key}:`))
    if (start < 0) return ''
    const parts = [lines[start]!.slice(key.length + 1).trim().replace(/^[>|][+-]?\d?$/, '')]
    // Longer values continue on indented lines.
    for (const line of lines.slice(start + 1)) {
      if (line && !/^\s/.test(line)) break
      parts.push(line.trim())
    }
    return parts.join(' ').trim().replace(/^(["'])([\s\S]*)\1$/, '$2').replace(/\s+/g, ' ')
  }
  return { name: field('name'), description: field('description') }
}

async function github(path: string, signal: AbortSignal) {
  let response: Response
  try {
    response = await fetch(`https://api.github.com/repos/${path}`, { signal })
  } catch (error) {
    if (signal.aborted) throw error
    throw new Error('Could not reach GitHub. Check your connection and try again.')
  }
  if (response.status === 404) throw new Error('No public repository has that name. Check the spelling, or make the repository public.')
  if (response.status === 403 || response.status === 429) throw new Error('GitHub limits how many lookups you can make. Try again in an hour.')
  // An empty repository has no file list.
  if (response.status === 409) return { tree: [] }
  if (!response.ok) throw new Error('GitHub did not answer as expected. Try again in a moment.')
  return response.json()
}

export async function findRepository(name: string, signal: AbortSignal): Promise<FoundSkills> {
  const data = await github(name, signal)
  const branch: string = data.default_branch
  const files = await github(`${data.full_name}/git/trees/${encodeURIComponent(branch)}?recursive=1`, signal)
  const folders = (files.tree as { path: string, type: string }[])
    .filter(file => file.type === 'blob' && /(^|\/)SKILL\.md$/.test(file.path))
    .map(file => file.path.slice(0, -'/SKILL.md'.length))
    .filter(folder => safePath.test(folder))
    // Skills in a skills folder come first. They win when a repository has copies.
    .sort((a, b) => Number(inSkillsFolder(b)) - Number(inSkillsFolder(a)))
  return {
    repository: {
      name: data.full_name, url: data.html_url, description: data.description ?? '',
      avatar: data.owner.avatar_url, language: data.language ?? '', stars: data.stargazers_count,
    },
    library: { repository: data.full_name, folder: '', skills: [] },
    remaining: folders,
    branch,
    partial: !!files.truncated,
  }
}

function inSkillsFolder(folder: string) {
  return !folder || /(^|\/)skills\//.test(folder)
}

/** Reads the next page of skills and returns the updated result. */
export async function readSkills(found: FoundSkills, signal: AbortSignal): Promise<FoundSkills> {
  const { name } = found.repository
  const read = await Promise.all(found.remaining.slice(0, pageSize).map(async (folder): Promise<Skill | undefined> => {
    const path = folder ? `${folder}/SKILL.md` : 'SKILL.md'
    const response = await fetch(`https://raw.githubusercontent.com/${name}/${encodeURIComponent(found.branch)}/${path}`, { signal })
      .catch((error) => { if (signal.aborted) throw error })
    if (!response?.ok) return
    const skill = parseSkill(await response.text())
    // The CLI skips skills without a name and description.
    if (!safeName.test(skill.name) || !skill.description) return
    return {
      id: skill.name, title: skill.name, summary: skill.description,
      url: `https://github.com/${name}/blob/${encodeURIComponent(found.branch)}/${path}`,
      // The CLI only looks in skills folders, so give it the address of any other folder.
      source: inSkillsFolder(folder) || !safePath.test(found.branch) ? undefined : `https://github.com/${name}/tree/${found.branch}/${folder}`,
    }
  }))
  const skills = [...found.library.skills]
  for (const skill of read) if (skill && !skills.some(({ id }) => id === skill.id)) skills.push(skill)
  return { ...found, library: { ...found.library, skills }, remaining: found.remaining.slice(pageSize) }
}
