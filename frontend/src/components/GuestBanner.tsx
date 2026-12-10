import { Button } from '@/components/ui'
import { useAuthStore } from '@/store/auth'
import { useIsGuest } from '@/util/guest'
import './GuestBanner.scss'

// Shown while working without an account: where the documents live, and the way out. Signing in
// clears the guest session (the route guard then shows the sign-in screen); the documents stay on
// this device.
export default function GuestBanner() {
  const guest = useIsGuest()
  const logout = useAuthStore((s) => s.logout)
  if (!guest) return null
  return (
    <div role="status" className="guest_banner">
      <span className="guest_banner-text">You are not signed in. Documents are saved on this Mac only.</span>
      <Button variant="secondary" onClick={logout}>Sign in</Button>
    </div>
  )
}
