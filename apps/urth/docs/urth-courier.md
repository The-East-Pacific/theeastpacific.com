# Urth Courier — verified community saving

Urth Courier is the community archive layer for Character Builder and Conlang
Forge. A verified member can save an encrypted Urth Folio to the community's
GitHub archive and open it on other devices with a **Waybill**. Members do not
need personal GitHub accounts, and the Worker never sees plaintext or the
Waybill key.

## Components

- **Community archive repo:** `The-East-Pacific/urth-courier` (private), holding
  only ciphertext at `folios/<slot>.json`.
- **worker/courier.js:** Cloudflare Worker routes for invite verification,
  signed sessions and archive reads/writes/deletes.
- **src/lib/courier.ts:** browser crypto (HKDF + AES-GCM) and API calls.
- **src/lib/components/CourierPanel.svelte:** the panel shown on both tools.
- **scripts/courier-invite.mjs:** maintainer helper to generate invite codes and
  their SHA-256 hashes.

## Verification system: maintainer invite codes

Only verified members can use `/api/courier/archive/*`. Local editing, Urth
Folio exports and all other public tools stay open to everyone.

- Maintainers generate high-entropy invite codes with the helper script.
- The Worker stores only **SHA-256 hashes** in `COURIER_INVITE_HASHES` (comma-
  separated hex). The plaintext codes are handed to members by maintainers and
  are never stored in the repo.
- A member enters a code once. The Worker verifies it (constant-time compare,
  failed-attempt rate limiting) and sets a signed HttpOnly `urth_courier`
  session cookie (SameSite=Lax, Secure on HTTPS, default 30 days).
- The cookie contains the matched invite hash (`k`) and expiry (`exp`), signed
  with `COURIER_SESSION_SECRET` using HMAC-SHA256. No member database exists.
- Every authenticated request re-checks that its invite hash is still present
  in `COURIER_INVITE_HASHES`. Removing a hash from the secret revokes that
  invite's sessions immediately.
- This is the gate for the initial rollout. A later Discord-role or forum-group
  check can replace the invite gate while keeping the same session/cookie and
  archive APIs.

### Maintainer commands

From `apps/urth`:

```bash
# Generate one invite code and its hash (prints the code once)
node scripts/courier-invite.mjs

# Generate several codes at once
node scripts/courier-invite.mjs --count 5

# Set a fresh list of hashes (comma-separated) as a Worker secret
npx wrangler secret put COURIER_INVITE_HASHES
```

Keep the plaintext codes out of git. To revoke one code, remove its hash from
`COURIER_INVITE_HASHES` and re-put the secret (or rotate the whole list). To
revoke all sessions immediately, also rotate `COURIER_SESSION_SECRET`.

## Waybill and encryption

A Waybill has the form:

```
URTH-WAY-2:<slot>:<masterKey>
```

- `masterKey` is 32 random bytes (base64url), generated in the browser.
- HKDF-SHA256 with salt `urth-courier-v2` derives:
  - `authKey` (info `urth-courier-auth`) — sent to the Worker in
    `X-Urth-Auth`, base64url.
  - a 256-bit AES-GCM key (info `urth-courier-encrypt`) — never leaves the
    browser.
- `slot` = base64url(SHA-256(authKey string)). The Worker recomputes this from
  `X-Urth-Auth` and rejects any request whose slot does not match. GitHub file
  names and repository history therefore do not reveal the auth key or master
  key.
- The archive file holds only:

```json
{
  "format": "urth-courier",
  "version": 2,
  "algorithm": "AES-GCM",
  "iv": "<base64url 12 bytes>",
  "ciphertext": "<base64url>"
}
```

- A Waybill is the decryption key plus archive identifier. It should be treated
  like a password. A verified member with a Waybill can open/overwrite that
  archive. The Worker and community GitHub maintainers cannot decrypt it
  without the Waybill.

## API routes

All routes are same-origin under `https://urth.tep.one`.

- `GET /api/courier/status` — reports whether invite verification and archive
  storage are configured, plus the current verification state/expiry.
- `POST /api/courier/auth` `{ code }` — verifies an invite code, sets cookie.
- `POST /api/courier/logout` — clears the cookie.
- `GET /api/courier/archive/:slot` — verified + `X-Urth-Auth`; returns
  `{ envelope, version }`.
- `PUT /api/courier/archive/:slot` — verified + `X-Urth-Auth` + same-origin;
  stores an encrypted envelope, returns `{ version }`.
- `DELETE /api/courier/archive/:slot` — verified + `X-Urth-Auth` +
  same-origin; deletes the current file from the repo branch.

The Worker writes to the community repo through the GitHub Contents API with
`COURIER_GITHUB_TOKEN`. It uses the file's GitHub SHA as the remote version.

## Auto-save behaviour

- Local editing saves to IndexedDB immediately.
- With a verified session and connected archive, edits auto-upload after a
  short debounce (~2.6 seconds).
- The panel also checks on load, window focus/tab visibility, every 60 seconds
  and via **Sync now**.
- Conflicts (both local and community copy changed since last save) pause auto
  save and show two explicit choices: keep this browser and update the archive,
  or load the community copy. Whole-folio conflict policy, not a record merge.
- If the invite session expires or is revoked, sync pauses with a message;
  the member re-enters an invite code to resume. Local data and the Waybill
  remain.
- Limits: max encrypted envelope size defaults to 400 KB
  (`COURIER_MAX_BYTES`), 60 writes/minute per invite, failed invite attempts
  limited to 8 per 10 minutes per IP in Worker memory (plus Cloudflare WAF
  rate limiting recommended).

## Worker secrets / vars

Set on the TEP Digital Cloudflare Worker `tep-urth`:

| Name | Required | Notes |
| --- | --- | --- |
| `COURIER_INVITE_HASHES` | yes | SHA-256 hex hashes, comma separated |
| `COURIER_SESSION_SECRET` | yes | random 32+ bytes for HMAC cookies |
| `COURIER_GITHUB_REPO` | yes | `The-East-Pacific/urth-courier` |
| `COURIER_GITHUB_TOKEN` | yes | fine-grained PAT: Contents read/write on that repo only |
| `COURIER_GITHUB_BRANCH` | no | defaults to `main` |
| `COURIER_SESSION_DAYS` | no | defaults to 30 |
| `COURIER_MAX_BYTES` | no | defaults to 400000 |

## Privacy and limits

- No personal GitHub token, Gist, or account is used by members. The earlier
  personal-GitHub sync flow has been removed; any old `sync-config` record in a
  browser is cleared when the Courier panel loads.
- The community archive repo is private; even if exposed, files are ciphertext
  and file names are slot hashes.
- GitHub keeps commit history, so deleting an archive removes it from the
  current branch but old encrypted versions may remain in history.
- Invite codes are a temporary membership gate. They do not identify a specific
  member unless maintainers issue distinct codes per person and keep a record
  themselves.
- No AI model is involved.
