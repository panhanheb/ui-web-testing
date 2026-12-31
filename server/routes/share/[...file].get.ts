/** The link picture of a GitHub page, such as /share/panhanheb.png. Kept as text, because the cache can't hold files. */
const readCard = defineCachedFunction(async (user: string) => drawGithubCard(await $fetch(`/api/github/${user}`)),
  { name: 'github-picture', maxAge: 600, getKey: (user: string) => user })

export default defineEventHandler(async (event) => {
  const file = getRouterParam(event, 'file')
  const user = githubUsers.find(name => `${name}.png` === file)
  if (!user) throw createError({ statusCode: 404, statusMessage: 'Unknown picture' })
  try {
    const card = Buffer.from(await readCard(user), 'base64')
    setResponseHeaders(event, { 'content-type': 'image/png', 'cache-control': 'public, max-age=600' })
    return card
  } catch (error) {
    console.error(`Link picture for ${user}:`, (error as Error).message)
    throw createError({ statusCode: 502, statusMessage: 'The picture could not be drawn' })
  }
})
