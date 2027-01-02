# Urth AI planning notes

Working brief for compaction and handoff. Last updated: 1 January 2027.

This file records the agreed AI plan for the public Urth tools and the hidden
**Draft Room** tool. Keep it current when implementation changes.

## Current state

### Implemented and live

- **Neighbors** standalone tool at `/tools/neighbors`:
  - deterministic side-by-side comparison of selected bordering nations from
    current public TEPwiki infoboxes
  - Copy Markdown / Download `.md` / Print
  - no account, no stored data
- Optional **AI neighbor brief** in Neighbors:
  - UI only appears when `GET /api/ai/status` returns `enabled: true`
  - Worker route: `POST /api/ai/neighbors/brief` with
    `{ "pages": ["Public Title", ...] }` (1–5 pages)
  - fixed task `neighbors.brief`: one page per model call, four fields
    (`government`, `geography`, `populationEconomy`, `context`), each with a
    value and exact quote
  - Worker verifies quotes against the fetched wikitext (raw or
    markup-stripped), drops unsupported fields, returns revision links
  - disabled unless Worker secrets are set:
    `MODAL_AI_URL`, `MODAL_PROXY_TOKEN_ID`, `MODAL_PROXY_TOKEN_SECRET`
    (optional `MODAL_MODEL_NAME`, default `lfm3`)
- Modal/backstage pieces:
  - `apps/urth/modal/app.py` — private LFM3-1.7B vLLM Server on Modal L4
  - `apps/urth/modal/tasks.py` — recipes: `snapshot.review`,
    `conlang.extract_lexicon`, `chronicle.extract_events`, `founding.review`,
    `neighbors.brief`
  - `apps/urth/modal/backstage.py` — maintainer CLI and report writer
  - Python tests: `apps/urth/modal/test_tasks.py` (9 passing)
  - Worker AI tests: `apps/urth/worker/ai.test.mjs` (5 passing)
- `/tools/how-it-works` has a compact “Optional AI” section; public policy is
  deliberately short and not AI-dominated.
- Tool pages keep short useful intros/notes; large unnecessary explainers were
  removed or rolled back. Conlang Forge remains AI-free.

### Not yet deployed / not yet built

- Modal app is **not deployed** yet; no Modal credentials were available at last
  check. Worker AI status currently returns `{"ok":true,"enabled":false}`.
- Usage limits are **not implemented** (see below).
- Public-module AI options beyond Neighbors are **planned, not wired**.
- Draft Room FAQ seed + shared ChatTEP sign-in gate are **live**:
  `/ops/draft-room` redirects signed-out visitors to ChatTEP; real Discord login
  was confirmed. Ask v1 (fair-use ledger, FAQ retrieval, provider adapters, UI)
  is **deployed** (Urth version `98fe3cc6-cc40-4196-8bd4-b5f06af75a2d`);
  CLōD (`clod/qwen3p5-9b`), Aion (`aion-labs/aion-3.5`) and AxForge
  (`qwen3.8-flash-next`) keys/model IDs are configured, so Standard and Creative
  modes report available. SiliconFlow is pending; live Ask provider test still
  needed.
- Courier live storage still needs `COURIER_GITHUB_TOKEN` (separate work).

## Public site AI plan

Rule: every public tool works deterministically without AI. AI is optional,
fixed-task only, with no chat box, no free-form prompt and no automatic data
changes.

| Tool | Optional AI option | Fixed task | Status |
| --- | --- | --- | --- |
| Urth Passport | Brief my matches | `passport.brief_places` | planned |
| Character Builder | Check this sheet for gaps | `character.check` | planned |
| Urth Snapshot | AI page review | `snapshot.review` | planned |
| Snapshot Check | AI page review | `snapshot.review` | planned |
| Founding Office | Review sketch against public pages | `founding.review` | planned |
| The Chronicle | Find dated events on a page | `chronicle.extract_events` | planned |
| Conlang Forge | — | AI-free | decided |
| Neighbors (standalone) | Create neighbor brief | `neighbors.brief` | **live** |

