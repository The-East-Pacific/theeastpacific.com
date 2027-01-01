# Urth tools — copy deck

This is the editable copy deck for the public Urth pages and the shared workbench
components. Headings, intros, notes and footers are listed with the file that
contains them. Functional labels (field names, button labels, validation
messages, table headers, dialog text) are intentionally not listed; they live in
the same files and can stay neutral unless you want to change them too.

Baseline tone: plain descriptions, tool names as headings, no slogans, and AI /
source policy kept in one place — `/tools/how-it-works`.

## Rewrite working files

All public copy is in rewrite scope, including buttons, labels, messages and
public API error strings. The files for the rewrite are:

- [`copy-inventory.md`](./copy-inventory.md) — source-linked inventory of every
  public string (Part A), with long data tables in appendices.
- [`copy-rewrite-draft.md`](./copy-rewrite-draft.md) — complete first-draft
  rewrite for review (Part B). Live pages stay on this baseline until sections
  are approved.
- This deck — quick reference for editorial copy and dynamic-copy locations.

## Shared

- **Brand tagline (under Urth in the header):** Worldbuilding
  - `src/lib/components/UrthHeader.svelte`
- **Header:** Home · Tools · How it works · UrthMaps ↗ · UrthAtlas ↗
  - `src/lib/components/UrthHeader.svelte`
- **Tools sub-navigation:** Tools index · Passport · Characters · Snapshot ·
  Check · Founding Office · Neighbors · Chronicle · Conlang Forge · How it works
  - `src/lib/components/ToolsNav.svelte`
- **Footer:** shared TEP footer from `packages/ui/src/components/SiteFooter.svelte`
  (not Urth-specific).

## Main page — `/`

File: `src/routes/+page.svelte`

| Element | Current baseline |
| --- | --- |
| SEO title | Urth — A TEP community |
| SEO description | Urth is the third planet of the Teplar System: a shared world of maps, nations, languages and stories. Begin with Urth Tools, UrthMaps, UrthAtlas or TEPwiki. |
| Kicker | A TEP community · The world of Urth |
| H1 / wordmark | Urth |
| Tagline / standfirst | The third planet of the Teplar System, and the setting of a shared worldbuilding community. |
| Body | Urth began in The East Pacific roleplay and grew into its own setting and subcommunity. Writers, mapmakers, conlangers and players have built its nations, languages, histories and places together. |
| Key links | Urth Tools → · UrthMaps ↗ · UrthAtlas ↗ |
| Map caption | Political map of Urth. Source: UrthMaps / Urth Cartography Department. For the current map and markers, use UrthAtlas. |
| Routes H2 | Tools, maps, the atlas and the record. |
| Tools row | **Urth Tools** — Passport, Character Builder, Urth Snapshot, Snapshot Check, Founding Office, The Chronicle and Conlang Forge, with notes on how they work. *Open Urth Tools →* |
| Maps row | **UrthMaps ↗** — Maps of Urth from the Urth Cartography Department: political maps, regional sheets and markers. *Open UrthMaps →* |
| Atlas row | **UrthAtlas ↗** — The searchable atlas of the current map, with links to TEPwiki pages. *Open UrthAtlas →* |
| Wiki row | **TEPwiki ↗** — The Urth encyclopedia: nations, continents, species, languages, religions, characters and history, maintained by the community. *Read about Urth on TEPwiki →* |
| Forum row | **TEP Forum · Urth ↗** — Roleplaying, nation registration, guides and out-of-character discussion for Urth on the TEP forum. *Visit the Urth forum →* |
| Chat row | **TEP Discord** — The community’s chat server for Urth and the rest of The East Pacific. *Join the Discord* |
| World H2 | Urth at a glance |
| World fact 1 | Urth is the third planet of the Teplar System, in orbit of the star Tep in the Sombrero Galaxy. It has one natural satellite, **Olune**, and is the only body known to host intelligent life. |
| World fact 2 | The name *Urth* comes from the Impelanzan word *Urtia*, “the place where life grows”. It was adopted into Staynish in the 1st–2nd centuries CE. |
| World fact 3 | Sentient species include Humans, Aurians, Elves, Dwarves, Felines, Nekomimi, Lupines, Lutrynes, Ursines and Vulpines. |
| World fact 4 | The five oceans are the Pacific, Concordian, Packilvanian, Sempiternic and Rotantic oceans. |
| World source | World facts from the public TEPwiki Urth article, revision 78941 ↗. See also Species ↗. |
| Continents H2 | Seven continents |
| Continents list | **Aurora ↗** — Southern eastern hemisphere; home of the United Nations of the Auroran Continent. · **Arcturia ↗** — West of Aurora and south of Yasteria. · **Concord ↗** — West of Yasteria and northwest of Arcturia; largely taken up by South Hills. · **Gondwana ↗** — Southern western hemisphere; rainforest and the home of the Feline species. · **Novaris ↗** — Northern western hemisphere; home of the League of Novaris. · **Sempiterna ↗** — Ice-covered continent with no permanent sentient inhabitants and no sovereign claims. · **Yasteria ↗** — Largest continent by land area; includes Yasteria Major, Minor, Southeast Yasteria, Borea and Itur. |
| Notes H2 | About this place |
| Note 1 | **Urth is its own TEP community.** It began in The East Pacific roleplay and grew into a separate world and subcommunity. |
| Note 2 | **Tools are at /tools.** The public tools are collected at urth.tep.one/tools. |
| Note 3 | **Public sources only.** The tools read public TEPwiki pages and UrthMaps / UrthAtlas. No Discord messages, forum roleplay prose or private drafts. |
| More column | How these tools work → · All tools → · Urth on TEPwiki ↗ |

