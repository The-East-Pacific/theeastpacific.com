# TEP Web

SvelteKit monorepo for TEP's main websites.

## Apps

- `apps/news` - theeastpacific.com
- `apps/portal` - tep.one (TEP Hub)
- `apps/network` - tep.network (Tep Network)
- `apps/ledger` - ledger.theeastpacific.com (public Discord archive)
- `apps/urth` - urth.tep.one (Urth world portal and tools including Passport, Character Builder, Snapshot, Snapshot Check, Founding Office, Neighbors, The Chronicle and Conlang Forge)
- `packages/ui` - shared colors, fonts and site components

Brand colors and typography: https://tep.one/brand

## Development

```bash
npm install
npm run dev:news
npm run dev:portal
npm run dev:network
npm run dev:urth

# Everything
npm run check
npm run build
```

Each app is a static SvelteKit build deployed as a Cloudflare Worker:

```bash
cd apps/news && npm run build && npx wrangler deploy
cd apps/portal && npm run build && npx wrangler deploy
cd apps/network && npm run build && npx wrangler deploy
cd apps/urth && npm run build && npx wrangler deploy
```

Worker names and domain routes are in each app's `wrangler.jsonc`.

### Urth Worker and Snapshot Check

`apps/urth` (urth.tep.one) is public and has no password gate. `/` is the Urth
world portal: a map-led front page with static TEPwiki-sourced facts, the seven
continents, and links to Urth Tools, UrthMaps, UrthAtlas, TEPwiki, the Forum and
Discord. Public tools live under `/tools` (`/tools/passport`, `/tools/characters`, `/tools/snapshot`,
`/tools/snapshot/check`, `/tools/founding-office`, `/tools/neighbors`, `/tools/chronicle`,
`/tools/conlang-forge`, `/tools/how-it-works`); legacy top-level paths 301 to
their `/tools/...` routes in the Worker. The Worker in
`apps/urth/worker/index.js` exposes these API routes:

- `GET /api/check?url=<TEPwiki article link or title>` — fetches the current public
  revision from the TEPwiki API and returns raw wikitext plus revision metadata.
  Only `tep.wiki` / `www.tep.wiki` article links are accepted; the Worker never
  fetches arbitrary URLs and does not store requests. The browser parses the
  infobox and runs the checks in `src/lib/checker.ts`.
- `GET /api/ai/status` and `POST /api/ai/neighbors/brief` — optional public
  fixed-task AI helper for Neighbors (`apps/urth/worker/ai.js`). Disabled unless
  the Worker has `MODAL_AI_URL`, `MODAL_PROXY_TOKEN_ID` and
  `MODAL_PROXY_TOKEN_SECRET`; only selected public TEPwiki pages are sent,
  candidates are quote-verified against the fetched revision and nothing is
  stored. The browser never receives the Modal URL or token.
- `/api/courier/*` — invite-gated, encrypted Urth Courier archive routes
  (`apps/urth/worker/courier.js`); no personal GitHub tokens.
- `/ops/draft-room` and `/api/draft-room/*` — hidden Draft Room gated by shared
  ChatTEP Discord sign-in (`apps/urth/worker/draft-room.js`). Returns 404 unless
  `DRAFT_ROOM_ENABLED=true`; uses `DRAFT_ROOM_SSO_SECRET` (same value in the
  ChatTEP Worker), `DRAFT_ROOM_SESSION_SECRET`, and KV binding `DRAFT_ROOM_KV`.
  Signed-out visitors are redirected to `https://chat.tep.one/auth/draft-room`.
  `POST /api/draft-room/ask` adds FAQ-grounded Standard/Creative AI answers with
  fair usage (75/day/account, 5s cooldown, 150/day global guard). Provider keys
  and models are Worker secrets/vars: `CLOD_API_KEY` + `CLOD_MODEL`,
  `AION_API_KEY` + `AION_MODEL`, `AXFORGE_API_KEY` + `AXFORGE_MODEL`, and
  `SILICONFLOW_API_KEY` + `SILICONFLOW_MODEL` (global `.com` endpoint);
  optional `*_BASE_URL` and budget envs are documented in
  `apps/urth/docs/ai-plan.md`. Set `URTH_PRIVATE_MODE=true` to gate the entire
  site while modules are private; with `URTH_PRIVATE_ACCESS_CODE` set, visitors
  enter that code (`/api/private/unlock`), otherwise the gate uses ChatTEP
  sign-in. Draft Room still requires ChatTEP after the code is entered.

All other requests are served from the static build via the `ASSETS` binding,
except Draft Room page requests, which require a valid Draft Room session first.

