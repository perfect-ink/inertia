import type { Document, Folder, FolderContents, Workspace } from '@/types'
import { PERSONAL_PROJECT_NAME } from '@/data/project'

// A guest's folders and documents, kept on this device (localStorage) while there is no account.
// Pure functions over a plain object, so they are easy to test; lib/guestAdapter.ts is the only
// caller, and it saves after each change. The shapes match what the API sends.

export const GUEST_STORAGE_KEY = 'inertia-guest-v1'
export const GUEST_WORKSPACE_ID = 1
const ROOT_ID = 1
const PROJECT_ID = 2

type GuestFolder = Omit<Folder, 'children' | 'documents'>

export interface GuestDb {
  nextId: number
  folders: GuestFolder[]
  documents: Document[]
}

const now = () => new Date().toISOString()

export function emptyGuestDb(): GuestDb {
  const base = { slug: null, icon: null, image_url: null, position: 0, pinned: false, archived: false, archived_at: null, has_tasks: false, has_events: false }
  return {
    nextId: PROJECT_ID + 1,
    folders: [
      { ...base, id: ROOT_ID, name: 'Root', kind: 'folder', parent_id: null, root: true },
      { ...base, id: PROJECT_ID, name: PERSONAL_PROJECT_NAME, kind: 'project', parent_id: ROOT_ID },
    ],
    documents: [],
  }
}

export function loadGuestDb(storage: Pick<Storage, 'getItem'> = localStorage): GuestDb {
  try {
    const raw = storage.getItem(GUEST_STORAGE_KEY)
    if (raw) {
      const db = JSON.parse(raw) as GuestDb
      if (Array.isArray(db.folders) && Array.isArray(db.documents) && typeof db.nextId === 'number') return db
    }
  } catch { /* unreadable: start empty rather than lose the app */ }
  return emptyGuestDb()
}

export function saveGuestDb(db: GuestDb, storage: Pick<Storage, 'setItem'> = localStorage) {
  storage.setItem(GUEST_STORAGE_KEY, JSON.stringify(db))
}

export class GuestError extends Error {
  constructor(message: string, readonly status = 422) { super(message) }
}

function folderOf(db: GuestDb, id: number): GuestFolder {
  const folder = db.folders.find((f) => f.id === id)
  if (!folder) throw new GuestError('Folder not found', 404)
  return folder
}

function documentOf(db: GuestDb, id: number): Document {
  const doc = db.documents.find((d) => d.id === id)
  if (!doc) throw new GuestError('Document not found', 404)
  return doc
}

const byPosition = (a: { position: number; name: string }, b: { position: number; name: string }) => a.position - b.position || a.name.localeCompare(b.name)

function withContents(db: GuestDb, folder: GuestFolder): Folder {
  return {
    ...folder,
    children: db.folders.filter((f) => f.parent_id === folder.id).sort(byPosition).map((f) => withContents(db, f)),
    documents: db.documents.filter((d) => d.folder_id === folder.id).sort((a, b) => a.title.localeCompare(b.title)),
  }
}

// What GET /api/v1/workspace answers: the one Space on this device, with its folder tree.
export function guestWorkspace(db: GuestDb): Workspace {
  return {
    id: GUEST_WORKSPACE_ID,
    name: 'On this Mac',
    personal: true,
    role: 'owner',
    root_folder_id: ROOT_ID,
    shared: false,
    folders: db.folders.filter((f) => f.parent_id === null).map((f) => withContents(db, f)),
  }
}

export const guestFolders = (db: GuestDb): Folder[] => db.folders.map((f) => withContents(db, f))

export function guestFolderContents(db: GuestDb, id: number): FolderContents {
  const folder = withContents(db, folderOf(db, id))
  return { folder, folders: folder.children, documents: folder.documents, tasks: [], events: [], epics: [] }
}

export function createGuestFolder(db: GuestDb, data: { name?: string; parent_id?: number; kind?: Folder['kind'] }): Folder {
  const name = data.name?.trim()
  if (!name) throw new GuestError('Name can\'t be blank')
  const parentId = data.parent_id ?? ROOT_ID
  folderOf(db, parentId)
  const folder: GuestFolder = {
    id: db.nextId++, name, slug: null, kind: data.kind ?? 'folder', icon: null, image_url: null, parent_id: parentId,
    position: db.folders.filter((f) => f.parent_id === parentId).length, pinned: false, archived: false, archived_at: null, has_tasks: false, has_events: false,
  }
  db.folders.push(folder)
  return withContents(db, folder)
}

const FOLDER_FIELDS = ['name', 'pinned', 'archived', 'parent_id', 'kind', 'icon', 'image_url', 'description', 'home_document_id'] as const

export function updateGuestFolder(db: GuestDb, id: number, data: Partial<Folder>): Folder {
  const folder = folderOf(db, id)
  if (folder.root && (data.parent_id !== undefined || data.archived)) throw new GuestError('The Root can\'t be moved or archived')
  for (const key of FOLDER_FIELDS) {
    if (key in data) (folder as Record<string, unknown>)[key] = data[key]
  }
  if ('archived' in data) folder.archived_at = data.archived ? now() : null
  if (!folder.name.trim()) throw new GuestError('Name can\'t be blank')
  return withContents(db, folder)
}

export function deleteGuestFolder(db: GuestDb, id: number) {
  const folder = folderOf(db, id)
  if (folder.root) throw new GuestError('The Root can\'t be deleted')
  const doomed = new Set<number>([id])
  for (let grew = true; grew;) {
    grew = false
    for (const f of db.folders) if (f.parent_id !== null && doomed.has(f.parent_id) && !doomed.has(f.id)) { doomed.add(f.id); grew = true }
  }
  db.folders = db.folders.filter((f) => !doomed.has(f.id))
  db.documents = db.documents.filter((d) => !doomed.has(d.folder_id))
}

export function createGuestDocument(db: GuestDb, folderId: number, data: { title?: string; doc_type?: Document['doc_type']; content?: Record<string, unknown> }): Document {
  folderOf(db, folderId)
  const docType = data.doc_type ?? 'document'
  // Spreadsheets, Collections and files need an account for now (docs/backlog/guest-mode-local-documents.md).
  if (docType !== 'document') throw new GuestError('Sign in to make spreadsheets, Collections and uploads.', 403)
  const stamp = now()
  const doc: Document = {
    id: db.nextId++, title: data.title?.trim() || 'Untitled', doc_type: docType, folder_id: folderId, pinned: false,
    created_at: stamp, updated_at: stamp, content_updated_at: data.content ? stamp : null, content: data.content ?? null,
  }
  db.documents.push(doc)
  return doc
}

export function updateGuestDocument(db: GuestDb, id: number, data: { title?: string; content?: Record<string, unknown>; pinned?: boolean; folder_id?: number }): Document {
  const doc = documentOf(db, id)
  if (data.folder_id !== undefined) { folderOf(db, data.folder_id); doc.folder_id = data.folder_id }
  if (data.title !== undefined) doc.title = data.title
  if (data.pinned !== undefined) doc.pinned = data.pinned
  if (data.content !== undefined) { doc.content = data.content; doc.content_updated_at = now() }
  doc.updated_at = now()
  return doc
}

export const getGuestDocument = documentOf

export function deleteGuestDocument(db: GuestDb, id: number) {
  documentOf(db, id)
  db.documents = db.documents.filter((d) => d.id !== id)
}
