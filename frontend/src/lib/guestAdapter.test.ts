import type { InternalAxiosRequestConfig } from 'axios'
import { GUEST_STORAGE_KEY } from '@/data/guestStore'
import { guestAdapter } from './guestAdapter'

const call = (method: string, url: string, data?: unknown, params?: object) =>
  guestAdapter({ method, url, params, data: data === undefined ? undefined : JSON.stringify(data), headers: {} } as unknown as InternalAxiosRequestConfig)

beforeEach(() => localStorage.clear())

test('answers the Space with its folders, and keeps what is created', async () => {
  const folder = (await call('post', '/api/v1/folders', { folder: { name: 'Notes', parent_id: 2 } })).data
  expect(folder.name).toBe('Notes')
  const { data: space } = await call('get', '/api/v1/workspace')
  expect(space.folders[0].children[0].children.map((f: { name: string }) => f.name)).toEqual(['Notes'])
  expect(localStorage.getItem(GUEST_STORAGE_KEY)).toContain('Notes')
})

test('creates, loads, edits and deletes a document', async () => {
  const created = (await call('post', '/api/v1/folders/2/documents', { document: { title: 'Plan' } })).data
  await call('patch', `/api/v1/documents/${created.id}`, { document: { content: { type: 'doc' } } })
  expect((await call('get', `/api/v1/documents/${created.id}`)).data.content).toEqual({ type: 'doc' })
  await call('delete', `/api/v1/documents/${created.id}`)
  await expect(call('get', `/api/v1/documents/${created.id}`)).rejects.toMatchObject({ response: { status: 404 } })
})

test('lists archived folders and the link targets that exist', async () => {
  const doc = (await call('post', '/api/v1/folders/2/documents', { document: { title: 'A' } })).data
  expect((await call('get', '/api/v1/folders', undefined, { archived: '1' })).data).toEqual([])
  expect((await call('get', '/api/v1/documents/link_targets', undefined, { ids: `${doc.id},999` })).data.map((t: { id: number }) => t.id)).toEqual([doc.id])
})

test('reads of anything else are empty and writes say an account is needed', async () => {
  expect((await call('get', '/api/v1/tasks')).data).toEqual([])
  expect((await call('get', '/api/v1/notifications')).data).toEqual({ unread_count: 0, notifications: [] })
  await expect(call('post', '/api/v1/tasks', { task: { title: 'x' } })).rejects.toMatchObject({ response: { status: 403 }, message: expect.stringContaining('Sign in') })
  await expect(call('post', '/api/v1/folders/2/documents', { document: { title: 'S', doc_type: 'spreadsheet' } })).rejects.toMatchObject({ response: { status: 403 } })
})
