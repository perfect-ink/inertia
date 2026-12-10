import '@testing-library/jest-dom'
import { fireEvent, render, screen } from '@testing-library/react'
import { WorkspaceSwitcher } from './WorkspaceSwitcher'

let mockCurrent: { id: number; name: string; personal: boolean; role: string; icon?: string | null; image_url?: string | null }
const mockUpdate = jest.fn()
jest.mock('@/api/workspace', () => ({
  useWorkspace: () => ({ data: mockCurrent }),
  useUpdateWorkspace: () => ({ mutate: mockUpdate }),
}))
jest.mock('@/api/workspaces', () => ({
  useWorkspaces: () => ({ data: [{ id: 1, name: 'Team', personal: false, role: 'owner', icon: 'rocket' }, { id: 2, name: 'Side', personal: false, role: 'member' }] }),
  useCreateWorkspace: () => ({ mutate: jest.fn() }),
}))
jest.mock('@/hooks/useSwitchWorkspace', () => ({ useSwitchWorkspace: () => jest.fn() }))
jest.mock('./WorkspaceMembers', () => ({ WorkspaceMembers: () => null }))
jest.mock('./WorkspaceTeams', () => ({ WorkspaceTeams: () => null }))

beforeEach(() => { mockUpdate.mockReset(); mockCurrent = { id: 1, name: 'Team', personal: false, role: 'owner', icon: 'rocket' } })

const open = () => fireEvent.click(screen.getByRole('button', { name: /Space: Team/ }))

test('the owner can open the icon dialog from the menu and save a new icon', () => {
  render(<WorkspaceSwitcher />)
  open()
  fireEvent.click(screen.getByRole('menuitem', { name: /Icon/ }))
  expect(screen.getByRole('dialog')).toHaveTextContent('Icon for Team')
  fireEvent.click(screen.getAllByRole('button', { name: 'Rocket' })[0])
  expect(mockUpdate).toHaveBeenCalledWith({ icon: 'rocket', image_url: null }, expect.any(Object))
})

test('someone who is not the owner does not see Icon in the menu', () => {
  mockCurrent = { id: 1, name: 'Team', personal: false, role: 'admin' }
  render(<WorkspaceSwitcher />)
  open()
  expect(screen.queryByRole('menuitem', { name: /Icon/ })).toBeNull()
})
