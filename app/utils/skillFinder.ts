export interface FoundSkills {
  repository: string
  skills: { name: string, summary: string, folder: string }[]
  /** Folders whose SKILL.md has not been read yet. */
  remaining: string[]
}
const pageSize = 12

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

/** Finds the folders with a SKILL.md, then reads the first skills. */
export async function findSkills(name: string, signal: AbortSignal): Promise<FoundSkills> {
  const { full_name: repository, default_branch: branch } = await github(name, signal)
  const files = await github(`${repository}/git/trees/${encodeURIComponent(branch)}?recursive=1`, signal)
  const remaining = (files.tree as { path: string, type: string }[])
    .filter(file => file.type === 'blob' && /(^|\/)SKILL\.md$/.test(file.path))
    .map(file => file.path.replace(/\/?SKILL\.md$/, ''))
    .filter(isSkillFolder)
    // Skills in a skills folder come first. They win when a repository has copies.
    .sort((a, b) => Number(inSkillsFolder(b)) - Number(inSkillsFolder(a)))
  return readMoreSkills({ repository, skills: [], remaining }, signal)
}

/** Reads on until there is at least one more skill, and returns the longer list. */
export async function readMoreSkills(found: FoundSkills, signal: AbortSignal): Promise<FoundSkills> {
  const skills = [...found.skills]
  let { remaining } = found
  while (remaining.length && skills.length === found.skills.length) {
    const read = await Promise.all(remaining.slice(0, pageSize).map(async (folder) => {
      const response = await fetch(`https://raw.githubusercontent.com/${found.repository}/HEAD/${folder ? `${folder}/` : ''}SKILL.md`, { signal })
        .catch((error) => { if (signal.aborted) throw error })
      if (!response?.ok) return
      const { name, description } = parseSkill(await response.text())
      // The CLI skips skills without a name and description.
      if (isSkillName(name) && description) return { name, summary: description, folder }
    }))
    for (const skill of read) if (skill && !skills.some(({ name }) => name === skill.name)) skills.push(skill)
    remaining = remaining.slice(pageSize)
  }
  return { ...found, skills, remaining }
}
