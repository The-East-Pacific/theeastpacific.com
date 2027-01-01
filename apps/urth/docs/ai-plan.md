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
- Draft Room is **not built** yet; this is the next focus.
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

Hidden, maintainer-only worldbuilding workbench. Not in public nav, not linked
from the site, `noindex`.

### Access and placement

**Clarification (1 January 2027):** Draft Room is intended to be **ChatTEP for
Urth worldbuilding** — community-facing, gated like ChatTEP (Discord sign-in
restricted to TEP Discord members, daily credits/cooldowns), not permanently
maintainer-only. Cloudflare Access is for staging/preview until that gate is
built; do not treat the current 404 gate as the final access model.

- Current route: `/ops/draft-room` (FAQ seed built, unlisted).
- Current Worker gate: returns 404 unless `DRAFT_ROOM_ENABLED=true` and
  `Cf-Access-Jwt-Assertion` is present (or `DRAFT_ROOM_ACCESS_REQUIRED=false` for
  local testing). This is a staging safeguard only.
- Final gate TBD: reuse ChatTEP Discord sign-in/session and membership check, or
  replicate it. Credits/cooldowns may be shared with ChatTEP or separate; confirm
  before implementation.
- If community prompts are accepted, update data rules: explicit disclosure of
  provider data terms, no private/community-secret data, no server-side prompt
  retention unless agreed, FAQ/wiki context only where possible.
- Capacity check required: Aion 20K tokens/day and CLōD 50 requests/day are
  shared provider-account limits; per-user credits and global caps must fit
  within them or more provider capacity/paid fallback is needed.
- No member accounts, no public access, no auto-publishing.

### Features

1. **Worldbuilding FAQ / Codex** — curated FAQ entries, searchable, grouped by
   category. This is the grounding source for Ask and Climate modes.
2. **Worldbuilding Ask** — worldbuilding questions answered by an optional
   cloud AI using selected FAQ entries plus optional pasted notes/public wiki
   context; answers cite FAQ IDs/sources.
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

| Provider | Role | Free tier | Key terms |
| --- | --- | --- | --- |
| **Aion Labs** | Creative/roleplay worldbuilding | 20K tokens/day, 15 RPM; card verification via Stripe, never charged; one card = one account | No training; API prompts/responses not stored; DPA says not written to DB/logs after request; metadata only; EU provider; adults-only/mature content service; free use can change |
| **CLōD** | Default general Q&A | 50 requests + 200K tokens/day; no card; 8K input / 2K output cap | No training; **enable project Zero Data Retention**; ZDR routes only to no-retention providers; metadata retained |
| **OVHcloud AI Endpoints** | Low-volume fallback | Anonymous: 2 RPM per IP per model; no signup/key | Contractual no storage/no training; EU-hosted; billing data only |
| **AxForge** | Privacy-max/EU reserve | 3M tokens/30 days; card verification | No training; prompts/completions never written to disk/logs/backups; in-memory only; EU; token metadata for billing |
| **Vaaya** | ChatTEP fallback replacement | 200K tokens/day, 30 RPM; GitHub ≥90 days; no card | No training; upstream doesn't keep prompts; metadata + system prompt hash + scrubbed first 200 chars of first user message retained by Vaaya; flagged accounts full request 7 days |

Not for Draft Room: Google Gemini free (prompts improve products outside
EEA/UK/CH), OpenRouter free (providers may train/log), NVIDIA NIM (trial; no
confidential data; logged), Kilo Code (routes may log), ModelScope/SiliconFlow
(real-name/China access), deRouter/LLM7/FLOPMesh/Gonka (unknown/undocumented or
decentralized hosts), Runcrate/InferDex/Cohere (upstream/terms caveats; only
labeled experiments if ever used).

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

### Draft Room architecture (planned)

- Hidden Svelte page, Cloudflare Access protected; no public nav links.
- Worker API routes, e.g.:
  - `GET /api/draft-room/status` — which providers are configured; no keys.
  - `POST /api/draft-room/ask` — fixed server-side prompt + FAQ context +
    selected provider; no browser keys; no stored prompt history.
- Provider adapter table in Worker for OpenAI-compatible chat endpoints:
  - Aion `https://api.aionlabs.ai/v1` (`AION_API_KEY`, configurable model)
  - CLōD `https://api.clod.io/v1` (`CLOD_API_KEY`)
  - AxForge `https://api.axforge.ai/v1` (`AXFORGE_API_KEY`)
  - OVH `https://oai.endpoints.kepler.ai.cloud.ovh.net/v1` (anonymous; test
    2 RPM/IP from Worker egress)
- Rate/size caps in Worker; output labelled draft/not canon; copy/download
  only; no server-side conversation storage.
- FAQ lookup can be client-side keyword/category matching; send only the
  matched FAQ entries as context. Later optional embeddings/search if needed.
- “Fine tuning” means FAQ curation, few-shot examples, retrieval and fixed
  prompts — not training weights on community content.

### Build order

1. **FAQ data + hidden FAQ browser** — **done** (`/ops/draft-room` with 12 seed
   entries, search and category filters; Worker gate keeps it 404 until enabled).
2. Cloudflare Access setup + `DRAFT_ROOM_ENABLED=true`, then `status` route.
3. Ask mode: CLōD (ZDR) default, Aion creative option, AxForge reserve, OVH
   fallback; FAQ context and citations.
4. Climate guided mode using FAQ entries and structured follow-up fields.
5. Draft templates / rework / checks.
6. Model bench; optional Modal `worldbuilding.faq` proposal job.

### Open items before/while building Draft Room

- Confirm Cloudflare Access setup and exact hidden route.
- Create provider accounts/keys; confirm Aion card verification and model IDs.
- Finalise initial FAQ source list and seed entries.
- Decide whether FAQ JSON lives in the public site repo or a private repo.
- Add Worker/API tests with mocked providers before enabling keys.

## Key files

- Public AI Worker: `apps/urth/worker/ai.js`, `worker/wiki.js`,
  `worker/index.js`, `worker/ai.test.mjs`
- Neighbors page: `apps/urth/src/routes/tools/neighbors/+page.svelte`
- Modal app/tasks/CLI: `apps/urth/modal/app.py`, `modal/tasks.py`,
  `modal/backstage.py`, `modal/README.md`
- Policy page: `apps/urth/src/routes/tools/how-it-works/+page.svelte`
- Copy deck: `apps/urth/docs/copy-deck.md`
