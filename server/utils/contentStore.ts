import type { H3Event } from 'h3'

/** The part of Cloudflare D1 used here. */
interface Statement {
  bind(...values: unknown[]): Statement
  first<T>(): Promise<T | null>
  all<T>(): Promise<{ results: T[] }>
  run(): Promise<{ meta: { changes: number } }>
}
interface Database { prepare(query: string): Statement }
interface Version { id: number, savedAt: string, content: unknown }

/** How many saves the history keeps. */
const kept = 50

/** The database named DB in nuxt.config.ts. While developing there is none, and a file under .data stands in. */
export function findDatabase(event: H3Event): Database | undefined {
  const database = (event.context.cloudflare as { env?: { DB?: Database } } | undefined)?.env?.DB
  if (!database && !import.meta.dev) throw createError({ statusCode: 503, statusMessage: 'No database is connected' })
  return database
}
const localVersions = async () => await useStorage('data').getItem<Version[]>('site:versions.json') ?? []

export async function readVersion(event: H3Event, id?: number): Promise<Version | undefined> {
  const database = findDatabase(event)
  if (!database) return (await localVersions()).findLast(version => id === undefined || version.id === id)
  const query = `SELECT id, content, saved_at FROM versions ${id === undefined ? 'ORDER BY id DESC LIMIT 1' : 'WHERE id = ?1'}`
  const statement = database.prepare(query)
  const row = await (id === undefined ? statement : statement.bind(id)).first<{ id: number, content: string, saved_at: string }>()
  return row ? { id: row.id, savedAt: row.saved_at, content: JSON.parse(row.content) } : undefined
}

export async function listVersions(event: H3Event): Promise<{ id: number, savedAt: string }[]> {
  const database = findDatabase(event)
  if (!database) return (await localVersions()).map(({ id, savedAt }) => ({ id, savedAt })).reverse()
  const { results } = await database.prepare('SELECT id, saved_at AS savedAt FROM versions ORDER BY id DESC').all<{ id: number, savedAt: string }>()
  return results
}

/** Saves only when `base` is still the newest version, so two open tabs can't overwrite each other. */
export async function addVersion(event: H3Event, base: number, content: SiteContent) {
  const database = findDatabase(event)
  const savedAt = new Date().toISOString()
  if (!database) {
    const versions = await localVersions()
    if ((versions.at(-1)?.id ?? 0) !== base) return false
    await useStorage('data').setItem('site:versions.json', [...versions, { id: base + 1, savedAt, content }].slice(-kept))
    return true
  }
  const { meta } = await database
    .prepare('INSERT INTO versions (content, saved_at) SELECT ?1, ?2 WHERE (SELECT COALESCE(MAX(id), 0) FROM versions) = ?3')
    .bind(JSON.stringify(content), savedAt, base).run()
  if (!meta.changes) return false
  await database.prepare('DELETE FROM versions WHERE id NOT IN (SELECT id FROM versions ORDER BY id DESC LIMIT ?1)').bind(kept).run()
  return true
}

/** The content on the site, or nothing when none is saved or the database doesn't answer. Visitors then see Nheb-Panha.md. */
export async function readSavedContent(event: H3Event): Promise<SiteContent | null> {
  if (import.meta.prerender) return null
  try {
    const version = await readVersion(event)
    if (!version) return null
    const { content, errors } = checkContent(version.content)
    if (!Object.keys(errors).length) return content
    console.error(`Saved content ${version.id} can't be used:`, JSON.stringify(errors))
  } catch (error) {
    console.error('Saved content:', (error as Error).message)
  }
  return null
}

/** The GitHub accounts of the team from the admin page or this repository, and whose they are. */
export async function readTeamAccounts(event: H3Event): Promise<Record<string, string>> {
  const saved = await readSavedContent(event)
  return saved ? githubNames(saved) : Object.fromEntries(Object.entries(githubAccounts).map(([account, { name }]) => [account, name]))
}
