/** A visitor sends a skill or a package, asks to verify a package or a profile, or asks to join the team. It waits until an admin approves it. */
export default defineEventHandler(async (event) => {
  checkOrigin(event)
  const body = await readBody<Record<string, unknown> | undefined>(event)
  const reject = (statusMessage: string) => createError({ statusCode: 422, statusMessage })
  const sender = cleanText(body?.sender, 60)
  const person = { sender, note: cleanText(body?.note, 300), proof: '', confirmed: false }

  if (body?.kind === 'profile') {
    const user = typeof body.name === 'string' ? parseProfile(body.name) : undefined
    if (!user) throw reject('Enter a GitHub username, or the link of a profile.')
    if (!sender) throw reject('Enter your name.')
    await countAttempt(event, 'request ')
    const item = await readSharedProfile(user)
    return { status: await addRequest(event, { ...person, kind: 'profile', ...item, repository: '' }) ?? 'sent' as const, confirmed: item.confirmed }
  }
  if (body?.kind === 'join') {
    const user = typeof body.name === 'string' ? parseProfile(body.name) : undefined
    const role = cleanText(body.role, 80)
    if (!user) throw reject('Enter a GitHub username, or the link of a profile.')
    if (!role) throw reject('Enter your role.')
    // The address of a team profile is made of these letters.
    if (!/[a-z0-9]/i.test(sender)) throw reject('Write your name with Latin letters (a to z).')
    if (Object.keys(await readTeamAccounts(event)).some(name => name.toLowerCase() === user.toLowerCase())) return { status: 'approved' as const, confirmed: false }
    await countAttempt(event, 'request ')
    const { folder, proof, confirmed } = await readSharedProfile(user)
    return { status: await addRequest(event, { ...person, kind: 'join', name: sender, summary: role, folder, repository: '', source: '', proof, confirmed }) ?? 'sent' as const, confirmed }
  }
  if (body?.kind === 'package' || body?.kind === 'verify-package') {
    const { kind } = body
    const name = typeof body.name === 'string' ? parsePackage(body.name) : undefined
    if (!name) throw reject('Enter the name of a package on pub.dev, or its link.')
    if (!sender) throw reject('Enter your name.')
    const own = (await readSavedContent(event))?.packages ?? teamPackages
    if (kind === 'package' && own.some(item => item.name === name)) return { status: 'approved' as const, confirmed: false }
    await countAttempt(event, 'request ')
    const item = await readSharedPackage(name)
    const proof = kind === 'verify-package' ? await readPackageProof(name) : { proof: '', confirmed: false }
    return { status: await addRequest(event, { ...person, kind, ...item, ...proof, repository: '', folder: name }) ?? 'sent' as const, confirmed: proof.confirmed }
  }

  const repository = typeof body?.repository === 'string' ? parseRepository(body.repository) : undefined
  const folder = body?.folder
  if (body?.kind !== 'skill' || !repository || typeof folder !== 'string' || !isSkillFolder(folder)) throw reject('Pick a skill from a public GitHub repository.')
  if (!sender) throw reject('Enter your name.')
  await countAttempt(event, 'request ')
  const skill = await readSharedSkill(repository, folder)
  return { status: await addRequest(event, { ...person, kind: 'skill', ...skill, repository, folder }) ?? 'sent' as const, confirmed: false }
})
