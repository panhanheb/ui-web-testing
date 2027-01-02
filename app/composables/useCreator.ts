/** What the admin page saved, or nothing. Filled by app/plugins/content.ts. */
export const useSavedContent = () => useState<SiteContent | null>('content', () => null)

/** Approved people who asked to join the team. */
export const useJoined = () => useState<Joined[]>('joined', () => [])

/** The content of the site, in the form the pages use. Call it in setup. */
export function useCreator() {
  const content = withJoined(useSavedContent().value ?? defaultContent, useJoined().value)
  const names = githubNames(content)
  const accounts = Object.keys(names)
  return {
    ...content,
    work: { heading: headings.work, entries: content.work },
    team: {
      heading: headings.team,
      entries: content.team.map(({ links, ...member }) => ({
        ...member, socials: socialNames.flatMap(label => links[label] ? [{ label, url: links[label] }] : []),
      })),
    },
    services: { heading: headings.services, entries: content.services },
    tools: { heading: headings.tools, columns: headings.columns, rows: content.skills.map(({ area, list }) => [area, list]) },
    accounts,
    /** Whose each account is. */
    names,
    /** The page on this site for the owner of a GitHub link, or the link itself for other accounts. */
    githubPage(url: string) {
      const user = accounts.find(name => url === `https://github.com/${name}` || url.startsWith(`https://github.com/${name}/`))
      return user ? `/github/${user}` : url
    },
  }
}
