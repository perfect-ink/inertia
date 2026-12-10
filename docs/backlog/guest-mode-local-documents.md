---
priority: p2
depends_on: []
components: [frontend, macos]
---
# Sign in later: work without an account, documents stored on this Mac

## Objective

On the sign-in and sign-up screens, a "Sign in later" choice opens the app with no account. Documents and folders made that way are stored on this Mac, in the app's own storage, with no server involved. (Alex, 2026-12-10: "offer signing in later, which stores all documents locally"; the follow-up is [upload-guest-documents-on-sign-in](upload-guest-documents-on-sign-in.md).)

## Status

The first step is built (2026-12-10, see [guest_mode.md](../features/guest_mode.md)): the guest session, the on-device store and adapter, the banner, and the Mac buttons and persistent storage. Not yet verified in the app. What is left is below under Open questions and in the feature doc's Known limits (backup or export, offline loading, the browser build). Remove this file when those are decided.

## Why this is its own task

The workspace is the web app, which talks to the API for everything (about 80 call sites) and edits documents through the Hocuspocus collab server (`DocumentScreen.tsx`, `COLLAB_URL`). A guest has neither, so the web app needs a local stand-in for both.

## First step: documents and folders only

- A **guest session** beside the signed-in one (`store/auth.ts`): no token, a flag the rest of the app can read. Native: the sign-in and sign-up screens get a "Sign in later" button that opens the workspace as a guest, and the Mac window keeps a persistent web data store for it. `WorkspaceWebView` uses `.nonPersistent()` today, which would lose everything at quit; guest mode needs a persistent store (the signed-in path should stay non-persistent).
- A **local store** (IndexedDB) that answers the folder and document API calls the sidebar, folder pages and the document editor make (list, create, rename, move, delete, load, save), behind the existing API client so views do not change (`lib/api.ts`, `api/*`; see `docs/features/api_layer.md`).
- **Editor persistence**: Yjs state saved to IndexedDB (the `y-indexeddb` package) in place of the Hocuspocus provider while a guest. Adding that dependency needs Alex's go-ahead (see "No new infrastructure without asking" in `docs/rules/conventions.md`).
- **Everything else is hidden or says it needs an account** while a guest: tasks, Collections, spreadsheets, planning pages, sharing, Spaces, invitations, uploads of files. Decide the exact list when starting; keep it a visible allow-list, not scattered checks.
- Files embedded in a guest document stay out of the first step.

## Acceptance criteria

- A guest can create folders and documents, edit them with the normal editor, close and reopen the Mac app, and find them again.
- Nothing is sent to the server while a guest (check the network tab).
- A guest sees a persistent, dismissible note that the documents live on this Mac only, with a Sign in action.
- Signing in without the follow-up task never deletes the guest documents.
- Works at desktop and mobile widths, in light and dark mode.

## Open questions

- Does the browser build get "Sign in later" too, or only the Mac app? The browser clears site data more readily, so the Mac app is the safer first home.
- Backup: guest documents exist in one place only. An "Export" action may be wanted before upload exists.