World facts on `/` are static, sourced from the public TEPwiki `Urth` article
(revision 78941). Update the source revision if those facts are changed.

## Tools index — `/tools`

File: `src/routes/tools/+page.svelte`

| Element | Current baseline |
| --- | --- |
| SEO title / description | Urth Tools / Public tools for the world of Urth: Passport, Character Builder, Snapshot, Snapshot Check, Founding Office, Neighbors, The Chronicle and Conlang Forge. |
| Kicker | Urth · Tools index |
| H1 | Urth Tools |
| Lede | Public tools for the world of Urth, all collected under /tools. No account is needed. |
| Section H2 | Tools |
| Passport blurb | A five-question sheet for new members. It suggests three places to read about and three roles to try. It runs in your browser; no signup or nation is required. |
| Character Builder blurb | A local character sheet based on the community forum form: identity, appearance, personality, gear, history and connections. Keep multiple characters, preview a sheet, copy it as Markdown or export JSON. |
| Snapshot blurb | Make an info card for a nation or territory, sized for a forum signature or a profile. Download the PNG from your browser. |
| Check blurb | Paste a TEPwiki article link to read its infobox facts and run basic checks on the numbers. Results link back to the revision they came from. |
| Founding Office blurb | A worksheet for sketching a nation before making a claim: tentative area, comparator nations from public TEPwiki infoboxes, population and GDP ranges, and a downloadable brief for the Cartographers. Claims remain with the Cartographers. |
| Neighbors blurb | Compare bordering nations side by side from their current TEPwiki infoboxes, with an optional quoted neighbor brief. |
| Chronicle blurb | A timeline of foundings, unions, revolutions and transitions from public TEPwiki pages. Filter by era, nation or text; entries link to their source revisions. |
| Conlang Forge blurb | A language workspace for sounds, spelling, grammar notes, a personal dictionary and rule-based names. Includes a source-backed Packilvanian starter; exports JSON, CSV or Markdown. |
| How it works blurb | Sources, checks, privacy, local storage, Urth Courier and AI policy for the tools. |
| Note — Access | Every tool is public and needs no account. Local work stays in your browser; export or save it when you choose. |
| Note — Local work | Character Builder and Conlang Forge save in this browser’s vault. Export a Urth Folio to back up or move your work. |
| Note — Community archive | Members with a maintainer invite code can use Urth Courier to save an encrypted archive in the community GitHub and reopen it with a Waybill. No personal GitHub account is needed. See how it works. |
| Note — Elsewhere on Urth | Urth main page · UrthMaps ↗ · UrthAtlas ↗ |

## Urth Passport — `/tools/passport`

File: `src/routes/tools/passport/+page.svelte`  
Question prompts, place blurbs, roles and first-step text live in
`src/lib/passport/data.ts` and `src/lib/passport/engine.ts`.

