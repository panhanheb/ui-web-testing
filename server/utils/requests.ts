import type { H3Event } from 'h3'

/** How many requests can wait at once, so nobody can fill the database. */
const mostWaiting = 100
const mostBytes = 64_000
const columns = 'id, kind, name, summary, repository, folder, source, sender, note, proof, confirmed, status, sent_at AS sentAt'
type NewRequest = Omit<SiteRequest, 'id' | 'status' | 'sentAt'>

const localRequests = async () => await useStorage('data').getItem<SiteRequest[]>('site:requests.json') ?? []
const saveLocal = (requests: SiteRequest[]) => useStorage('data').setItem('site:requests.json', requests)

/** The newest first. */
export async function listRequests(event: H3Event, status?: RequestStatus): Promise<SiteRequest[]> {
  const database = findDatabase(event)
  if (!database) return (await localRequests()).filter(item => !status || item.status === status).reverse()
  const statement = database.prepare(`SELECT ${columns} FROM requests ${status ? 'WHERE status = ?1' : ''} ORDER BY id DESC LIMIT 500`)
  const { results } = await (status ? statement.bind(status) : statement).all<SiteRequest>()
  return results.map(item => ({ ...item, confirmed: !!item.confirmed }))
}

/** The approved people who asked to join the team, the first one first. The site works without them when the database does not answer. */
export async function listJoined(event: H3Event): Promise<Joined[]> {
  if (import.meta.prerender) return []
  try {
    return (await listRequests(event, 'approved')).filter(item => item.kind === 'join').reverse()
      .map(({ name, summary, folder }) => ({ name, role: summary, user: folder }))
  } catch (error) {
    console.error('Joined members:', (error as Error).message)
    return []
  }
}

/** Returns the status of the same thing when someone sent it before, and nothing for a new one. */
export async function addRequest(event: H3Event, request: NewRequest): Promise<RequestStatus | undefined> {
  const { kind, name, summary, repository, folder, source, sender, note, proof, confirmed } = request
  const sentAt = new Date().toISOString()
  const full = () => createError({ statusCode: 503, statusMessage: 'Too many requests are waiting. Try again in a few days.' })
  const database = findDatabase(event)
  if (!database) {
    const requests = await localRequests()
    const same = requests.find(item => item.kind === kind && item.repository.toLowerCase() === repository.toLowerCase() && item.folder === folder)
    if (same) {
      if (same.status === 'waiting') await saveLocal(requests.map(item => item === same ? { ...same, proof, confirmed } : item))
      return same.status
    }
    if (requests.filter(item => item.status === 'waiting').length >= mostWaiting) throw full()
    await saveLocal([...requests, { ...request, id: (requests.at(-1)?.id ?? 0) + 1, status: 'waiting', sentAt }])
    return
  }
  const { meta } = await database.prepare(`INSERT INTO requests (kind, name, summary, repository, folder, source, sender, note, proof, confirmed, status, sent_at)
    SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, 'waiting', ?11 WHERE (SELECT COUNT(*) FROM requests WHERE status = 'waiting') < ?12
    ON CONFLICT DO NOTHING`).bind(kind, name, summary, repository, folder, source, sender, note, proof, Number(confirmed), sentAt, mostWaiting).run()
  if (meta.changes) return
  const same = await database.prepare('SELECT status FROM requests WHERE kind = ?1 AND repository = ?2 AND folder = ?3')
    .bind(kind, repository, folder).first<{ status: RequestStatus }>()
  if (!same) throw full()
  // People can add the link to their GitHub profile later and send the same request again.
  if (same.status === 'waiting') {
    await database.prepare('UPDATE requests SET proof = ?1, confirmed = ?2 WHERE kind = ?3 AND repository = ?4 AND folder = ?5 AND status = \'waiting\'')
      .bind(proof, Number(confirmed), kind, repository, folder).run()
  }
  return same.status
}

export async function setStatus(event: H3Event, id: number, status: RequestStatus): Promise<boolean> {
  const database = findDatabase(event)
  if (database) return !!(await database.prepare('UPDATE requests SET status = ?1 WHERE id = ?2').bind(status, id).run()).meta.changes
  const requests = await localRequests()
  const request = requests.find(item => item.id === id)
  if (!request) return false
  request.status = status
  await saveLocal(requests)
  return true
}

/** The start of a SKILL.md. The name and description are at the top. */
async function readSkillFile(repository: string, branch: string, folder: string) {
  let response: Response
  try {
    response = await fetch(`https://raw.githubusercontent.com/${repository}/${branch}/${folder ? `${folder}/` : ''}SKILL.md`, {
      redirect: 'manual', signal: AbortSignal.timeout(10_000),
    })
  } catch {
    throw createError({ statusCode: 502, statusMessage: 'GitHub did not answer. Try again in a moment.' })
  }
  if (!response.ok || !response.body) {
    await response.body?.cancel()
    return
  }
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let text = ''
  while (text.length < mostBytes) {
    const { done, value } = await reader.read()
    if (done) return text
    text += decoder.decode(value, { stream: true })
  }
  await reader.cancel()
  return text
}

/** Takes the name and description from GitHub itself, so a request can't claim something else. */
export async function readSharedSkill(repository: string, folder: string) {
  const text = await readSkillFile(repository, 'HEAD', folder)
  const { name, description } = parseSkill(text ?? '')
  if (!isSkillName(name) || !description) {
    throw createError({ statusCode: 422, statusMessage: 'This folder has no SKILL.md with a name and description.' })
  }
  let source = ''
  if (!inSkillsFolder(folder)) {
    // The install command needs a real branch here. Only the main one counts.
    const branches = ['main', 'master']
    const files = await Promise.all(branches.map(branch => readSkillFile(repository, branch, folder)))
    const branch = branches[files.indexOf(text)]
    if (!branch) throw createError({ statusCode: 422, statusMessage: 'Put the skill in a folder named skills, then send it again.' })
    source = `https://github.com/${repository}/tree/${branch}/${folder}`
  }
  return { name, summary: cleanText(description, 400), source }
}

