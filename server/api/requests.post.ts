/** A visitor sends a skill or a package. It waits until an admin approves it. */
export default defineEventHandler(async (event) => {
  checkOrigin(event)
  const body = await readBody<Record<string, unknown> | undefined>(event)
  const reject = (statusMessage: string) => createError({ statusCode: 422, statusMessage })
  const sender = cleanText(body?.sender, 60)
  const person = { sender, note: cleanText(body?.note, 300) }

  if (body?.kind === 'package') {
    const name = typeof body.name === 'string' ? parsePackage(body.name) : undefined
    if (!name) throw reject('Enter the name of a package on pub.dev, or its link.')
    if (!sender) throw reject('Enter your name.')
    const own = (await readSavedContent(event))?.packages ?? teamPackages
    if (own.some(item => item.name === name)) return { status: 'approved' as const }
    await countAttempt(event, 'request ')
    const item = await readSharedPackage(name)
    return { status: await addRequest(event, { kind: 'package', ...item, repository: '', folder: name, ...person }) ?? 'sent' as const }
  }

  const repository = typeof body?.repository === 'string' ? parseRepository(body.repository) : undefined
  const folder = body?.folder
  if (body?.kind !== 'skill' || !repository || typeof folder !== 'string' || !isSkillFolder(folder)) throw reject('Pick a skill from a public GitHub repository.')
  if (!sender) throw reject('Enter your name.')
  await countAttempt(event, 'request ')
  const skill = await readSharedSkill(repository, folder)
  return { status: await addRequest(event, { kind: 'skill', ...skill, repository, folder, ...person }) ?? 'sent' as const }
})
