/** What the admin page saved, or nothing. Filled by app/plugins/content.ts. */
export const useSavedContent = () => useState<SiteContent | null>('content', () => null)

/** The content of the site, in the form the pages use. Call it in setup. */
export function useCreator() {
  const content = useSavedContent().value ?? defaultContent
  const accounts = Object.keys(githubNames(content))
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
    /** The page on this site for the owner of a GitHub link, or the link itself for other accounts. */
    githubPage(url: string) {
      const user = accounts.find(name => url === `https://github.com/${name}` || url.startsWith(`https://github.com/${name}/`))
      return user ? `/github/${user}` : url
    },
  }
}