Public guardrails:

- Model: private/self-hosted **LFM3-1.7B on Modal**, not an external AI API for
  the public Neighbors helper.
- Only public TEPwiki pages go to the model; no member data, Discord/forum
  prose, private drafts or Courier content.
- No training; model request/access logging disabled in vLLM.
- Output is candidate text with exact quotes and revision links; nothing is
  applied or published automatically.
- No public chatbot, no writing helper, no free-form prompt endpoint.

### Planned public usage limits (not built)

Agreed starting proposal:

- max 5 neighbor pages per request (already enforced)
- 10 page briefs/day per visitor (hashed IP)
- 50 page briefs/day globally (initial)
- 30 second cooldown per visitor between AI requests
- one L4 container maximum (`max_containers=1`)
- Modal workspace budget cap (e.g. $10–$20/month for pilot)
- `AI_ENABLED` master switch in addition to secrets
- Worker returns `429` with a clear message; deterministic tools never limited

Enforcement requires a small state binding (Durable Object preferred; KV
acceptable for soft limits) plus a Cloudflare rate-limit rule on `/api/ai/*`.
None of this is wired yet.

## Draft Room plan

Hidden, **ChatTEP-gated** worldbuilding workbench. Not in public nav, not linked
from the site, `noindex`.

### Access and placement

**Clarification (1 January 2027):** Draft Room is **ChatTEP for Urth
worldbuilding** — community-facing, using ChatTEP's existing Discord sign-in and
allowed-guild membership check. It is not maintainer-only and does not use a
Cloudflare Access allowlist. Cloudflare Access is not part of the final gate.

Shared gate design (ChatTEP as identity provider, no shared long-lived cookie):

- ChatTEP owns Discord OAuth and the `ALLOWED_GUILD_IDS` membership check.
- Draft Room sends signed-out visitors to `https://chat.tep.one/auth/draft-room`.
- ChatTEP signs a short-lived (120s) handoff token with
  `DRAFT_ROOM_SSO_SECRET`, audience `urth-draft-room`, and redirects to
  `https://urth.tep.one/api/draft-room/auth/callback?token=...`.
- Urth verifies the token, consumes its nonce in `DRAFT_ROOM_KV`, and sets a
  host-only `urth_draft_room_session` cookie (7 days by default). ChatTEP's own
  `chattep_session` cookie stays host-only, and its `SESSION_SECRET` is not
  shared with Urth.
- If the ChatTEP session already exists, `/auth/draft-room` returns immediately
  without another Discord prompt. If not, ChatTEP's normal OAuth flow runs and
  returns to Draft Room; it also sets the normal ChatTEP cookie.
- Draft Room has no Discord client secret and needs no new Discord OAuth
  redirect URI. Auth errors redirect back to `/ops/draft-room?auth_error=...`,
  which shows a safe retry page without serving the FAQ.
- `DRAFT_ROOM_ENABLED` remains the deploy switch: when unset/false, all Draft
  Room page and API paths return 404. When true, signed-out pages redirect to
  ChatTEP; `/api/draft-room/me` returns 401.

### Temporary private mode (Jan 2027)

While modules are being built, `URTH_PRIVATE_MODE=true` gates the **entire Urth
site** including pages, APIs and static assets. **Enabled live on 2 Jan 2027**
(Urth version `fd821a5b-fe33-485f-9e02-704be63d5afc` with access-code gate active;
ChatTEP version `a8c808d5-29fb-4b02-a76e-d0611cee4939` carries `next` through
the handoff). The access code lives only in the `URTH_PRIVATE_ACCESS_CODE`
Worker secret, not in git.

There are two private-mode variants:

