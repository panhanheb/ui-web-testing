import type { H3Event } from 'h3'

/** How many requests can wait at once, so nobody can fill the database. */
const mostWaiting = 100
const mostBytes = 64_000
const columns = 'id, kind, name, summary, repository, folder, source, sender, note, status, sent_at AS sentAt'
type NewRequest = Omit<SiteRequest, 'id' | 'status' | 'sentAt'>

const localRequests = async () => await useStorage('data').getItem<SiteRequest[]>('site:requests.json') ?? []
const saveLocal = (requests: SiteRequest[]) => useStorage('data').setItem('site:requests.json', requests)

/** The newest first. */
export async function listRequests(event: H3Event, status?: RequestStatus): Promise<SiteRequest[]> {
  const database = findDatabase(event)
  if (!database) return (await localRequests()).filter(item => !status || item.status === status).reverse()
  const statement = database.prepare(`SELECT ${columns} FROM requests ${status ? 'WHERE status = ?1' : ''} ORDER BY id DESC LIMIT 500`)
  return (await (status ? statement.bind(status) : statement).all<SiteRequest>()).results
}

/** Returns the status of the same thing when someone sent it before, and nothing for a new one. */
export async function addRequest(event: H3Event, request: NewRequest): Promise<RequestStatus | undefined> {
  const { kind, name, summary, repository, folder, source, sender, note } = request
  const sentAt = new Date().toISOString()
  const full = () => createError({ statusCode: 503, statusMessage: 'Too many requests are waiting. Try again in a few days.' })
  const database = findDatabase(event)
  if (!database) {
    const requests = await localRequests()
    const same = requests.find(item => item.kind === kind && item.repository.toLowerCase() === repository.toLowerCase() && item.folder === folder)
    if (same) return same.status
    if (requests.filter(item => item.status === 'waiting').length >= mostWaiting) throw full()
    await saveLocal([...requests, { ...request, id: (requests.at(-1)?.id ?? 0) + 1, status: 'waiting', sentAt }])
    return
  }
  const { meta } = await database.prepare(`INSERT INTO requests (kind, name, summary, repository, folder, source, sender, note, status, sent_at)
    SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 'waiting', ?9 WHERE (SELECT COUNT(*) FROM requests WHERE status = 'waiting') < ?10
    ON CONFLICT DO NOTHING`).bind(kind, name, summary, repository, folder, source, sender, note, sentAt, mostWaiting).run()
  if (meta.changes) return
  const same = await database.prepare('SELECT status FROM requests WHERE kind = ?1 AND repository = ?2 COLLATE NOCASE AND folder = ?3')
    .bind(kind, repository, folder).first<{ status: RequestStatus }>()
  if (!same) throw full()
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

/** One line of plain text, without characters that hide or turn around other text. */
export function cleanText(value: unknown, max: number) {
  const text = typeof value === 'string' ? value.replace(/[\s\p{Cc}]+/gu, ' ').replace(/[\u202A-\u202E\u2066-\u2069]/g, '').trim() : ''
  const letters = [...text]
  return letters.length > max ? `${letters.slice(0, max - 1).join('')}…` : text
}
