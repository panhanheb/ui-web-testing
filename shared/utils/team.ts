import { githubAccounts, githubUsers } from './githubUsers'

/** A member's part of an address: "Im Vannet" is im-vannet in /team/im-vannet. */
export const teamId = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-')

/** The team in Nheb-Panha.md, for the link pictures. The pages read the same section in app/utils/profile.ts. */
export function readTeam(markdown: string) {
  const section = markdown.split(/^## /m).find(part => part.startsWith('Team')) ?? ''
  return Array.from(section.matchAll(/^- \*\*(.+?)\*\*(?: — ([^_\r\n]+))?(.*)$/gm), ([, name = '', role = '', links = '']) => ({
    id: teamId(name), name, role: role.trim(),
    github: links.match(/https:\/\/github\.com\/([\w-]+)/)?.[1] ?? githubUsers.find(user => githubAccounts[user]!.name === name),
  }))
}