1. **Access code (active when `URTH_PRIVATE_ACCESS_CODE` is set)**
   - Visitors see an inline code form; `POST /api/private/unlock` with the code
     sets a signed host-only `urth_private_access` cookie (7 days by default).
   - The cookie payload includes a hash of the current code, so changing the
     secret invalidates old cookies.
   - Unauthenticated API requests return `401 private_access_required`.
   - Wrong codes are rate limited per hashed client IP (15 failures per 15 min
     by default, configurable with `URTH_PRIVATE_CODE_MAX_FAILURES`).
   - `URTH_PRIVATE_SESSION_SECRET` optionally signs the cookie; falls back to
     `DRAFT_ROOM_SESSION_SECRET`. `URTH_PRIVATE_ACCESS_DAYS` defaults to 7.
   - Draft Room still keeps its separate ChatTEP sign-in gate after the code is
     entered; public modules do not need ChatTEP.
2. **ChatTEP sign-in (used only when `URTH_PRIVATE_ACCESS_CODE` is not set)**
   - Signed-out page requests redirect to
     `https://chat.tep.one/auth/draft-room?next=<current path and query>`.
   - ChatTEP validates `next` as a same-origin relative path, carries it in the
     signed handoff token, and Urth redirects there after setting the session.
   - Signed-out API requests return `401 not_logged_in`.
   - Optional `URTH_PRIVATE_ALLOWED_IDS` (comma/space-separated Discord user IDs)
     restricts access to specific accounts; other signed-in ChatTEP users get a
     403 private page.

All private-mode responses get `X-Robots-Tag: noindex, nofollow`. ChatTEP itself
(`chat.tep.one`) remains public; only `urth.tep.one` is locked. Unset
`URTH_PRIVATE_MODE` (or set it to anything other than `true`) to reopen the site.
Default is off.

Urth Worker secrets/bindings needed:
`DRAFT_ROOM_SSO_SECRET` (same value in both Workers),
`DRAFT_ROOM_SESSION_SECRET` (Urth only), and KV binding `DRAFT_ROOM_KV`.
Optional: `CHATTEP_AUTH_URL` override, `DRAFT_ROOM_SESSION_DAYS` (default 7).
ChatTEP needs `DRAFT_ROOM_SSO_SECRET` and optional `DRAFT_ROOM_ORIGIN`.

Draft Room uses **fair usage**, not visible credits, and its counters are
separate from ChatTEP's 150/day bucket. All counters live in `DRAFT_ROOM_KV`
keyed by Discord user ID (or provider/day):

- 75 AI answers/day per account (`DRAFT_ROOM_DAILY_AI_LIMIT`), resets 00:00 UTC
- 5 second per-user cooldown (`DRAFT_ROOM_COOLDOWN_SECONDS`)
- 150 AI answers/day global guard (`DRAFT_ROOM_GLOBAL_DAILY_LIMIT`)
- FAQ browsing, FAQ direct matches and deterministic tools are free
- No visible credit balance; show only a near-limit note and clear limit/capacity
  messages with reset time
- Client-facing 429 errors: `fair_use_limit`, `capacity_reached`, `cooldown`

Provider daily sub-budgets (shared across all users, enforced in Worker):

- CLōD: 50 requests + 200K tokens/day
- Aion Labs: 20K tokens/day (creative)
- AxForge: 95K tokens/day + 2.85M tokens/UTC month (keeps the 3M/30-day pool
  spread across the period; 5% safety buffer)
- SiliconFlow (global `.com`): default 50K tokens/day + 1.5M tokens/UTC month,
  env-configurable until the account's actual quota is confirmed
- Reserve estimated tokens before a call, reconcile with provider usage after,
  refund failed attempts to the next provider, skip exhausted providers
- If both configured providers in a mode are exhausted or fail, return the
  capacity/unavailable message and keep FAQ available

Data/capacity rules still apply:

- Community prompts need explicit disclosure of provider data terms, no
  private/community-secret data, no server-side prompt retention unless agreed,
  FAQ/wiki context only where possible.
