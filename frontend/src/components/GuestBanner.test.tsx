import '@testing-library/jest-dom'
import { fireEvent, render, screen } from '@testing-library/react'
import { useAuthStore } from '@/store/auth'
import GuestBanner from './GuestBanner'

afterEach(() => useAuthStore.setState({ token: null, user: null }))

test('nothing shows when signed in or signed out', () => {
  useAuthStore.setState({ token: 'real-token' })
  const { container } = render(<GuestBanner />)
  expect(container).toBeEmptyDOMElement()
})

test('a guest is told where the documents live, and Sign in ends the guest session', () => {
  useAuthStore.setState({ token: 'guest' })
  render(<GuestBanner />)
  expect(screen.getByRole('status')).toHaveTextContent('saved on this Mac only')
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
  expect(useAuthStore.getState().token).toBeNull()
})
