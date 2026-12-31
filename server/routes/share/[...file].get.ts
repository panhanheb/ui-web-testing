import { readFile } from 'node:fs/promises'

/**
 * Link pictures: /share/panhanheb.png for a GitHub page and /share/team/im-vannet.png for a team member.
 * The build saves them as files, so the live site never draws one.
 */
export default defineEventHandler(async (event) => {
  if (!import.meta.dev && !import.meta.prerender) return sendRedirect(event, '/img/share.jpg')

  const name = getRouterParam(event, 'file')?.match(/^(.+)\.png$/)?.[1] ?? ''
  const user = githubUsers.find(account => account === name)
  setResponseHeader(event, 'content-type', 'image/png')
  try {
    const card = user
      ? await (await import('../../pictures/github')).drawGithubCard(await $fetch(`/api/github/${user}`))
      : name.startsWith('team/') ? await (await import('../../pictures/team')).drawTeamCard(name.slice(5)) : undefined
    if (card) return card
  } catch (error) {
    // GitHub can be down during a build. The main picture is better than none, and better than a failed deploy.
    console.warn(`Link picture ${name}:`, (error as Error).message)
    return readFile('public/img/share.jpg')
  }
  throw createError({ statusCode: 404, statusMessage: 'Unknown picture' })
})