- Ask v1 is FAQ + typed question only; pasted notes are deferred until privacy
  wording is settled.
- No public anonymous access and no auto-publishing.

### Features

1. **Worldbuilding FAQ / Codex** — curated FAQ entries, searchable, grouped by
   category. This is the grounding source for Ask and Climate modes.
2. **Worldbuilding Ask** — worldbuilding questions answered by an optional
   cloud AI using the top 3 matching FAQ entries; answers cite FAQ IDs/sources.
   v1 is FAQ + typed question only, with Standard and Creative modes; pasted
   notes/public wiki context are deferred.
3. **Climate guided mode** — ask a climate/worldbuilding question; prompt for
   missing geography inputs and produce a cited climate profile, not a canon
   ruling.
4. **Draft templates** — nation, culture, religion, city/settlement, region,
   faction, character, treaty/conflict, timeline, flag description.
5. **Rework / variant** — work on pasted text (internal only).
6. **Worldbuilding checks** — contradictions, missing basics, reader questions,
   structured fact sheet.
7. **Model bench** — compare providers/models on the same prompt; latency/cost
   metadata where available.

Start with **FAQ + Ask + Climate mode**; add drafts and bench later.

### FAQ / Codex

- Static reviewed JSON in the repo (e.g. `worldbuilding-faq.json`), or private
  repo if needed. Not generated on every request.
- Entry shape: `id`, `category`, `question`, `shortAnswer`, `details`,
  `examples`, `sources`, `updated`, `reviewed`.
- Sources: public TEPwiki revisions and maintainer-written public worldbuilding
  guides only. No forum roleplay prose, Discord, Ledger or private notes.
