# Urth AI tasks (Modal + LFM3)

This folder runs the self-hosted model for the **optional public Neighbors
brief** and **maintainer-only backstage recipes**. No AI output is published or
applied automatically.

The principle is **one model, fixed task recipes**:

- **Model:** `LiquidAI/LFM3-1.7B` served with vLLM 0.34.0 (native LFM3 support)
  on one Modal L4 Server. The same model serves every task.
- **Hardware:** scale-to-zero (`min_containers=0`), 2-minute scaledown window,
  vLLM sleep mode + Modal GPU memory snapshot for faster later cold starts.
- **Access:** private by default; requires a Modal Proxy Token. The site Worker
  (optional Neighbors brief) and maintainer CLI call it with proxy-token headers;
  the browser never receives the Server URL or token.
- **No external AI API:** Liquid AI never receives prompts. Model weights live on
  a Modal Volume.
- **No training on community content.**
- **Recipes live in `tasks.py`:** a task name selects fixed instructions, a
  strict JSON schema and a quote verifier. Callers send structured input and
  public TEPwiki sources; they do not send arbitrary system prompts.
- **Verification in code:** every candidate must cite a source id and carry an
  exact quote. The verifier checks the quote against that source (raw or
  markup-stripped) and drops anything that does not match.
- **Human boundary:** output is a candidate report for a maintainer or
  conlanger. Nothing is written to the site, the wiki, cards or datasets.

## Task recipes

| Task | What it does | Output shape |
| --- | --- | --- |
| `snapshot.review` | Find factual inconsistencies inside a public TEPwiki page | `findings[]` with field, note, severity, exact quote, sourceId |
| `conlang.extract_lexicon` | Extract source-backed headword/meaning rows from a public conlang page for conlanger review | `entries[]` matching the Conlang Forge dictionary blueprint (headword, gloss, kind, part of speech, optional romanization/IPA/notes, quote, sourceId) |
| `chronicle.extract_events` | Extract explicitly dated events from public historical pages | `events[]` with date, actors, places, label, confidence, quote, sourceId |
| `founding.review` | Review a founding sketch against supplied public wiki sources | `notes[]` with topic, note, severity, exact quote, sourceId - never an approval |
| `neighbors.brief` | Make a short quoted brief for one public nation page | `government`, `geography`, `populationEconomy`, `context` slots, each with `value` and exact `quote`; used by the optional public Neighbors helper and the CLI |

Adding another backstage module means adding one `Recipe` to `RECIPES` in
`tasks.py` (instructions, schema, prompt builder, verifier) and, if it is to be
public, a fixed allowlisted task in `worker/ai.js`. No new model or server is
needed.

## Public optional helper

Neighbors calls `POST /api/ai/neighbors/brief` with `{ "pages": ["Title", ...] }`
(1-5 public TEPwiki pages). The Worker:
- accepts only that fixed task and title list; no prompt, messages or model parameters;
- fetches the current public revision of each page from TEPwiki;
- calls the private Modal Server one page at a time with the fixed
  `neighbors.brief` prompt and JSON schema;
- verifies each non-empty field's quote against the fetched wikitext (raw or
  markup-stripped) and drops unsupported fields;
- returns structured briefs with revision links; nothing is stored.

The helper is off unless the Worker has these secrets/vars:
`MODAL_AI_URL`, `MODAL_PROXY_TOKEN_ID`, `MODAL_PROXY_TOKEN_SECRET` (optional
`MODAL_MODEL_NAME`, default `lfm3`). The browser never sees them. Set them from
`apps/urth` after the Modal app is deployed:

```powershell
npx wrangler secret put MODAL_AI_URL
npx wrangler secret put MODAL_PROXY_TOKEN_ID
npx wrangler secret put MODAL_PROXY_TOKEN_SECRET
```

The public helper does not crawl the web, chat, generate copy or write data.
The CLI recipes remain maintainer-only.

## Deploy

Requires the Modal CLI and a login to the TEP workspace (`modal token new`, or
`MODAL_TOKEN_ID` / `MODAL_TOKEN_SECRET` in the environment).

```bash
modal deploy apps/urth/modal/app.py
```

The first deploy builds the image and downloads LFM3 weights into the
`urth-lfm3-hf-cache` Volume. Record the printed Server URL
(`https://<workspace>--urth-ai-...modal.direct`). Memory snapshots are created
over the first few cold starts.

### Smoke test

```bash
modal run apps/urth/modal/app.py::test
```

## Run a task

Create a Modal Proxy Token for the workspace (Modal dashboard → Settings →
Proxy Tokens, or `modal workspace proxy-tokens create`), then export:

```bash
export MODAL_AI_URL="https://<workspace>--urth-ai-...modal.direct"
export MODAL_PROXY_TOKEN_ID="wk-..."
export MODAL_PROXY_TOKEN_SECRET="ws-..."
# optional: export MODAL_MODEL_NAME=lfm3
```

Run one recipe against one or more public TEPwiki pages:

```bash
python apps/urth/modal/backstage.py snapshot.review https://tep.wiki/wiki/Free_Pax_States --out review-candidates.json
python apps/urth/modal/backstage.py conlang.extract_lexicon Packilvanian_language --out lexicon-candidates.json
python apps/urth/modal/backstage.py chronicle.extract_events "Great Morstaybishlia" --out chronicle-candidates.json
python apps/urth/modal/backstage.py founding.review "South Hills" --input sketch.json --out founding-notes.json
python apps/urth/modal/backstage.py neighbors.brief "South Hills" --out neighbor-brief.json
```

Each recipe accepts public TEPwiki links or titles. Repeat sources for multi-page
tasks such as `founding.review`. `--input` takes a JSON object with structured
input (for example a founding sketch, or `{"focus": "food words"}`). The old
`backstage_review.py` command remains as a wrapper for `snapshot.review`.

The report includes the task, source revisions, model name, verified candidates
and the number of unverified suggestions that were dropped. A maintainer reads
it by hand.

## Tests

```bash
python apps/urth/modal/test_tasks.py
```

The tests use fake source text and do not require Modal credentials or network
access. They check recipe lookup, schema shape, source ids, quote matching and
dropping of invented candidates.

## Cost / safety notes

- Modal Starter includes $30/month of compute credit. An L4 Server is billed
  per second while awake, including startup and the 2-minute scaledown window.
  Set a workspace budget/usage limit in Modal if you want a hard cap.
- Keep `min_containers=0` to avoid idle GPU charges. The first request after
  idle can take several seconds while the Server restores or wakes; the CLI
  waits and reports a clear error if the container is still starting.
- Never send private or member-authored text through this helper. It is meant
  only for public TEPwiki articles and maintainer-authored structured sketches.
- Public tools are deterministic by default. The only public AI route is the
  fixed `neighbors.brief` task in Neighbors, disabled unless the Worker has the
  Modal URL and proxy-token secrets. There is no chat, prompt field or free-form
  endpoint.
