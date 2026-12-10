---
priority: p2
depends_on: [guest-mode-local-documents]
components: [frontend, backend, macos]
---
# Upload guest documents when signing in

## Objective

When someone who has been working as a guest (see [guest-mode-local-documents](guest-mode-local-documents.md)) signs in or creates an account, offer to move their local folders and documents into the account's Space, then keep them locally only until the upload is verified.

## Requirements

- On sign-in, if the local store has anything, ask: "Upload the N documents on this Mac to your account?" with Upload and Not now. Not now keeps them local and asks again next sign-in.
- Upload creates the folders and documents in the account's personal Space, preserving names, nesting and order, then writes each document's content to the collab server so the editor opens it with its text and formatting. Put them in a product named "From this Mac" (documents must live in a product, see `docs/features/documents_in_products.md`).
- Show progress, and a failure message that names what did not upload. A failed upload leaves the local copy untouched and can be retried.
- Delete the local copy only after every document has been uploaded and read back, and only when the person agrees; "Keep a copy" leaves it.
- Idempotent: running it twice does not create duplicates (record the server ids in the local store as items upload).

## Acceptance criteria

- Guest documents show up in the account after sign-in with the same content, and nothing is lost if the network drops half way.
- Tests: the upload plan (order, nesting, retry) as pure functions; an integration test against the API for the created structure.
- Not verified until run against a real server and the Mac app.
