# Sign in later (guest mode)

## What it does
On the Mac app's sign-in and sign-up screens, **Sign in later** opens the workspace with no account. Folders and documents made that way are saved on this Mac, in the web view's own storage, and nothing is sent to a server. A banner above the tabs says so ("You are not signed in. Documents are saved on this Mac only.") with a **Sign in** button, which ends the guest session and shows the sign-in screen; the documents stay on the Mac.

A guest has one Space, "On this Mac", with a Root and a Personal Product. They can create, rename, move, pin, archive and delete folders, and create, edit, rename and delete documents with the normal editor. Spreadsheets, Collections, file uploads and every other feature (tasks, planning pages, sharing, Spaces, invitations, notifications) are not available: reading them shows nothing, and changing them shows the notice "Sign in to use this. Without an account only documents and folders are saved, on this Mac."

## How it works
- `GuestSession.token` (`macos/Sources/InertiaCore/LocalEndpoint.swift`) is `guest`; `Session.continueAsGuest()` sets it, and the native web view injects it like a sign-in. `WorkspaceWebView` uses the persistent web data store for a guest (a signed-in session keeps the non-persistent one).
- Web: `util/guest.ts` (`GUEST_TOKEN`, `isGuestToken`, `useIsGuest`). `lib/api.ts` swaps in `lib/guestAdapter.ts` for every request while the token is the guest token, so the views and API classes are unchanged. The adapter answers from `data/guestStore.ts`, a plain object kept in `localStorage` (`inertia-guest-v1`): folders (the same fields the API sends), documents and a counter for ids.
- The editor has no collaboration server as a guest (`DocumentScreen.tsx` does not create the Hocuspocus provider), so it uses its existing non-collaborative path: content loads from the document and saves back through the adapter.
- `components/GuestBanner.tsx` is the banner.

## Who can view and change
Whoever has the Mac app and its web storage. Nothing is shared or synced.

## Tests
`frontend/src/data/guestStore.test.ts`, `frontend/src/lib/guestAdapter.test.ts`, `frontend/src/components/GuestBanner.test.tsx`, `macos/Tests/InertiaCoreTests/LocalEndpointTests.swift` (`GuestSession`).

## Known limits
- Documents exist only on this Mac, in one place. Clearing the app's web storage deletes them. There is no export or backup yet, and signing in does not upload them (`docs/backlog/upload-guest-documents-on-sign-in.md`).
- `localStorage` holds about 5 MB per origin. That is plenty for text documents and is the reason files and embedded media are not part of the first step.
- The workspace is still loaded from the web host, so the app needs a connection to open (the documents themselves do not). Bundling the web app for offline use is not done.
- Guest data is kept per web address: a development build on localhost and the hosted app do not see each other's guest documents.
- Only the Mac app offers it; the browser sign-in has no "Sign in later".
- Guest ids are small counters, local to the Mac.

## History
- Implemented 2026-12-10 as the first step of `docs/backlog/guest-mode-local-documents.md` (documents and folders only). Merged to main when pushed; not deployed.
- Not verified: Jest (1414), `tsc`, ESLint, Stylelint and `swift test` (96) pass, but the Mac app and a browser were not run, so the buttons, the persistent store across a relaunch and the editor saving as a guest are unchecked.