- A maintainer-run Modal recipe `worldbuilding.faq` (same pattern as
  ChatTEP's Codex) can propose entries/updates from an allowlist; maintainer
  reviews and merges diffs. Nothing auto-published.
- Initial categories: climate & biomes, geography, population & cities,
  economy & trade, government & law, culture & religion, history & chronology,
  cartography & maps, story & roleplay.

### Climate guided mode

Ask for missing inputs, then return a sketch:

- hemisphere and latitude band
- coast/inland/continentality
- prevailing winds
- mountains/rain shadows
- warm/cold ocean currents
- elevation and region size
- seasonal notes, likely biomes, agriculture, settlement implications
- uncertainty and sources; no canon claim

A structured input/checklist layer can sit in front of the AI; later a
deterministic climate-band helper could produce a baseline for the model to
explain.

### Draft Room provider lineup (terms reviewed 1 Jan 2027)

Provider keys are Worker secrets; browser never sees them. Provider picker is
explicit; no free-tier multi-account evasion. Review terms again before use;
free tiers change.

Routing in Ask v1: Standard = CLōD -> AxForge -> SiliconFlow; Creative =
Aion -> AxForge -> SiliconFlow. Aion is reserved for creative mode; AxForge is
the shared reserve with a 95K token/day sub-budget; SiliconFlow is the final
fallback on the global `.com` endpoint (`https://api.siliconflow.com/v1`).
SiliconFlow `.cn` is not used; its free tier requires China phone/real-name
verification, and keys/terms differ from `.com`. Provider keys and model IDs
still need to be added before Ask becomes live.

Tuning env vars (defaults): `DRAFT_ROOM_DAILY_AI_LIMIT` (75),
`DRAFT_ROOM_GLOBAL_DAILY_LIMIT` (150), `DRAFT_ROOM_COOLDOWN_SECONDS` (5),
`DRAFT_ROOM_MAX_OUTPUT_TOKENS` (300), `CLOD_DAILY_REQUESTS` (50),
`CLOD_DAILY_TOKENS` (200000), `AION_DAILY_TOKENS` (20000),
`AXFORGE_DAILY_TOKENS` (95000), `AXFORGE_PERIOD_TOKENS` (2850000),
`SILICONFLOW_DAILY_TOKENS` (50000), `SILICONFLOW_PERIOD_TOKENS` (1500000).

| Provider | Role | Free tier | Key terms |
| --- | --- | --- | --- |
| **Aion Labs** | Creative/roleplay worldbuilding | 20K tokens/day, 15 RPM; card verification via Stripe, never charged; one card = one account | No training; API prompts/responses not stored; DPA says not written to DB/logs after request; metadata only; EU provider; adults-only/mature content service; free use can change |
| **CLōD** | Default general Q&A | 50 requests + 200K tokens/day; no card; 8K input / 2K output cap | No training; **enable project Zero Data Retention**; ZDR routes only to no-retention providers; metadata retained |
| **AxForge** | Privacy-max/EU reserve | 3M tokens/30 days; card verification | No training; prompts/completions never written to disk/logs/backups; in-memory only; EU; token metadata for billing |
| **SiliconFlow (global .com)** | Final fallback/reserve | Account-dependent free/credits; exact limits not yet confirmed; use budget envs | Global `.com` terms: interaction data used only to provide the service, no obligation to store; no explicit no-training clause or DPA; keys separate from `.cn`; maintainer reviewed and accepted Jan 2027 |
| **Vaaya** | ChatTEP fallback replacement | 200K tokens/day, 30 RPM; GitHub ≥90 days; no card | No training; upstream doesn't keep prompts; metadata + system prompt hash + scrubbed first 200 chars of first user message retained by Vaaya; flagged accounts full request 7 days |

Not for Draft Room: OVHcloud AI Endpoints (anonymous 2 RPM per IP is too limited
and unpredictable as a shared fallback; removed from the lineup), Google Gemini
free (prompts improve products outside EEA/UK/CH), OpenRouter free (providers
may train/log), NVIDIA NIM (trial; no confidential data; logged), Kilo Code
(routes may log), ModelScope (real-name/China access), SiliconFlow `.cn`
(real-name/China access; use approved global `.com` only),
deRouter/LLM7/FLOPMesh/Gonka (unknown/undocumented or decentralized hosts),
Runcrate/InferDex/Cohere (upstream/terms caveats; only labeled experiments if
ever used).

### ChatTEP allocation (separate service)

- Keep **GLM Flash** as ChatTEP primary (best free quality/quota balance).
- Keep **Groq** fallback.
- Proposed replacement for **Gemini**: **Vaaya** (or **AxForge** if Vaaya
  eligibility/metadata is not acceptable).
- OpenRouter remains optional; free providers may log/train, so review if it
  remains in ChatTEP.
- Retire Gemini free fallback.
- Do **not** share ChatTEP keys/quotas with Draft Room; each service gets its
  own key and provider allocation. No duplicate accounts to evade free limits.

### Draft Room architecture (implemented)

- Hidden Svelte page, ChatTEP-gated; no public nav links. Ask panel appears only
  when at least one provider mode is configured.
- Worker API routes:
  - `GET /api/draft-room/status` — **implemented**; enabled/auth/signedIn, plus
    AI mode availability; no keys.
  - `GET /api/draft-room/me` — **implemented**; signed-in Discord identity,
    fair-use state and AI mode availability.
  - `GET /api/draft-room/auth/login`, `GET /api/draft-room/auth/callback`,
    `POST /api/draft-room/auth/logout` — **implemented** shared ChatTEP gate.
  - `POST /api/draft-room/ask` — **implemented**; session required, fixed
    server-side prompt + top 3 FAQ excerpts + mode (`standard`/`creative`); no
    browser keys; no stored prompts/answers.
- Provider adapters in `worker/draft-room-ask.js` for OpenAI-compatible chat
  endpoints:
  - Aion `https://api.aionlabs.ai/v1` (`AION_API_KEY` + `AION_MODEL`)
  - CLōD `https://api.clod.io/v1` (`CLOD_API_KEY` + `CLOD_MODEL`)
  - AxForge `https://api.axforge.ai/v1` (`AXFORGE_API_KEY` + `AXFORGE_MODEL`)
  - SiliconFlow `https://api.siliconflow.com/v1` (`SILICONFLOW_API_KEY` +
    `SILICONFLOW_MODEL`)
  - Base URLs can be overridden with `*_BASE_URL` env vars.
- Prompt/output caps: max question 800 chars, top 3 FAQ entries, details trimmed
  to 320 chars, output max 300 tokens; output labelled AI draft/not canon; copy
  and download Markdown; no server-side conversation storage.
- FAQ retrieval is local keyword/category scoring in the Worker; no embeddings
  yet. Unmatched questions return a deterministic FAQ suggestion without
  calling a provider or consuming fair use.
- “Fine tuning” means FAQ curation, few-shot examples, retrieval and fixed
  prompts — not training weights on community content.

### Build order

1. **FAQ data + hidden FAQ browser** — **done** (`/ops/draft-room` with 12 seed
   entries, search and category filters; Worker gate keeps it 404 until enabled).
2. **Shared ChatTEP SSO gate + status/me routes** — **live** (ChatTEP
   `/auth/draft-room` + handoff; Urth `worker/draft-room.js`,
   `worker/draft-room.test.mjs`). ChatTEP version `c77bb887-a99d-4870-8807-2b0ffc818cd8`,
   Urth version `1e5ccbae-a7a4-487e-bae5-1cdfff7fe67f` before enabling, then
   `DRAFT_ROOM_ENABLED=true`. Real Discord login confirmed by maintainer.
3. **Ask v1** — **deployed** as Urth version
   `98fe3cc6-cc40-4196-8bd4-b5f06af75a2d` (fair-use ledger, cooldown, global
   guard, provider budgets/fallback, FAQ retrieval/citations, Ask UI). CLōD and
   Aion and AxForge (`qwen3.8-flash-next`) are configured; pending: live
   provider smoke test and SiliconFlow keys/model later. This replaces visible
   credits with fair usage.
4. Climate guided mode using FAQ entries and structured follow-up fields.
5. Draft templates / rework / checks.
6. Model bench; optional Modal `worldbuilding.faq` proposal job.

### Open items before/while building Draft Room

- Test live CLōD Standard, Aion Creative and AxForge fallback answers from
  `/ops/draft-room`; check provider model IDs, latency, responses and fair-use
  counters.
- Add SiliconFlow `.com` key/model ID later and confirm/adjust its token budgets
  (defaults 50K/day, 1.5M/month).
- Finalise initial FAQ source list and seed entries.
- Decide whether FAQ JSON lives in the public site repo or a private repo.
- Climate guided mode next; pasted notes later with settled privacy wording.

## Key files

- Public AI Worker: `apps/urth/worker/ai.js`, `worker/wiki.js`,
  `worker/index.js`, `worker/ai.test.mjs`
- Draft Room Worker gate/SSO: `apps/urth/worker/draft-room.js`,
  `worker/draft-room.test.mjs`, `worker/index.js`
- Draft Room Ask/fair-use/providers: `apps/urth/worker/draft-room-ask.js`,
  `worker/draft-room-ask.test.mjs`
- Draft Room FAQ seed: `apps/urth/src/routes/ops/draft-room/+page.svelte`,
  `apps/urth/src/lib/data/worldbuilding-faq.json`
- ChatTEP shared sign-in: `chattep` repo `src/web.ts` (`/auth/draft-room`)
- Neighbors page: `apps/urth/src/routes/tools/neighbors/+page.svelte`
- Modal app/tasks/CLI: `apps/urth/modal/app.py`, `modal/tasks.py`,
  `modal/backstage.py`, `modal/README.md`
- Policy page: `apps/urth/src/routes/tools/how-it-works/+page.svelte`
- Copy deck: `apps/urth/docs/copy-deck.md`
