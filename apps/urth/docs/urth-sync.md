# Urth Sync — encrypted GitHub Gist auto-sync

Urth Sync is an optional layer in the **Urth Folio** backup panels on Character
Builder and Conlang Forge. It saves an encrypted folio to the user's own secret
GitHub Gist and keeps devices in step with a share code. There is no Urth sync
server, account, database or queue.

## What the user does

1. Create a classic GitHub token with only the **`gist`** scope. The UI links to
   GitHub's token form with that scope preselected.
2. Paste the token into **Urth Sync → Set up GitHub auto-sync** and choose
   **Create new encrypted sync**. The app creates a secret (unlisted) Gist and
   shows a share code.
3. To connect another device, create/use a GitHub token there, open the same
   setup panel, paste the token and the share code, and choose **Join existing
   sync**. If that browser already has local work, it asks before replacing it.
4. Edits auto-save locally in IndexedDB immediately and auto-upload to the Gist
   after a short debounce (~2.6 seconds). The page checks GitHub on load, on
   window focus/tab visibility, every 60 seconds and via **Sync now**.
5. **Disconnect sync** removes the token and sync settings from that browser.
   The Gist remains on GitHub; the user can delete it there.

The **local vault stays the working copy**. Sync does not block editing if
GitHub is unreachable; errors appear in the panel and the local data remains.

## Encryption and share code

- The plaintext is the same `urth-folio` record used by exports: all characters
  and all languages.
- A random 256-bit key is generated with `crypto.getRandomValues`.
- `crypto.subtle` encrypts the UTF-8 JSON with **AES-256-GCM** and a fresh
  12-byte IV on every upload.
- The Gist file `urth-folio-sync.json` contains only:

```json
{
  "format": "urth-sync",
  "version": 1,
  "algorithm": "AES-GCM",
  "iv": "<base64url>",
  "ciphertext": "<base64url>"
}
```

- The share code is **`URTH-SYNC-1:<gistId>:<key>`**. It is generated only from
  the Gist id and the random key; it never contains the GitHub token. Losing the
  share code means losing the ability to decrypt the Gist copy (the local vault
  and other Urth Folio exports still work).
- The share code is a secret. A secret Gist is **unlisted, not private**:
  anyone who knows the Gist URL/id can fetch the ciphertext. AES-GCM with the
  share code's key is what protects the contents. Treat the share code like a
  password.
- GitHub keeps Gist revision history; older revisions are older encrypted
  envelopes. Deleting the Gist removes the remote copy from GitHub (subject to
  GitHub's own retention policies).

## GitHub token

- The token is stored in the browser's IndexedDB vault record `sync-config`,
  alongside the share key and sync metadata. It is **not** included in any
  exported folio (HTML, JSON, restore code or forum pack).
- The token is sent only to `https://api.github.com` in an `Authorization:
  Bearer` header.
- The token is not encrypted at rest in the browser vault. Use a token with
  only `gist` scope and revoke it on GitHub when no longer needed.
- The API calls are:
  - `GET /user` — verify the token and show the account name;
  - `POST /gists` — create the secret Gist (`public: false`);
  - `GET /gists/{id}` — read the encrypted file and its revision;
  - `PATCH /gists/{id}` — replace the encrypted file.
- GitHub's API supports CORS for these calls, so the browser talks directly to
  GitHub without a Worker proxy. No Urth server receives the token or archive.

## Sync algorithm

Sync metadata is stored in `sync-config`:

- `gistId`, `gistUrl`, `shareKey`
- `token`, `githubLogin`
- `lastRemoteVersion` — the Gist revision (`history[0].version`) last seen
- `lastSyncedSignature` — fingerprint of the local characters + languages at
  the last successful sync (canonical JSON + FNV-1a; detects edits **and
  deletions**)
- `lastSyncedAt`, `connectedAt`

On each check:

1. Fetch the Gist revision.
2. Compare `remoteChanged = remote.version !== lastRemoteVersion` and
   `localChanged = currentSignature !== lastSyncedSignature`.
3. **Only local changed** → encrypt the current folio and `PATCH` the Gist;
   update `lastRemoteVersion`, `lastSyncedSignature` and `lastSyncedAt`.
4. **Only remote changed** → decrypt the Gist, replace both vault records, and
   update the page through the shared callback.
5. **Both changed** → **conflict**. Nothing is overwritten. The panel shows
   counts for both sides and two explicit choices:
   - *Keep this browser and overwrite GitHub* — encrypts the local copy and
     uploads it.
   - *Load the GitHub version* — confirms, then replaces the local vault with
     the remote copy.
6. **Neither changed** → no-op (manual "Sync now" reports "Already in sync").

The policy is whole-folio, not record-level merge. It is predictable and avoids
silently resurrecting deleted characters or languages. A record-level merge with
tombstones can be added later if needed.

## Local storage

- Vault: IndexedDB `urth-vault` → store `records`:
  - `characters.v1` — `{ version, characters, activeId }`
  - `conlang.v1` — `{ version, projects, activeId }`
  - `folio-meta` — last folio export time
  - `sync-config` — GitHub sync settings and token
- `localStorage` fallback is used only if IndexedDB is unavailable; legacy
  localStorage records are migrated once.
- `navigator.storage.persist()` is offered to reduce browser eviction, but
  exports and sync remain the durable copies.

## Limits and non-goals

- No GitHub OAuth app yet; the user supplies a classic PAT with `gist` scope.
- No automatic GitHub DM sending; the forum DM pack + compose link stays manual.
- No public/shared Urth server storage and no Urth account.
- No AI involvement.
- Secret Gists are unlisted, not private; encryption is the privacy boundary.
- Not a team collaboration/merge tool in version 1; conflicts require a choice.