### Urth AI tasks (optional; self-hosted LFM3 on Modal)

The tools are deterministic by default. The optional public AI helper is the
fixed neighbor brief in Neighbors (`neighbors.brief`), served through the Worker
and disabled unless the Modal secrets above are configured. It accepts only
selected public TEPwiki page titles, sends one page per model call, requires
exact quotes and drops unverified fields. There is no chat, prompt field,
conversation history or automatic data change.

The same self-hosted `LiquidAI/LFM3-1.7B` vLLM server on Modal
(`apps/urth/modal/app.py`) also serves maintainer-only recipes from
`apps/urth/modal/tasks.py` through `apps/urth/modal/backstage.py`:
`snapshot.review`, `conlang.extract_lexicon`, `chronicle.extract_events`,
`founding.review` and `neighbors.brief`. Each recipe has fixed instructions, a
strict JSON schema and a source-quote verifier. Nothing is applied or published
automatically.

Character Builder and Conlang Forge keep their working data in a browser
IndexedDB vault (`src/lib/vault.ts`) with a localStorage fallback. Because
browser storage is not an archive, both expose **Urth Folio** (`src/lib/folio.ts`,
`src/lib/components/FolioTransfer.svelte`): a portable archive with a readable,
publishable HTML file, JSON backup, compressed restore code, and a
Discourse-ready forum DM pack. No server stores user folios or characters.

An optional **Urth Courier** panel (`src/lib/courier.ts`,
`src/lib/components/CourierPanel.svelte`, Worker routes in
`apps/urth/worker/courier.js`) saves that folio as AES-GCM ciphertext in the
community GitHub archive `The-East-Pacific/urth-courier` and auto-syncs edits
across devices using a Waybill (`URTH-WAY-2:<slot>:<masterKey>`). Members verify
with a maintainer invite code and signed session cookie; no personal GitHub
account is needed. The Worker holds the fine-grained community GitHub token and
never sees plaintext or the Waybill key. Conflicts pause sync until the member
chooses the local or community copy. See
[`apps/urth/docs/urth-courier.md`](apps/urth/docs/urth-courier.md).

Character Builder offers optional real-world name suggestions from the free,
keyless, procedural cuename.com API (`src/lib/name-suggestions.ts`,
`src/lib/components/NameSuggestions.svelte`). Only the selected style, count and
optional gender are sent; it is not an AI service.

The Conlang Forge dictionary blueprint is documented in
[`apps/urth/docs/conlang-dictionary-blueprint.md`](apps/urth/docs/conlang-dictionary-blueprint.md).
All public page and workbench copy, with source file locations for rewriting, is
indexed in [`apps/urth/docs/copy-deck.md`](apps/urth/docs/copy-deck.md).
Deployment, smoke test, proxy-token environment variables, task examples and
cost notes are in [`apps/urth/modal/README.md`](apps/urth/modal/README.md).
The broader public-AI and hidden Draft Room plan is recorded in
[`apps/urth/docs/ai-plan.md`](apps/urth/docs/ai-plan.md).

To publish `urth.tep.one`, the `Deploy Urth` workflow needs `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID` repository secrets for the TEP Cloudflare account that owns the
`tep.one` zone. Without them the workflow builds the app and skips the deploy with a
warning. The Worker config uses a Cloudflare Custom Domain route (`urth.tep.one`) so
DNS and the certificate are created on deploy.

## Content

- News posts: `apps/news/src/content/blog` (synced from the forum, plus hand-written Markdown posts)
- Latest forum topics: `apps/news/src/data/latest-topics.json`
- Portal docs: `apps/portal/src/content/docs` (Markdown world and community pages)

Anyone can add a page by copying a template from [`templates/`](templates/README.md) into the matching folder and editing it in GitHub's web editor. The full walkthrough, frontmatter reference and Markdown basics are in [`CONTRIBUTING.md`](CONTRIBUTING.md).

```bash
npm run templates       # list every page template
npm run check:content   # check titles, dates and leftover placeholders
npm run new -- world urth nation aurora-republic --title "Aurora Republic"
```

New Markdown files add their page, route and sidebar entry automatically. World and community pages read `title`, `description`, `navLabel`, `order`, `updated`, `draft` and `hidden` from their frontmatter; see `CONTRIBUTING.md`.

Refresh content:

```bash
node apps/news/scripts/sync-discourse.mjs
node apps/news/scripts/fetch-forum-topics.mjs
```

GitHub Actions also refresh content and deploy the sites. They need `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets.

## Other sites

- tep.li lives in [The-East-Pacific/url-shortener](https://github.com/The-East-Pacific/url-shortener) (Jekyll on GitHub Pages)
