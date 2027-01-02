import { siteUrl } from './site'

/** What visitors send: agent skills, pub.dev packages, packages or GitHub profiles to verify, and people who want to join the team. An admin approves each one before it is on the site. */
export const requestStatuses = ['waiting', 'approved', 'rejected'] as const
export type RequestStatus = typeof requestStatuses[number]
/** `profile` and `verify-package` ask for the blue tick. */
export const requestKinds = ['skill', 'package', 'verify-package', 'profile', 'join'] as const
export type RequestKind = typeof requestKinds[number]
/** What people put on their GitHub profile to show that it is theirs. */
export const proofLink = new URL(siteUrl).host

/** What everyone can see of an approved request. */
export interface SharedItem {
  id: number
  kind: RequestKind
  name: string
  /** The description. For someone who joins the team, their role. */
  summary: string
  /** The GitHub repository of a skill. Empty for the others. */
  repository: string
  /** Where SKILL.md is in the repository, empty for the top folder. For a package, its name again. For a person, the GitHub username. */
  folder: string
  /** The address for the install command, when the repository name is not enough. */
  source: string
}
/** What only the admin sees as well. */
export interface SiteRequest extends SharedItem {
  sender: string
  note: string
  /** What the server found out about the owner. Empty for a skill or package. */
  proof: string
  confirmed: boolean
  status: RequestStatus
  sentAt: string
}

// Visitors paste the install command into a terminal, so only plain names and paths may enter it.
export const isSkillName = (name: string) => /^[a-z0-9][\w.-]{0,63}$/i.test(name)
export const isSkillFolder = (folder: string) =>
  folder.length <= 200 && (!folder || folder.split('/').every(part => /^[\w.-]+$/.test(part) && !/^\.+$/.test(part)))
/** The Skills CLI only looks in these folders by itself. */
export const inSkillsFolder = (folder: string) => !folder || /(^|\/)skills\//.test(folder)

/** HEAD is always the main branch of the repository itself, never someone's copy of it. */
export const skillFileUrl = ({ repository, folder }: Pick<SharedItem, 'repository' | 'folder'>) =>
  `https://github.com/${repository}/blob/HEAD/${folder ? `${folder}/` : ''}SKILL.md`

/** Where to read about a request before approving or installing it. */
export const requestUrl = (item: Pick<SharedItem, 'kind' | 'name' | 'repository' | 'folder'>) =>
  item.kind === 'skill' ? skillFileUrl(item) : item.kind === 'profile' || item.kind === 'join' ? `https://github.com/${item.folder}` : `https://pub.dev/packages/${item.name}`

/** Accepts a GitHub username, with or without @, or the link of a profile. */
export function parseProfile(input: string) {
  const user = input.trim().replace(/^(?:https?:\/\/)?(?:www\.)?github\.com\//i, '').replace(/^@/, '').replace(/\/?(?:[?#].*)?$/, '')
  return /^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(user) ? user : undefined
}

/** Accepts the name of a package, or its link on pub.dev. */
export function parsePackage(input: string) {
  const name = input.trim().replace(/^(?:https?:\/\/)?(?:www\.)?pub\.dev\/packages\//i, '').replace(/[/?#].*$/, '')
  return /^[a-z_][a-z0-9_]{0,63}$/.test(name) ? name : undefined
}

/** Accepts owner/repo, or any github.com link to a repository. */
export function parseRepository(input: string) {
  const path = input.trim().replace(/^(?:https?:\/\/)?(?:www\.)?github\.com\//i, '')
  const [, owner, name] = path.match(/^([a-z\d][a-z\d-]{0,38})\/([\w.-]{1,100}?)(?:\.git)?(?:[/?#].*)?$/i) ?? []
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