| Element | Current baseline |
| --- | --- |
| SEO title / description | Urth Passport / Five questions that suggest places to read about and roles to try in Urth. No signup or nation required. |
| Intro kicker / H1 | Urth Passport · Starting sheet / Urth Passport |
| Intro lede | Five questions about what you enjoy, then three places to read about and three roles to try. Results are suggestions, not a test or a rule. |
| Sheet note | No signup. No nation required. Nothing to write. Your answers and optional name stay in this browser; shared links include only your choices. |
| After-notes H2 | What you get at the end |
| After-notes list | Three places to read about, drawn from 17 nations, territories and regions with links to their public TEPwiki pages. · Three roles to try — from delegate, merchant or scholar to traveller, artist or officer. · A short list of first steps. You do not need to own a nation: you can arrive as a character, a reader, or a founder. |
| After-notes paragraph | If you only want to read first, choose that on the last question. It is a real answer. You can retake the sheet at any time. |
| Related line | Not sure you want a Passport yet? Check a TEPwiki page or read how these tools work. |
| Privacy note | Nothing here is sent to a server or saved to an account. Your answers stay in this browser tab. |
| Result kicker / H1 | Urth Passport · Result / Your result |
| Result lede | Three places to read about, three roles to try and some first steps. Nothing here obliges you to join, claim or write anything. |
| Result sheet label | Keepsake · not an official document |
| Places heading / note | Places to read first / Matched from your choices, not from a ranking. Blurbs are drawn from the linked public TEPwiki pages. |
| Roles heading / note | Roles to try / Starting points, not rules. Ask a nation’s players what they need before settling on one. |
| Result footnote | Urth Passport is a keepsake and orientation sheet, not an official document, map claim or canon ruling. Descriptions come from public TEPwiki pages linked above. The sheet runs entirely in your browser. |

## Character Builder — `/tools/characters`

File: `src/routes/tools/characters/+page.svelte`  
Section names, field labels and hints live in `src/lib/characters.ts`
(`CHARACTER_SECTIONS`).

| Element | Current baseline |
| --- | --- |
| SEO title / description | Character Builder — Urth / A local character sheet for Urth: identity, appearance, personality, gear, history and connections. Export as JSON or Markdown. |
| Kicker / H1 | Character Builder · Urth / Character Builder |
| Lede | A character sheet for Urth: identity, appearance, personality, gear, history and connections. Keep multiple characters; everything saves in this browser. Export a sheet as Markdown or JSON when you need it. |
| Section intros | Basic identity and role. · Physical description. · Beliefs, habits and goals. · Items carried and signature possessions. · Past events and background. · Family, allies, rivals and other ties. |
| Name suggestions label / H3 | Name suggestions / Real-world name styles |
| Name suggestions source | cuename.com · procedural, not AI |
| Name suggestions note | Optional. Choose a name style and an optional gender, then pick a name to fill the Name field. Only the style, count and optional gender are sent to cuename.com; no character details leave this browser. |
| Name suggestions controls | Name style · Gender (Any / Female / Male / Neutral) · Suggest names · cuename.com suggestions — choose one to use |
| Name suggestions picked | Name set to “{name}”. You can edit it in the Name field. |
| Name suggestions credit | Name data from cuename.com ↗. If the service is unavailable, type a name manually. |
| Name style group labels | Europe · Middle East & Africa · Asia & Pacific · Americas (full style list in `src/lib/name-suggestions.ts`) |
| Source note | Character sheets are saved in this browser (IndexedDB with a localStorage fallback) until you export them. Fields follow the community forum character form, with a few optional additions. |
| Saved status | Saved in {IndexedDB vault / localStorage fallback} · download a Urth Folio below to back up. |

## Urth Snapshot — `/tools/snapshot`

File: `src/routes/tools/snapshot/+page.svelte`  
Card values are built live from any public TEPwiki page via `src/lib/snapshot-entity.ts`. There is no stored card dataset.

| Element | Current baseline |
| --- | --- |
| SEO title / description | Urth Snapshot — Urth / Paste a TEPwiki link to make an info card for a nation or territory from its current infobox data. |
| Kicker / H1 | Urth Snapshot · Info cards / Urth Snapshot |
| Lede | Paste any TEPwiki article link or page title to read its current infobox and make an info card for a forum signature or profile. Download it as a PNG. Fields flagged high or medium by Snapshot Check are left off the card. |
| Controls | TEPwiki page or link · Make card · Try: Free Pax States · Packilvania · Great Morstaybishlia · Kuter Kebir · Format · Download PNG |
| Source note | Source · page title ↗ · revision ↗ · date · Check this page with Snapshot Check → · **Not on the card:** {flag notes} |
| Empty preview | Paste a TEPwiki article link or page title to make a card. |
| No infobox message | No usable infobox data was found on that page. Snapshot cards need an Infobox template with at least one usable field. |
| Notes H2 | Card formats and data |
| Notes list | **Forum signatures.** The signature card is 600 × 200 (downloaded at 1200 × 400). It fits forum signature blocks that allow images. · **Profile cards.** The profile card is 480 × 600 (downloaded at 960 × 1200) for profile pages, wiki user pages, or places without a signature limit. · **Any page with an Infobox.** Paste any TEPwiki article link or title. Facts come from the page’s current Infobox template; fields with high or medium Snapshot Check flags are hidden. · **Drawn in your browser.** The PNG is generated locally from the page data; no image is uploaded or stored. |
| Related line | You can inspect the full checks for any page with Snapshot Check → |
| Preview note | The PNG downloads at twice the preview size. Missing fields are omitted rather than invented. |

