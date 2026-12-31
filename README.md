# TEP Web

SvelteKit monorepo for TEP's main websites.

## Apps

- `apps/news` - theeastpacific.com
- `apps/portal` - tep.one (TEP Hub)
- `apps/network` - tep.network (Tep Network)
- `apps/ledger` - ledger.theeastpacific.com (public Discord archive)
- `apps/urth` - urth.tep.one (Urth Passport, Urth Snapshot cards and Snapshot Check)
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

`apps/urth` (urth.tep.one) is public and has no password gate. Its Worker in
`apps/urth/worker/index.js` exposes one API route:

- `GET /api/check?url=<TEPwiki article link or title>` — fetches the current public
  revision from the TEPwiki API and returns raw wikitext plus revision metadata.
  Only `tep.wiki` / `www.tep.wiki` article links are accepted; the Worker never
  fetches arbitrary URLs and does not store requests. The browser parses the
  infobox and runs the checks in `src/lib/checker.ts`.

All other requests are served from the static build via the `ASSETS` binding.

### Urth AI cross-check (optional)

Snapshot Check has an optional AI cross-check button backed by
`POST /api/ai-check`. It calls a self-hosted `LiquidAI/LFM3-1.7B` vLLM server on
Modal (`apps/urth/modal/app.py`), returns strict JSON findings, and drops any
finding whose quote is not found in the public TEPwiki page. The Worker needs
three secrets (or `.dev.vars` values for local development):

- `MODAL_AI_URL` — deployed Modal Server URL, without a trailing slash
- `MODAL_PROXY_TOKEN_ID` — Modal proxy token ID (`wk-...`)
- `MODAL_PROXY_TOKEN_SECRET` — Modal proxy token secret

Without them, `/api/ai-check` returns `503 ai_not_configured` and the page shows a
plain “not connected in this deployment yet” message. Deployment, smoke test and
cost notes are in [`apps/urth/modal/README.md`](apps/urth/modal/README.md).

To publish `urth.tep.one`, the `Deploy Urth` workflow needs `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID` repository secrets for the TEP Cloudflare account that owns the
`tep.one` zone. Without them the workflow builds the app and skips the deploy with a
warning. The Worker config uses a Cloudflare Custom Domain route (`urth.tep.one`) so
DNS and the certificate are created on deploy.

## Content

- News posts: `apps/news/src/content/blog` (synced from the forum)
- Latest forum topics: `apps/news/src/data/latest-topics.json`
- Portal docs: `apps/portal/src/content/docs`

Refresh content:

```bash
node apps/news/scripts/sync-discourse.mjs
node apps/news/scripts/fetch-forum-topics.mjs
```

GitHub Actions also refresh content and deploy the sites. They need `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets.

## Other sites

- tep.li lives in [The-East-Pacific/url-shortener](https://github.com/The-East-Pacific/url-shortener) (Jekyll on GitHub Pages)