/** Takes the description from pub.dev. */
export async function readSharedPackage(name: string) {
  let response: Response
  try {
    response = await fetch(`https://pub.dev/api/packages/${name}`, { headers: { 'user-agent': 'portfolio-site' }, signal: AbortSignal.timeout(10_000) })
  } catch {
    throw createError({ statusCode: 502, statusMessage: 'pub.dev did not answer. Try again in a moment.' })
  }
  if (response.status === 404) throw createError({ statusCode: 422, statusMessage: 'No package on pub.dev has that name. Check the spelling.' })
  if (!response.ok) throw createError({ statusCode: 502, statusMessage: 'pub.dev did not answer. Try again in a moment.' })
  const data = await response.json() as { latest?: { pubspec?: { description?: unknown } } }
  return { name, summary: cleanText(data.latest?.pubspec?.description, 400) || 'A package on pub.dev.', source: '' }
}

/** The first part of a public GitHub page that matters here. It needs no token. Undefined when nobody has that name. */
async function readGithubPage(user: string) {
  const silent = () => createError({ statusCode: 502, statusMessage: 'GitHub did not answer. Try again in a moment.' })
  const response = await fetch(`https://github.com/${user}`, { headers: { 'user-agent': 'portfolio-site' }, signal: AbortSignal.timeout(10_000) }).catch(() => { throw silent() })
  if (response.status === 404) return
  if (!response.ok) throw silent()
  const html = await response.text()
  const decode = (text = '') => text.replace(/&(amp|lt|gt|quot|#39);/g, (_, name: string) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': '\'' })[name]!)
  // GitHub marks the links that people add to their own profile with rel="me", and an organization's website with itemprop="url".
  const links = Array.from(html.matchAll(/<a\b[^>]*>/g), ([tag]) => /rel="[^"]*\bme\b|itemprop="url"/.test(tag) ? decode(tag.match(/href="([^"]*)"/)?.[1]) : '')
  const bio = decode(html.match(/data-bio-text="([^"]*)"/)?.[1])
  const linked = new RegExp(`(?<![\\w.-])${proofLink.replaceAll('.', '\\.')}(?![\\w-]|\\.\\w)`, 'i')
  return {
    login: html.match(/<meta property="profile:username" content="([^"]+)"/)?.[1],
    person: html.includes('data-bio-text="'),
    name: decode(html.match(/itemprop="name">([^<]*)</)?.[1]),
    bio,
    linked: [bio, ...links].some(text => linked.test(text)),
  }
}

/** Takes the name and bio from GitHub, and looks for the link that shows whose profile it is. */
export async function readSharedProfile(user: string) {
  const page = await readGithubPage(user)
  if (!page?.login || !page.person) throw createError({ statusCode: 422, statusMessage: 'No person on GitHub has that username. Check the spelling.' })
  return {
    name: cleanText(page.name, 80) || page.login, folder: page.login, summary: cleanText(page.bio, 400), source: '',
    confirmed: page.linked,
    proof: page.linked ? `This GitHub profile has the link ${proofLink}, so its owner agreed.` : `This GitHub profile does not have the link ${proofLink}. Anyone could have sent this.`,
  }
}

/** A package belongs to whoever owns its repository. pub.dev checks that the repository really holds the package. */
export async function readPackageProof(name: string) {
  const read = async <T>(path: string) => {
    const response = await fetch(`https://pub.dev/api/packages/${name}/${path}`, { headers: { 'user-agent': 'portfolio-site' }, signal: AbortSignal.timeout(10_000) }).catch(() => undefined)
    if (!response?.ok) throw createError({ statusCode: 502, statusMessage: 'pub.dev did not answer. Try again in a moment.' })
    return await response.json() as T
  }
  const [{ publisherId }, metrics] = await Promise.all([
    read<{ publisherId?: string | null }>('publisher'),
    read<{ scorecard?: { panaReport?: { result?: { repositoryStatus?: string, repository?: { provider?: string, repository?: string } } } } } | null>('metrics'),
  ])
  const publisher = publisherId ? `Published by ${publisherId}, which pub.dev verified.` : 'It has no verified publisher on pub.dev.'
  const result = metrics?.scorecard?.panaReport?.result
  const repository = result?.repositoryStatus === 'verified' && result.repository?.provider === 'github' ? parseRepository(result.repository.repository ?? '') : undefined
  if (!repository) return { confirmed: false, proof: `${publisher} pub.dev found no GitHub repository for it, so the owner is not known.` }
  const owner = repository.split('/')[0]!
  const confirmed = !!(await readGithubPage(owner))?.linked
  return {
    confirmed,
    proof: `${publisher} Its repository belongs to ${owner} on GitHub, whose profile ${confirmed ? `has the link ${proofLink}, so its owner agreed` : `does not have the link ${proofLink}. Anyone could have sent this`}.`,
  }
}

/** One line of plain text, without characters that hide or turn around other text. */
export function cleanText(value: unknown, max: number) {
  const text = typeof value === 'string' ? value.replace(/[\s\p{Cc}]+/gu, ' ').replace(/[\u202A-\u202E\u2066-\u2069]/g, '').trim() : ''
  const letters = [...text]
  return letters.length > max ? `${letters.slice(0, max - 1).join('')}…` : text
}