## Snapshot Check — `/tools/snapshot/check`

File: `src/routes/tools/snapshot/check/+page.svelte`  
Issue messages and suggestions live in `src/lib/checker.ts`.

| Element | Current baseline |
| --- | --- |
| SEO title / description | Snapshot Check — Urth / Paste a TEPwiki article link to read its infobox facts and run basic checks on the numbers. |
| Kicker / H1 | Snapshot Check / Snapshot Check |
| Lede | Paste a TEPwiki article link to read its infobox facts and run basic checks on the numbers. Results link back to the revision they came from. |
| Result note | Snapshot Check reads the current public TEPwiki infobox and runs arithmetic and format checks. Values are shown as written; nothing is auto-corrected. |
| About H2 | How this check works |
| About list | **Reads one current revision.** The link is resolved through the public TEPwiki API; nothing is stored by this site. · **Checks the numbers.** Area conversions, population density, GDP total versus per-capita × population, population fields that look like years, Gini and HDI ranges, currency code format and missing core infobox fields. · **Flags are questions, not verdicts.** Missing fields stay blank and nothing is rewritten. A clean pass means only that no rule tripped. · **Related tools:** Urth Snapshot cards, and how these tools work. |

## Founding Office — `/tools/founding-office`

File: `src/routes/tools/founding-office/+page.svelte`  
Comparator figures and their source revisions live in `src/lib/data/founding.json`.

| Element | Current baseline |
| --- | --- |
| SEO title / description | Founding Office — Urth / A nation-planning worksheet for Urth: tentative area, comparator nations from public TEPwiki pages, and a brief for the Cartographers. |
| Kicker / H1 | Founding Office · Urth / Founding Office |
| Lede | A planning worksheet for a nation before making a claim. Enter a tentative area, compare it with nations from public TEPwiki infoboxes, and download a brief. This is not a claim, application or approval; claims remain with the Cartographers. |
| Section labels / H2s | Sketch / Basic outline · Comparators / Comparator nations · Numbers / Population and GDP estimates · Checklist / Before posting a claim · Brief / Brief |
| Comparator note | Density is computed from the latest valid population and area in each public TEPwiki infobox. GDP per capita is shown as reported on the page; units are not converted. Links go to the page and the exact revision used. |
| Results notes | For {area} km² across {n} comparators. A sanity-check sketch, not a rule or a prediction. · Implied total GDP using {benchmark}’s reported per capita figure, applied to {expected/typical} population. No currency conversion; this is a scale check, not a forecast. |
| Checklist | Six items: measure the area; read the map and registration guides; look at the neighbours; keep the numbers defensible; sketch the page before the claim; post the claim with the Cartographers. (Full text in the page’s `checklist` array.) |
| Brief note | Everything below is built in your browser from the fields above and the public figures in the comparison table. Nothing you type is sent anywhere. |
| Source note | Pulled from `founding.json` `note`: population density from latest valid infobox population/area; GDP per capita as reported, units not converted; planning references, not canon. |

## Neighbors — `/tools/neighbors`

File: `src/routes/tools/neighbors/+page.svelte`  
AI task copy lives in `worker/ai.js` and `modal/tasks.py` (`neighbors.brief`).

