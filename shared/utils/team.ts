import { teamId } from './content'
import { githubAccounts, githubUsers } from './githubUsers'

/** The team in Nheb-Panha.md, for the link pictures. The pages read the same section in app/utils/profile.ts, until the admin page saves another one. */
export function readTeam(markdown: string) {
  const section = markdown.split(/^## /m).find(part => part.startsWith('Team')) ?? ''
  return Array.from(section.matchAll(/^- \*\*(.+?)\*\*(?: — ([^_\r\n]+))?(.*)$/gm), ([, name = '', role = '', links = '']) => ({
    id: teamId(name), name, role: role.trim(),
    github: links.match(/https:\/\/github\.com\/([\w-]+)/)?.[1] ?? githubUsers.find(user => githubAccounts[user]!.name === name),
  }))
}
