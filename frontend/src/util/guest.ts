import { useAuthStore } from '@/store/auth'

// A guest works without an account: the Mac app's "Sign in later". The auth store holds this
// token instead of a server-issued one, and every API call is answered from this device
// (lib/guestAdapter.ts, data/guestStore.ts).
export const GUEST_TOKEN = 'guest'

export const isGuestToken = (token: string | null | undefined) => token === GUEST_TOKEN

export const useIsGuest = () => useAuthStore((s) => isGuestToken(s.token))