| Element | Current baseline |
| --- | --- |
| SEO title / description | Neighbors — Urth / Compare bordering nations side by side from their current public TEPwiki pages, with an optional quoted neighbor brief. |
| Kicker / H1 | Neighbors · Compare and brief / Neighbors |
| Lede | Compare the nations bordering a planned one using their current public TEPwiki pages. The table is built in your browser from their infoboxes; an optional neighbor brief adds short, quoted context from the same pages. |
| Form label / hint | Neighboring nations / Paste one TEPwiki link or page title per line. Up to five. |
| Form button | Compare neighbors · Reading pages… |
| Comparison header | Side by side / Neighbor comparison · Copy Markdown · Download .md · Print |
| Table rows | Government · Capital · Population · Area · Density · GDP (nominal) · GDP per capita · Currency · ISO code |
| Table note | Values come from the current public infoboxes. Density is calculated from the latest listed population and km² area when both are present; missing fields stay blank. Links go to the exact revisions read. |
| Optional AI header / note | Optional AI brief · self-hosted / Neighbor brief / Uses one fixed task to summarise each selected public page. Only the selected TEPwiki pages are sent to our self-hosted LFM3 model. No chat, no stored prompt history and no training. Every point must carry an exact quote; unsupported points are dropped. |
| Optional AI button / status | Create neighbor brief · Creating brief… / Brief created from the current revisions. Check each quote before using anything. |
| Optional AI fields | Government · Geography and borders · Population and economy · Context |
| About H2 / list | How this works / **Current public revisions.** Each neighbor is read through the public TEPwiki API. Nothing is stored by this site. · **Choose the neighbors.** The tool does not draw borders or guess which nations are adjacent; you select the pages that matter to your plan. · **Optional AI brief.** When switched on, one fixed task asks our self-hosted LFM3 model for short quoted points from each selected page. No chat, no writing help and no automatic changes. Unquoted suggestions are dropped. · **Related tools:** Founding Office, Snapshot Check and how these tools work. |

## The Chronicle — `/tools/chronicle`

File: `src/routes/tools/chronicle/+page.svelte`  
Event entries and dates live in `src/lib/data/chronicle.json`.

| Element | Current baseline |
| --- | --- |
| SEO title / description | The Chronicle — Urth / A timeline of foundings, unions, revolutions and transitions from public TEPwiki pages. |
| Kicker / H1 | The Chronicle / The Chronicle |
| Lede | A timeline from public TEPwiki pages: foundings, unions, revolutions and transitions, with every entry linked to the revision it came from. {n} entries from {m} pages. |
| About H2 | About this timeline |
| About list | **Where the dates come from:** the “established” fields in public TEPwiki infoboxes, plus two dated diplomatic milestones from the Christie Island article. Each entry links to the page and revision it came from. · **Dates are shown as written.** Approximate and century dates are marked with “c.” and placed in the era of their earliest likely year. · **Not a complete history.** This is a starting chronology that can grow as more pages are added. It includes only events that appear on the linked pages. |

## Conlang Forge — `/tools/conlang-forge`

File: `src/routes/tools/conlang-forge/+page.svelte`  
Field definitions and blueprint text live in `src/lib/conlang/model.ts`; the
Packilvanian starter lives in `src/lib/conlang/starter.ts`.

| Element | Current baseline |
| --- | --- |
| SEO title / description | Conlang Forge — Urth / Build a language for Urth: sound rules, grammar notes, a personal dictionary and a name generator. Saves in your browser. |
| Kicker / H1 | Conlang Forge / Conlang Forge |
| Lede | Set out sounds and spelling, keep a dictionary of words and meanings, write grammar notes and generate names from your own rules. Start with a blank language or the Packilvanian starter. Work saves in this browser; export JSON, CSV or Markdown when you need a copy. |
| Tab labels | Desk · Sounds & spelling · Dictionary · Grammar & notes · Name generator · Export & blueprint |
| Desk H2 / note | Language profile / Keep the name, purpose and source of this language here. The other tabs hold the working parts: sounds, dictionary, grammar notes, name generator and exports. |
| Sounds H2 / note | Sound rules / The name generator uses these lists to build new names. Separate sounds with commas or spaces; digraphs such as sh or th count as one item. These are working rules for your language, not a claim about real-world linguistics. |
| Dictionary H2 / note | Dictionary / Keep the language’s vocabulary here: words, phrases, affixes and names you want to remember. Source-backed entries cite a page and revision; drafts are your own notes; reviewed entries have been checked by a conlanger. Nothing here is automatic canon. |
| Grammar H2 / note | Grammar and notes / A few starters for the shape of the language. Keep notes short or long; this is your working notebook, not a finished reference grammar. |
| Name generator H2 / note | Name generator / Names are generated from this language’s onset, vowel, coda and ending rules. They are suggestions, not attested words; keep one as a draft dictionary entry if it fits. |
| Export H2 / note | Export and import / These exports cover this language project: JSON includes the profile and full dictionary, while CSV and Markdown are for reading, sharing or moving words into a spreadsheet. For one archive of every character and language, use the Urth Folio panel above. |
| Blueprint heading / note | Dictionary blueprint / Every entry in the Dictionary tab uses the same fields, whether you type it, import it or later have a backstage recipe propose a source-backed row for review. |
| Blueprint footnote | Source-backed entries carry a page label, URL and revision. Drafts are the user’s own working words. The written blueprint lives in `apps/urth/docs/conlang-dictionary-blueprint.md`. |
| Source note | Built-in starter source: Packilvanian language on TEPwiki, revision 86085 ↗. User-created words stay in this browser’s local vault (IndexedDB with localStorage fallback) until you export a Urth Folio. |

