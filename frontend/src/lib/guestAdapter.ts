import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import {
  GuestError, createGuestDocument, createGuestFolder, deleteGuestDocument, deleteGuestFolder, getGuestDocument,
  guestFolderContents, guestFolders, guestWorkspace, loadGuestDb, saveGuestDb, updateGuestDocument, updateGuestFolder,
  type GuestDb,
} from '@/data/guestStore'

// Answers API calls from this device while someone works without an account (util/guest.ts).
// lib/api.ts swaps it in for the network; the views and API classes never know. Folders and
// documents are real; reads of anything else come back empty, and writes to anything else say
// an account is needed, which the usual error notice shows.

type Body = Record<string, unknown>

const NEEDS_ACCOUNT = 'Sign in to use this. Without an account only documents and folders are saved, on this Mac.'

function respond(config: InternalAxiosRequestConfig, data: unknown, status = 200): AxiosResponse {
  return { data, status, statusText: String(status), headers: {}, config }
}

function fail(config: InternalAxiosRequestConfig, message: string, status: number): never {
  const response = respond(config, { errors: [message], error: message }, status)
  throw new AxiosError(message, String(status), config, null, response)
}

function parse(data: unknown): Body {
  if (typeof data !== 'string' || !data) return {}
  try { return JSON.parse(data) as Body } catch { return {} }
}

// The route table: one handler per method and path pattern. A handler may change the database;
// the caller saves after any write.
type Handler = (db: GuestDb, match: RegExpMatchArray, body: Body, query: URLSearchParams) => unknown
const ROUTES: { method: string; path: RegExp; handle: Handler }[] = [
  { method: 'get', path: /^\/api\/v1\/workspace$/, handle: (db) => guestWorkspace(db) },
  { method: 'get', path: /^\/api\/v1\/workspaces$/, handle: (db) => { const { id, name, personal, role } = guestWorkspace(db); return [{ id, name, personal, role }] } },
  { method: 'get', path: /^\/api\/v1\/notifications$/, handle: () => ({ unread_count: 0, notifications: [] }) },
  { method: 'get', path: /^\/api\/v1\/folders$/, handle: (db, _m, _b, query) => (query.get('archived') ? guestFolders(db).filter((f) => f.archived) : guestFolders(db).filter((f) => !f.archived)) },
  { method: 'post', path: /^\/api\/v1\/folders$/, handle: (db, _m, body) => createGuestFolder(db, (body.folder ?? {}) as Body) },
  { method: 'get', path: /^\/api\/v1\/folders\/(\d+)\/contents$/, handle: (db, m) => guestFolderContents(db, Number(m[1])) },
  { method: 'patch', path: /^\/api\/v1\/folders\/(\d+)$/, handle: (db, m, body) => updateGuestFolder(db, Number(m[1]), (body.folder ?? {}) as Body) },
  { method: 'delete', path: /^\/api\/v1\/folders\/(\d+)$/, handle: (db, m) => { deleteGuestFolder(db, Number(m[1])); return null } },
  { method: 'post', path: /^\/api\/v1\/folders\/(\d+)\/documents$/, handle: (db, m, body) => createGuestDocument(db, Number(m[1]), (body.document ?? {}) as Body) },
  { method: 'get', path: /^\/api\/v1\/documents\/link_targets$/, handle: (db, _m, _b, query) => (query.get('ids') ?? '').split(',').map(Number).filter((id) => db.documents.some((d) => d.id === id)).map((id) => ({ id, doc_type: 'document', headings: [] })) },
  { method: 'get', path: /^\/api\/v1\/documents\/(\d+)\/backlinks$/, handle: () => [] },
  { method: 'get', path: /^\/api\/v1\/documents\/(\d+)$/, handle: (db, m) => getGuestDocument(db, Number(m[1])) },
  { method: 'patch', path: /^\/api\/v1\/documents\/(\d+)$/, handle: (db, m, body) => updateGuestDocument(db, Number(m[1]), (body.document ?? {}) as Body) },
  { method: 'delete', path: /^\/api\/v1\/documents\/(\d+)$/, handle: (db, m) => { deleteGuestDocument(db, Number(m[1])); return null } },
]

export async function guestAdapter(config: InternalAxiosRequestConfig): Promise<AxiosResponse> {
  const method = (config.method ?? 'get').toLowerCase()
  const [path, search = ''] = (config.url ?? '').split('?')
  const query = new URLSearchParams(search)
  for (const [key, value] of Object.entries((config.params ?? {}) as Record<string, unknown>)) query.set(key, String(value))
  const db = loadGuestDb()

  for (const route of ROUTES) {
    const match = route.method === method ? path.match(route.path) : null
    if (!match) continue
    try {
      const data = route.handle(db, match, parse(config.data), query)
      if (method !== 'get') saveGuestDb(db)
      return respond(config, data, method === 'post' ? 201 : data === null ? 204 : 200)
    } catch (error) {
      if (error instanceof GuestError) fail(config, error.message, error.status)
      throw error
    }
  }
  // Anything else: nothing to show when reading, and a clear reason when changing.
  if (method === 'get') return respond(config, [])
  return fail(config, NEEDS_ACCOUNT, 403)
}
