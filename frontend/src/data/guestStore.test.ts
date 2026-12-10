import {
  GuestError, createGuestDocument, createGuestFolder, deleteGuestFolder, emptyGuestDb, guestFolderContents, guestWorkspace,
  loadGuestDb, saveGuestDb, updateGuestDocument, updateGuestFolder,
} from './guestStore'

test('a new device has a Root and a Personal Product to put documents in', () => {
  const workspace = guestWorkspace(emptyGuestDb())
  expect(workspace.role).toBe('owner')
  const root = workspace.folders[0]
  expect(root).toMatchObject({ root: true, parent_id: null })
  expect(root.children.map((f) => [f.name, f.kind])).toEqual([['Personal Product', 'project']])
})

test('documents are created in a folder, edited and listed there', () => {
  const db = emptyGuestDb()
  const doc = createGuestDocument(db, 2, { title: 'Plan' })
  updateGuestDocument(db, doc.id, { title: 'Plan v2', content: { type: 'doc' } })
  const contents = guestFolderContents(db, 2)
  expect(contents.documents.map((d) => [d.title, d.content])).toEqual([['Plan v2', { type: 'doc' }]])
  expect(contents.tasks).toEqual([])
})

test('a guest can only make documents; spreadsheets, Collections and files need an account', () => {
  const db = emptyGuestDb()
  for (const doc_type of ['spreadsheet', 'table', 'file'] as const) {
    expect(() => createGuestDocument(db, 2, { title: 'x', doc_type })).toThrow(GuestError)
  }
})

test('folders nest, rename and delete with everything inside', () => {
  const db = emptyGuestDb()
  const folder = createGuestFolder(db, { name: 'Notes', parent_id: 2 })
  const inner = createGuestFolder(db, { name: 'Inner', parent_id: folder.id })
  createGuestDocument(db, inner.id, { title: 'Deep' })
  updateGuestFolder(db, folder.id, { name: 'Ideas' })
  expect(guestFolderContents(db, 2).folders.map((f) => f.name)).toEqual(['Ideas'])
  deleteGuestFolder(db, folder.id)
  expect(db.folders.map((f) => f.name)).toEqual(['Root', 'Personal Product'])
  expect(db.documents).toEqual([])
})

test('the Root cannot be deleted, and a folder needs a name', () => {
  const db = emptyGuestDb()
  expect(() => deleteGuestFolder(db, 1)).toThrow('Root')
  expect(() => createGuestFolder(db, { name: '  ' })).toThrow(GuestError)
})

test('the database is saved and read back, and unreadable data starts fresh', () => {
  const db = emptyGuestDb()
  createGuestDocument(db, 2, { title: 'Kept' })
  const store: Record<string, string> = {}
  saveGuestDb(db, { setItem: (k, v) => { store[k] = v } })
  expect(loadGuestDb({ getItem: (k) => store[k] ?? null }).documents.map((d) => d.title)).toEqual(['Kept'])
  expect(loadGuestDb({ getItem: () => '{not json' }).documents).toEqual([])
  expect(loadGuestDb({ getItem: () => null }).folders).toHaveLength(2)
})