## How these tools work — `/tools/how-it-works`

File: `src/routes/tools/how-it-works/+page.svelte`

This is the single page for sources, privacy, local storage, Urth Courier and AI
policy. Its current headings are:

- Ground rules
- What exists now
- Where a model fits, and where it does not
- What these tools do not do

Keep the disclosure here (and edit in place) rather than repeating “no AI” lines
on every tool page. The page currently includes the one-model backstage task
recipe explanation (`snapshot.review`, `conlang.extract_lexicon`, etc.) and the
optional-cuename note under Ground rules:

> **Optional name suggestions.** Character Builder can ask cuename.com for
> real-world name suggestions. cuename is a procedural name API, not an AI model.
> Only the chosen style, count and optional gender are sent; no character fields,
> names or account details leave the browser. If the service is unavailable,
> manual entry still works.

## Shared workbench components

### Urth Folio — `src/lib/components/FolioTransfer.svelte`

| Element | Current baseline |
| --- | --- |
| Kicker / H2 | Urth Folio · backup & transfer / Backup and transfer |
| Note | Characters and languages save in this browser’s local vault, but browser storage is not an archive. Export a folio to back up or move your work. One file carries every character and language, opens offline as a document and can be imported back. A restore code can also be kept in a forum DM or trusted archive. |
| Footer note | After copying a forum pack, open a new forum message ↗ and paste it into a message to yourself or a trusted archivist. The folio leaves this browser only when you copy or download it; no server stores it. |
| Panel buttons | Download publishable folio (.html) · Download backup (.json) · Copy restore code · Copy forum DM pack · Restore or receive a folio |

The standalone exported HTML folio has its own intro/footer copy in
`src/lib/folio.ts` (`buildFolioHtml` and `buildForumPack`).

### Urth Courier — `src/lib/components/CourierPanel.svelte`

| Element | Current baseline |
| --- | --- |
| Kicker / H2 | Urth Courier · community saving / Community archive |
| Note | Urth Courier keeps an encrypted copy of your Folio in the community GitHub archive and syncs it across your devices. Only members verified by a maintainer invite code can save. Everyone can still use the local tools and export a Urth Folio. The archive never sees your Waybill key or plaintext. |
| Verified note | You are verified. Create a new community archive or join an existing one with a Waybill. |
| Storage warning | Community archive storage is not switched on yet. A maintainer still needs to finish the community GitHub setup. |
| Auto-save note | Changes save automatically a few seconds after you stop typing. This page also checks the community archive on load, on focus, every minute, and when you press Sync now. |
| Waybill hint | A verified member with this Waybill can open this archive on another device. Keep it like a password. Lose it and the archive cannot be decrypted; export a Urth Folio as a backup too. |
| Archive note | Deleting removes the current archive from GitHub; earlier encrypted versions may remain in Git history. Disconnecting leaves the archive for other devices. |

## Where the dynamic content lives

- Passport questions, places, roles and first steps: `src/lib/passport/data.ts`,
  `src/lib/passport/engine.ts`
- Character sections, field labels and hints: `src/lib/characters.ts`
- Character name suggestion styles: `src/lib/name-suggestions.ts`
- Character name suggestion panel copy: `src/lib/components/NameSuggestions.svelte`
- Snapshot card field selection and hidden-flag notes: `src/lib/snapshot-entity.ts`
- Snapshot Check issue wording: `src/lib/checker.ts`
- Founding Office comparator figures and government descriptions:
  `src/lib/data/founding.json`
- Chronicle events and era labels: `src/lib/data/chronicle.json`
- Conlang dictionary blueprint fields, statuses and starter project:
  `src/lib/conlang/model.ts`, `src/lib/conlang/starter.ts`
- Exported Folio HTML copy: `src/lib/folio.ts`
