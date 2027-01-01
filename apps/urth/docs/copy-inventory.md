# Urth public copy inventory

Source-linked inventory of the public copy across the Urth site and the public
Worker endpoints it calls. This is **Part A** of the rewrite worksheet. The
proposed replacement copy is in [`copy-rewrite-draft.md`](./copy-rewrite-draft.md).

- Scanned: 31 December 2026, commit `0a88630`.
- Scope: `apps/urth/src` (public Svelte pages, components, models and data),
  `apps/urth/worker` (public API messages) and the shared TEP shell files
  rendered by Urth (`packages/ui/src/nav.ts`,
  `packages/ui/src/components/SiteFooter.svelte`).
- Not in scope: backstage `apps/urth/modal` prompts and logs, tests, internal
  comments, CSS and source code identifiers. Numeric statistics and wiki-derived
  facts are listed as data where they are displayed, but they are not voice copy.

## ID scheme

- `SH` — shared header, navigation and TEP footer
- `HOME` — main page `/`
- `TOOLS` — tools index `/tools`
- `PASS` — Urth Passport page and result engine
- `CHAR` — Character Builder page and name suggestions
- `SNAP` — Urth Snapshot page, card and card builder
- `CHECK` — Snapshot Check page and checker issue wording
- `FOUND` — Founding Office page and brief/checklist
- `CHRON` — The Chronicle page
- `CONLANG` — Conlang Forge page and workbench copy
- `HOW` — `/tools/how-it-works`
- `FOLIO` — Urth Folio panel and exported files
- `COURIER` — Urth Courier panel and client crypto errors
- `API` — public Worker API messages (`/api/check`, `/api/courier`)
- `Apx. A–G` — long lists and source-backed data tables

Paths are relative to `apps/urth/` unless they start with `packages/`.

---

## SH — Shared chrome

### Header and navigation

Source: `src/lib/components/UrthHeader.svelte`, `src/lib/components/ToolsNav.svelte`, `packages/ui/src/nav.ts`

| ID | Element | Current copy |
| --- | --- | --- |
| SH-01 | Brand wordmark | Urth |
| SH-02 | Brand tagline | Worldbuilding |
| SH-03 | Primary nav links | Home · Tools · How it works · UrthMaps ↗ · UrthAtlas ↗ |
| SH-04 | Header CTA | Join Discord |
| SH-05 | Mobile menu toggle | Menu / Close |
| SH-06 | Header nav accessible labels | TEP sites · Urth · Site · Menu |
| SH-07 | Mobile menu headings | TEP sites · Urth |
| SH-08 | Global TEP links | TEP Hub · News · Forum · ChatTEP |
| SH-09 | Tools sub-navigation | Tools index · Passport · Characters · Snapshot · Check · Founding Office · Chronicle · Conlang Forge · How it works |
| SH-10 | Tools nav accessible label | Urth tools |

### Shared TEP footer

Source: `packages/ui/src/components/SiteFooter.svelte` — shared across TEP sites, not Urth-specific.

| ID | Element | Current copy |
| --- | --- | --- |
| SH-11 | Footer wordmark | TEP |
| SH-12 | Footer statement | One community. Three roleplays. The East Pacific, Urth and Valsora, built together by the people who write, govern and play in them. |
| SH-13 | Footer CTA | Join the Discord |
| SH-14 | Sites column heading | Sites |
| SH-15 | Sites links | TEP Hub · News · Ledger · Shortlinks |
| SH-16 | Community column heading | Community |
| SH-17 | Community links | Forum · Discord · ChatTEP · NationStates |
| SH-18 | About column heading | About |
| SH-19 | About items | The East Pacific · Founded 2003 · Tep Network · Nonprofit managing TEP infrastructure · Brand guide · About TheEastPacific.com |
| SH-20 | Footer bottom | © 2026 The East Pacific and Tep Network. · Built with SvelteKit. |
| SH-21 | Shared SEO defaults (`packages/ui/src/components/Seo.svelte`) | Site name: `TEP` · default social image alt: `The East Pacific` · default social image `https://tep.one/logo.png` (pages pass their own title/description/url). |

---

## HOME — Main page `/`

Source: `src/routes/+page.svelte`

| ID | Element | Current copy |
| --- | --- | --- |
| HOME-01 | SEO title | Urth — A TEP community |
| HOME-02 | SEO description | Urth is the third planet of the Teplar System: a shared world of maps, nations, languages and stories. Begin with Urth Tools, UrthMaps, UrthAtlas or TEPwiki. |
| HOME-03 | Kicker | A TEP community · The world of Urth |
| HOME-04 | H1 | Urth |
| HOME-05 | Standfirst | The third planet of the Teplar System, and the setting of a shared worldbuilding community. |
| HOME-06 | Intro body | Urth began in The East Pacific roleplay and grew into its own setting and subcommunity. Writers, mapmakers, conlangers and players have built its nations, languages, histories and places together. |
| HOME-07 | Quick links | Urth Tools → · UrthMaps ↗ · UrthAtlas ↗ |
| HOME-08 | Map alt text | Political map of the world of Urth |
| HOME-09 | Map caption | Political map of Urth. Source: UrthMaps / Urth Cartography Department. For the current map and markers, use UrthAtlas. |
| HOME-10 | Routes kicker | Where to go |
| HOME-11 | Routes H2 | Tools, maps, the atlas and the record. |
| HOME-12 | Tools row label / heading / description / link | Tools / Urth Tools / Passport, Character Builder, Urth Snapshot, Snapshot Check, Founding Office, The Chronicle and Conlang Forge, with notes on how they work. / Open Urth Tools → |
| HOME-13 | Maps row label / heading / description / link | Maps / UrthMaps ↗ / Maps of Urth from the Urth Cartography Department: political maps, regional sheets and markers. / Open UrthMaps → |
| HOME-14 | Atlas row label / heading / description / link | Atlas / UrthAtlas ↗ / The searchable atlas of the current map, with links to TEPwiki pages. / Open UrthAtlas → |
| HOME-15 | Wiki row label / heading / description / link | Wiki / TEPwiki ↗ / The Urth encyclopedia: nations, continents, species, languages, religions, characters and history, maintained by the community. / Read about Urth on TEPwiki → |
| HOME-16 | Forum row label / heading / description / link | Forum / TEP Forum · Urth ↗ / Roleplaying, nation registration, guides and out-of-character discussion for Urth on the TEP forum. / Visit the Urth forum → |
| HOME-17 | Chat row label / heading / description / link | Chat / TEP Discord / The community’s chat server for Urth and the rest of The East Pacific. / Join the Discord |
| HOME-18 | World kicker / H2 | The world / Urth at a glance |
| HOME-19 | World fact 1 | Urth is the third planet of the Teplar System, in orbit of the star Tep in the Sombrero Galaxy. It has one natural satellite, **Olune**, and is the only body known to host intelligent life. |
| HOME-20 | World fact 2 | The name *Urth* comes from the Impelanzan word *Urtia*, “the place where life grows”. It was adopted into Staynish in the 1st–2nd centuries CE. |
| HOME-21 | World fact 3 | Sentient species include Humans, Aurians, Elves, Dwarves, Felines, Nekomimi, Lupines, Lutrynes, Ursines and Vulpines. |
| HOME-22 | World fact 4 | The five oceans are the Pacific, Concordian, Packilvanian, Sempiternic and Rotantic oceans. |
| HOME-23 | World source | World facts from the public TEPwiki Urth article, revision 78941 ↗. See also Species ↗. |
| HOME-24 | Continents H2 | Seven continents |
| HOME-25 | Continent list | **Aurora ↗** — Southern eastern hemisphere; home of the United Nations of the Auroran Continent. · **Arcturia ↗** — West of Aurora and south of Yasteria. · **Concord ↗** — West of Yasteria and northwest of Arcturia; largely taken up by South Hills. · **Gondwana ↗** — Southern western hemisphere; rainforest and the home of the Feline species. · **Novaris ↗** — Northern western hemisphere; home of the League of Novaris. · **Sempiterna ↗** — Ice-covered continent with no permanent sentient inhabitants and no sovereign claims. · **Yasteria ↗** — Largest continent by land area; includes Yasteria Major, Minor, Southeast Yasteria, Borea and Itur. |
| HOME-26 | Notes H2 | About this place |
| HOME-27 | Note 1 | **Urth is its own TEP community.** It began in The East Pacific roleplay and grew into a separate world and subcommunity. |
| HOME-28 | Note 2 | **Tools are at /tools.** The public tools are collected at urth.tep.one/tools. |
| HOME-29 | Note 3 | **Public sources only.** The tools read public TEPwiki pages and UrthMaps / UrthAtlas. No Discord messages, forum roleplay prose or private drafts. |
| HOME-30 | More kicker / links | More / How these tools work → · All tools → · Urth on TEPwiki ↗ |

---

## TOOLS — Tools index `/tools`

Source: `src/routes/tools/+page.svelte`

| ID | Element | Current copy |
| --- | --- | --- |
| TOOLS-01 | SEO title | Urth Tools |
| TOOLS-02 | SEO description | Public tools for the world of Urth: Passport, Character Builder, Snapshot, Snapshot Check, Founding Office, The Chronicle and Conlang Forge. |
| TOOLS-03 | Kicker | Urth · Tools index |
| TOOLS-04 | H1 | Urth Tools |
| TOOLS-05 | Lede | Public tools for the world of Urth, all collected under **/tools**. No account is needed. |
| TOOLS-06 | Section H2 | Tools |
| TOOLS-07 | Passport blurb | A five-question sheet for new members. It suggests three places to read about and three roles to try. It runs in your browser; no signup or nation is required. |
| TOOLS-08 | Character Builder blurb | A local character sheet based on the community forum form: identity, appearance, personality, gear, history and connections. Keep multiple characters, preview a sheet, copy it as Markdown or export JSON. |
| TOOLS-09 | Snapshot blurb | Make an info card for a nation or territory, sized for a forum signature or a profile. Download the PNG from your browser. |
| TOOLS-10 | Check blurb | Paste a TEPwiki article link to read its infobox facts and run basic checks on the numbers. Results link back to the revision they came from. |
| TOOLS-11 | Founding Office blurb | A worksheet for sketching a nation before making a claim: tentative area, comparator nations from public TEPwiki infoboxes, population and GDP ranges, and a downloadable brief for the Cartographers. Claims remain with the Cartographers. |
| TOOLS-12 | Chronicle blurb | A timeline of foundings, unions, revolutions and transitions from public TEPwiki pages. Filter by era, nation or text; entries link to their source revisions. |
| TOOLS-13 | Conlang Forge blurb | A language workspace for sounds, spelling, grammar notes, a personal dictionary and rule-based names. Includes a source-backed Packilvanian starter; exports JSON, CSV or Markdown. |
| TOOLS-14 | How it works blurb | Sources, checks, privacy, local storage, Urth Courier and AI policy for the tools. |
| TOOLS-15 | Margin heading / text — Access | Access / Every tool is public and needs no account. Local work stays in your browser; export or save it when you choose. |
| TOOLS-16 | Margin heading / text — Local work | Local work / Character Builder and Conlang Forge save in this browser’s vault. Export a Urth Folio to back up or move your work. |
| TOOLS-17 | Margin heading / text — Community archive | Community archive / Members with a maintainer invite code can use **Urth Courier** to save an encrypted archive in the community GitHub and reopen it with a Waybill. No personal GitHub account is needed. See how it works. |
| TOOLS-18 | Margin heading / links — Elsewhere on Urth | Elsewhere on Urth / Urth main page · UrthMaps ↗ · UrthAtlas ↗ |

---

## PASS — Urth Passport

Page source: `src/routes/tools/passport/+page.svelte`  
Data and result copy: `src/lib/passport/data.ts`, `src/lib/passport/engine.ts`  
Full question, role and place text: **Appendix A**.

| ID | Element | Current copy |
| --- | --- | --- |
| PASS-01 | SEO title | Urth Passport |
| PASS-02 | SEO description | Five questions that suggest places to read about and roles to try in Urth. No signup or nation required. |
| PASS-03 | Intro kicker / H1 | Urth Passport · Starting sheet / Urth Passport |
| PASS-04 | Intro lede | Five questions about what you enjoy, then three places to read about and three roles to try. Results are suggestions, not a test or a rule. |
| PASS-05 | Sheet mark / duration | Urth Passport / Five questions · about two minutes |
| PASS-06 | Sheet preview questions | What pulls you into a world first? · Where do you feel most at home? · What pace sounds right? · What kind of role sounds most like you? · How do you want to arrive? |
| PASS-07 | Sheet note | No signup. No nation required. Nothing to write. Your answers and optional name stay in this browser; shared links include only your choices. |
| PASS-08 | Start button | Begin the sheet |
| PASS-09 | After-notes H2 | What you get at the end |
| PASS-10 | After-notes list | Three places to read about, drawn from 17 nations, territories and regions with links to their public TEPwiki pages. · Three roles to try — from delegate, merchant or scholar to traveller, artist or officer. · A short list of first steps. You do not need to own a nation: you can arrive as a character, a reader, or a founder. |
| PASS-11 | After-notes paragraph | If you only want to read first, choose that on the last question. It is a real answer. You can retake the sheet at any time. |
| PASS-12 | Related line | **Not sure you want a Passport yet?** Check a TEPwiki page or read how these tools work. |
| PASS-13 | Quiz back link | ← Back |
| PASS-14 | Question counter | Question {n} of {total} |
| PASS-15 | Progress accessible label | Progress |
| PASS-16 | Question kickers | First impression · Setting · Pace · Role · Arrival |
| PASS-17 | Question kicker template | Question {n} · {kicker} |
| PASS-18 | Quiz privacy note | Nothing here is sent to a server or saved to an account. Your answers stay in this browser tab. |
| PASS-19 | Result kicker / H1 | Urth Passport · Result / Your result |
| PASS-20 | Result lede | Three places to read about, three roles to try and some first steps. Nothing here obliges you to join, claim or write anything. |
| PASS-21 | Shared-link note | Loaded from a shared link. Take the sheet again to change your answers. |
| PASS-22 | Result sheet mark / line | Urth Passport / Keepsake · not an official document |
| PASS-23 | Result fields | Holder · Top match · Starter role · Arrival |
| PASS-24 | Arrival values | Founder · Join a nation · Character · Explore |
| PASS-25 | Name label / placeholder | Name on the sheet (optional · stays in this browser) / Traveller |
| PASS-26 | Result buttons | Copy result & link · Print / save PDF · Change answers · Start over |
| PASS-27 | Copied button state | Copied |
| PASS-28 | Copied note | Copied. The link carries only your quiz choices, not your name. |
| PASS-29 | Clipboard error | Your browser blocked clipboard access. You can still print or save this page as a PDF. |
| PASS-30 | Places H2 / note | Places to read first / Matched from your choices, not from a ranking. Blurbs are drawn from the linked public TEPwiki pages. |
| PASS-31 | Match labels | Strongest match · Also worth a look |
| PASS-32 | Place links / reasons label | Read on TEPwiki ↗ · Find on Urth Atlas ↗ · Why it fits: |
| PASS-33 | Roles H2 / note | Roles to try / Starting points, not rules. Ask a nation’s players what they need before settling on one. |
| PASS-34 | Role labels | Your pick · A natural second angle · A flexible third option · First move: |
| PASS-35 | First steps H2 | First steps |
| PASS-36 | Footnote | Urth Passport is a keepsake and orientation sheet, not an official document, map claim or canon ruling. Descriptions come from public TEPwiki pages linked above. The sheet runs entirely in your browser. |
| PASS-37 | Result step copy | Dynamic first-step text and link labels in `engine.ts` — see Appendix A.7. |
| PASS-38 | Share summary | `My Urth Passport: {places}. Starter role: {role}.` |

---

## CHAR — Character Builder

Page source: `src/routes/tools/characters/+page.svelte`  
Data source: `src/lib/characters.ts`  
Name suggestions: `src/lib/components/NameSuggestions.svelte`, `src/lib/name-suggestions.ts`  
All section/field copy: **Appendix B**; name styles: **Appendix C**.

| ID | Element | Current copy |
| --- | --- | --- |
| CHAR-01 | SEO title | Character Builder — Urth |
| CHAR-02 | SEO description | A local character sheet for Urth: identity, appearance, personality, gear, history and connections. Export as JSON or Markdown. |
| CHAR-03 | Kicker / H1 | Character Builder · Urth / Character Builder |
| CHAR-04 | Lede | A character sheet for Urth: identity, appearance, personality, gear, history and connections. Keep multiple characters; everything saves in this browser. Export a sheet as Markdown or JSON when you need it. |
| CHAR-05 | Loading note | Opening your character shelf… |
| CHAR-06 | Character selector label | Character |
| CHAR-07 | Workbar buttons | New character · Duplicate · Export JSON · Import · Delete |
| CHAR-08 | Save status | Saved in {IndexedDB vault / localStorage fallback} · download a Urth Folio below to back up. |
| CHAR-09 | Save failure | Could not save to this browser — download a Urth Folio below before closing. |
| CHAR-10 | Import file accessible label | Import a character JSON file |
| CHAR-11 | Section kicker / filled count | Character sheet / {n} of {total} fields filled |
| CHAR-12 | View switch | Edit sheet · Preview sheet; accessible label: Character builder mode |
| CHAR-13 | Rail headings | Sections |
| CHAR-14 | Rail note | Filled fields save as you type. Empty fields are simply left off the preview and copied sheet. |
| CHAR-15 | Form heading template | Section {roman} of VI · {section title} · {section intro} |
| CHAR-16 | Form nav | ← Previous section · Next section → · Preview sheet |
| CHAR-17 | Optional field tag | optional |
| CHAR-18 | Sheet toolbar | ← Back to editor · Copy Markdown · Copied · Download JSON · Print / Save PDF |
| CHAR-19 | Sheet kicker | Character sheet · Urth |
| CHAR-20 | Empty sheet | No details filled in yet. Add a few fields in the editor — they will appear here as a clean sheet. |
| CHAR-21 | Empty state | No characters are open. / Start a new character |
| CHAR-22 | Source note | Character sheets are saved in this browser (IndexedDB with a localStorage fallback) until you export them. Fields follow the community forum character form, with a few optional additions. |
| CHAR-23 | Notices | New character sheet created. · Character duplicated. · Character deleted from this browser. · Character sheet copied as Markdown. · Character JSON downloaded. · Imported “{name}”. |
| CHAR-24 | Delete confirm | Delete “{name}” from this browser? Export the sheet first if you want a backup. |
| CHAR-25 | Import errors | Could not read that character file. · That file is not a character sheet. · That character file has no field data. |
| CHAR-26 | Markdown placeholders | Unnamed character · `(copy)` suffix · _No fields filled in yet._ |
| CHAR-27 | Name suggestions kicker / H3 | Name suggestions / Real-world name styles |
| CHAR-28 | Name suggestions source tag | cuename.com · procedural, not AI |
| CHAR-29 | Name suggestions note | Optional. Choose a name style and an optional gender, then pick a name to fill the Name field. Only the style, count and optional gender are sent to cuename.com; no character details leave this browser. |
| CHAR-30 | Name suggestions controls | Name style · Gender (Any / Female / Male / Neutral) · Suggest names · Getting names… |
| CHAR-31 | Name suggestions results label / notice | {style} suggestions — choose one to use: / Name set to “{name}”. You can edit it in the Name field. |
| CHAR-32 | Name suggestions errors | cuename.com is rate-limiting requests right now. Try again in a minute. · cuename.com returned an error ({status}). · cuename.com did not return any names for this style. · Could not get names from cuename.com. Check your connection or type a name manually. |
| CHAR-33 | Name suggestions credit | Name data from cuename.com ↗. If the service is unavailable, type a name manually. |
| CHAR-34 | Name style groups | Europe · Middle East & Africa · Asia & Pacific · Americas |

---

## SNAP — Urth Snapshot

Page source: `src/routes/tools/snapshot/+page.svelte`  
Card and entity copy: `src/lib/snapshot-card.ts`, `src/lib/snapshot-entity.ts`

| ID | Element | Current copy |
| --- | --- | --- |
| SNAP-01 | SEO title | Urth Snapshot — Urth |
| SNAP-02 | SEO description | Paste a TEPwiki link to make an info card for a nation or territory from its current infobox data. |
| SNAP-03 | Kicker / H1 | Urth Snapshot · Info cards / Urth Snapshot |
| SNAP-04 | Lede | Paste any TEPwiki article link or page title to read its current infobox and make an info card for a forum signature or profile. Download it as a PNG. Fields flagged high or medium by Snapshot Check are left off the card. |
| SNAP-05 | Input label / placeholder | TEPwiki page or link / https://tep.wiki/wiki/Free_Pax_States |
| SNAP-06 | Submit button | Make card · Reading page… |
| SNAP-07 | Sample label / links | Try: · Free Pax States · Packilvania · Great Morstaybishlia · Kuter Kebir |
| SNAP-08 | Format legend | Format |
| SNAP-09 | Format option — signature | Forum signature / 600 × 200 · downloaded at 2× (1200 × 400) |
| SNAP-10 | Format option — profile | Profile card / 480 × 600 · downloaded at 2× (960 × 1200) |
| SNAP-11 | Download button / status | Download PNG · Downloaded {filename} |
| SNAP-12 | Preview label / header | Card preview / Preview · {format label} · {format hint} |
| SNAP-13 | Source note labels | Source · {wiki title} ↗ · revision {id} ↗ · {date} · Check this page with Snapshot Check → · **Not on the card:** {notes} |
| SNAP-14 | Empty preview | Paste a TEPwiki article link or page title to make a card. |
| SNAP-15 | No-infobox preview | No usable infobox data was found on that page. Snapshot cards need an Infobox template with at least one usable field. |
| SNAP-16 | Preview loading | Reading the current TEPwiki revision… |
| SNAP-17 | Preview note | The PNG downloads at twice the preview size. Missing fields are omitted rather than invented. |
| SNAP-18 | Preview accessible label | Urth Snapshot card preview for {entity name} |
| SNAP-19 | Notes H2 / items | Card formats and data / **Forum signatures.** The signature card is 600 × 200 (downloaded at 1200 × 400). It fits forum signature blocks that allow images. · **Profile cards.** The profile card is 480 × 600 (downloaded at 960 × 1200) for profile pages, wiki user pages, or places without a signature limit. · **Any page with an Infobox.** Paste any TEPwiki article link or title. Facts come from the page’s current Infobox template; fields with high or medium Snapshot Check flags are hidden. · **Drawn in your browser.** The PNG is generated locally from the page data; no image is uploaded or stored. |
| SNAP-20 | Related line | You can inspect the full checks for any page with Snapshot Check → |
| SNAP-21 | Client errors | Paste a TEPwiki article link or page title. · The wiki service returned an unreadable response. · Could not read that TEPwiki page. · Could not reach the wiki service. Try again in a moment. · This browser could not draw the canvas card. · The browser could not export the PNG. |
| SNAP-22 | Card text — header | Urth Snapshot |
| SNAP-23 | Card text — empty | No usable infobox data on this page. |
| SNAP-24 | Card text — signature footer | Public TEPwiki data · Snapshot Check · urth.tep.one |
| SNAP-25 | Card text — profile notes heading / default note | Not shown yet / Figures come from the public TEPwiki infobox. Snapshot Check flags are applied before a card is made. |
| SNAP-26 | Card text — profile footer | Urth · A TEP community · Public TEPwiki data · not an official document · urth.tep.one |
| SNAP-27 | Hidden-field notes | {label} was flagged by Snapshot Check and is hidden. · GDP figures were flagged by Snapshot Check and are hidden. |
| SNAP-28 | Card field labels | Capital · Administrative centre · Population · Area · GDP (nominal) · Currency · ISO code · Government · Official languages · GDP (nominal) per capita · GDP (PPP) · Demonym · Established |

---

## CHECK — Snapshot Check

Page source: `src/routes/tools/snapshot/check/+page.svelte`  
Checker source: `src/lib/checker.ts`  
Full issue messages and parser notes: **Appendix D**.

| ID | Element | Current copy |
| --- | --- | --- |
| CHECK-01 | SEO title | Snapshot Check — Urth |
| CHECK-02 | SEO description | Paste a TEPwiki article link to read its infobox facts and run basic checks on the numbers. |
| CHECK-03 | Kicker / H1 | Snapshot Check / Snapshot Check |
| CHECK-04 | Lede | Paste a TEPwiki article link to read its infobox facts and run basic checks on the numbers. Results link back to the revision they came from. |
| CHECK-05 | Form label / placeholder | TEPwiki link or page title / https://tep.wiki/wiki/Free_Pax_States |
| CHECK-06 | Submit button | Check page · Checking… |
| CHECK-07 | Sample label / links | Try: · Free Pax States · Packilvania · Great Morstaybishlia · Kuter Kebir |
| CHECK-08 | Loading note | Reading the current TEPwiki revision… |
| CHECK-09 | Result kicker / title | Result · {kind label} / {page title} |
| CHECK-10 | Source links | TEPwiki ↗ · revision {id} · {date} |
| CHECK-11 | Summary line | {n} facts read · no checks flagged OR {n} checks flagged ({high} high, {medium} medium, {low} low, {info} info) |
| CHECK-12 | Checks H2 / clean message | Checks / No arithmetic or format checks were raised. This does not certify the page; it means nothing tripped in this pass. |
| CHECK-13 | Filter group label / labels | Filter checks by severity · All · High · Medium · Low · Info |
| CHECK-14 | Issue action label | What to check: |
| CHECK-15 | Infobox facts H2 / table headings / empty | Infobox facts / Field · Value · Infobox parameter / No infobox fields were found on this page. |
| CHECK-16 | Result note | Snapshot Check reads the current public TEPwiki infobox and runs arithmetic and format checks. Values are shown as written; nothing is auto-corrected. |
| CHECK-17 | About H2 | How this check works |
| CHECK-18 | About list | **Reads one current revision.** The link is resolved through the public TEPwiki API; nothing is stored by this site. · **Checks the numbers.** Area conversions, population density, GDP total versus per-capita × population, population fields that look like years, Gini and HDI ranges, currency code format and missing core infobox fields. · **Flags are questions, not verdicts.** Missing fields stay blank and nothing is rewritten. A clean pass means only that no rule tripped. · **Related tools:** Urth Snapshot cards, and how these tools work. |
| CHECK-19 | Severity labels / fact kind labels | High · Medium · Low · Info / No infobox · Unresolved · Sovereign state · Territory · Contested territory |
| CHECK-20 | Client errors | Paste a TEPwiki article link. · The check service returned an unreadable response. · Could not check that page. · Could not reach the check service. Try again in a moment. |

---

## FOUND — Founding Office

Page source: `src/routes/tools/founding-office/+page.svelte`  
Data source: `src/lib/data/founding.json`  
Comparator labels and values: **Appendix E**.

| ID | Element | Current copy |
| --- | --- | --- |
| FOUND-01 | SEO title | Founding Office — Urth |
| FOUND-02 | SEO description | A nation-planning worksheet for Urth: tentative area, comparator nations from public TEPwiki pages, and a brief for the Cartographers. |
| FOUND-03 | Kicker / H1 | Founding Office · Urth / Founding Office |
| FOUND-04 | Lede | A planning worksheet for a nation before making a claim. Enter a tentative area, compare it with nations from public TEPwiki infoboxes, and download a brief. This is not a claim, application or approval; claims remain with the Cartographers. |
| FOUND-05 | Sketch heading | Sketch / Basic outline |
| FOUND-06 | Working name | Working name (optional) / What are you calling it for now? |
| FOUND-07 | Tentative area | Tentative area (km²) / e.g. 150000 / Measure with Urth Atlas before treating this as your claim area. |
| FOUND-08 | Expected population | Expected population (optional) / e.g. 24000000 / Leave blank to work from the comparator density band. |
| FOUND-09 | Currency | Currency (as you would write it) / Name and code, e.g. your own currency |
| FOUND-10 | Government | Government (as you would describe it) / e.g. Federal republic, constitutional monarchy… / Descriptions in the datalist are copied from the comparator pages. |
| FOUND-11 | Comparators heading / actions | Comparators / Comparator nations / Select all · Clear |
| FOUND-12 | Comparator note | Density is computed from the latest valid population and area in each public TEPwiki infobox. GDP per capita is shown as reported on the page; units are not converted. Links go to the page and the exact revision used. |
| FOUND-13 | Table headings | Use · Comparator · Area km² · Population · Density / km² · GDP per capita · Government |
| FOUND-14 | Row labels / accessible label | revision {id} ↗ · Include {name} in the comparison |
| FOUND-15 | Numbers heading | Numbers / Population and GDP estimates |
| FOUND-16 | Density result labels | Sparse end · {density}/km² · Median · {density}/km² · Dense end · {density}/km² |
| FOUND-17 | Density result note | For {area} km² ({sq mi} sq mi) across {n} comparator(s). A sanity-check sketch, not a rule or a prediction. |
| FOUND-18 | Density result empty | Enter a positive tentative area and select at least one comparator with a valid density. |
| FOUND-19 | Expected population result | Your expected population · {density} people / km² · Enter an expected population to check its density against the selected band. |
| FOUND-20 | Density placement messages | Below the selected band: the sparsest comparator is {density} per km². · Above the selected band: the densest comparator is {density} per km². · Within the band spanned by the selected comparators. |
| FOUND-21 | GDP scale result | GDP scale · GDP per capita benchmark · {name} — {value} {unit} · Implied total GDP using {name}’s reported {value} {unit} per person, applied to {expected population / the typical population above}. No currency conversion; this is a scale check, not a forecast. · Select a comparator and enter an area or population to see a GDP scale. |
| FOUND-22 | Checklist heading | Checklist / Before posting a claim |
| FOUND-23 | Checklist items | **Measure the area.** Draw the tentative borders with Urth Atlas and note the area in square kilometres. The atlas measurement is the shared reference. · **Read the map and registration guides.** Check the TEP forum’s map-claim thread and TEPwiki’s Urth pages for current rules, reserved areas and the registration format. · **Look at the neighbours.** Read the wiki pages of at least two nearby nations or the closest existing claims. Note their scale, government and history before posting. · **Keep the numbers defensible.** Compare population, density and GDP per capita with the comparator table, and be ready to explain any outlier. · **Sketch the page before the claim.** Know what will go in your infobox — name, government, capital, area, population, currency. If a page already exists, run its link through Snapshot Check. · **Post the claim with the Cartographers.** Claims, borders and canon belong to the Cartographers and wiki editors. This brief is a starting sheet, not an application or an approval. |
| FOUND-24 | Checklist related line | Useful places: Urth Atlas ↗ and Snapshot Check. Claims and map decisions belong with the Cartographers. |
| FOUND-25 | Brief heading / note | Brief / Brief · Everything below is built in your browser from the fields above and the public figures in the comparison table. Nothing you type is sent anywhere. |
| FOUND-26 | Brief buttons / accessible label | Copy brief · Copied · Download .md · Print / Founding brief |
| FOUND-27 | Source note | {founding.json note} — see Appendix E. |
| FOUND-28 | Brief output copy | Dynamic Markdown headings, checklist, source lines and fallbacks in `founding-office/+page.svelte` — see the rewrite draft for the full list. |

---

## CHRON — The Chronicle

Page source: `src/routes/tools/chronicle/+page.svelte`  
Data source: `src/lib/data/chronicle.json`  
Full event list: **Appendix F**.

| ID | Element | Current copy |
| --- | --- | --- |
| CHRON-01 | SEO title | The Chronicle — Urth |
| CHRON-02 | SEO description | A timeline of foundings, unions, revolutions and transitions from public TEPwiki pages. |
| CHRON-03 | Kicker / H1 | The Chronicle / The Chronicle |
| CHRON-04 | Lede | A timeline from public TEPwiki pages: foundings, unions, revolutions and transitions, with every entry linked to the revision it came from. {n} entries from {m} pages. |
| CHRON-05 | Filter labels / placeholders / defaults | Search / Place, nation, event… · Era / All eras · Nation or place / All pages · Reset |
| CHRON-06 | Result count | Showing {n} of {total} entries. |
| CHRON-07 | Group count | {n} entry / entries |
| CHRON-08 | Entry source links | {nation} ↗ · revision {id} ↗ |
| CHRON-09 | Empty state | No entries match those filters. Reset the filters. |
| CHRON-10 | About H2 | About this timeline |
| CHRON-11 | About list | **Where the dates come from:** the “established” fields in public TEPwiki infoboxes, plus two dated diplomatic milestones from the Christie Island article. Each entry links to the page and revision it came from. · **Dates are shown as written.** Approximate and century dates are marked with “c.” and placed in the era of their earliest likely year. · **Not a complete history.** This is a starting chronology that can grow as more pages are added. It includes only events that appear on the linked pages. |
| CHRON-12 | Era labels | Before 1000 · 1000–1499 · 1500–1799 · 1800–1949 · 1950–present · Undated |

---

## CONLANG — Conlang Forge

Page source: `src/routes/tools/conlang-forge/+page.svelte`  
Model and data: `src/lib/conlang/model.ts`, `src/lib/conlang/starter.ts`, `src/lib/conlang/generator.ts`  
Blueprint, statuses, kinds and starter entries: **Appendix G**.

| ID | Element | Current copy |
| --- | --- | --- |
| CONLANG-01 | SEO title | Conlang Forge — Urth |
| CONLANG-02 | SEO description | Build a language for Urth: sound rules, grammar notes, a personal dictionary and a name generator. Saves in your browser. |
| CONLANG-03 | Kicker / H1 | Conlang Forge / Conlang Forge |
| CONLANG-04 | Lede | Set out sounds and spelling, keep a dictionary of words and meanings, write grammar notes and generate names from your own rules. Start with a blank language or the Packilvanian starter. Work saves in this browser; export JSON, CSV or Markdown when you need a copy. |
| CONLANG-05 | Loading note | Opening your language desk… |
| CONLANG-06 | Workbar labels / buttons | Language · New language · Duplicate · Delete · Add Packilvanian starter |
| CONLANG-07 | Save status | Saved in {IndexedDB vault / localStorage fallback} · download a Urth Folio below to back up. |
| CONLANG-08 | Save failure | Could not save to this browser — download a Urth Folio below before closing. |
| CONLANG-09 | Tabs | Desk · Sounds & spelling · Dictionary · Grammar & notes · Name generator · Export & blueprint |
| CONLANG-10 | Workbench accessible label | Workbench sections |
| CONLANG-11 | Desk kicker / H2 / note | Language profile / Language profile / Keep the name, purpose and source of this language here. The other tabs hold the working parts: sounds, dictionary, grammar notes, name forge and exports. |
| CONLANG-12 | Desk fields | Language name / Name of the language · Name in the language (optional) / e.g. luTamuk luBakhilfaniya · Description or purpose / Who speaks it, where it is used, what you want it to feel like… · Source label (if documented elsewhere) / e.g. TEPwiki page title · Source URL (optional) / https://tep.wiki/wiki/… · Source revision (optional) / e.g. 86085 |
| CONLANG-13 | Desk overview | Sounds / {n} onsets · {n} vowels · {n} long vowels · {n} codas · {n} place-name endings · Open sound rules → · Dictionary / {n} entries / {source-backed} source-backed · {reviewed} reviewed · {draft} draft. Keep words, phrases, affixes and names here. · Open dictionary → · Names & grammar / {word order or No word order set} / {stress or No stress rule yet} · {grammar notes started or no grammar notes yet}. · Open grammar & notes → |
| CONLANG-14 | Sounds kicker / H2 / note | Sounds & spelling / Sound rules / The name generator uses these lists to build new names. Separate sounds with commas or spaces; digraphs such as *sh* or *th* count as one item. These are working rules for your language, not a claim about real-world linguistics. |
| CONLANG-15 | Sound field labels / placeholders | Onsets (sounds that begin a syllable) · Short vowels · Long vowels (optional) / e.g. aa, ee, oo · Codas (sounds that end a syllable) · Place-name endings (optional) / e.g. han, esh, iya, ar, yat / Write them with or without a leading hyphen; the hyphen is removed when saved. |
| CONLANG-16 | Sound rule checkboxes | No nasal before another consonant / Keeps m, n, ng, ny and similar nasal codas out of the middle of generated names. · Long vowels do not end a word / The generator only uses long vowels in non-final syllables. |
| CONLANG-17 | Dictionary kicker / H2 / note | Dictionary / Dictionary / Keep the language’s vocabulary here: words, phrases, affixes and names you want to remember. Source-backed entries cite a page and revision; drafts are your own notes; reviewed entries have been checked by a conlanger. Nothing here is automatic canon. |
| CONLANG-18 | Dictionary toolbar | Search dictionary / Headword, meaning, note… · Kind / All kinds · Status / All statuses · Add word |
| CONLANG-19 | Entry editor labels | Edit dictionary entry / New dictionary entry · Edit entry / New entry · Untitled entry · Close · Headword (word, phrase or name) / e.g. hamiy · Kind · Meaning or gloss (separate senses with semicolons) / e.g. blood; life-force · Part of speech (optional) / noun, verb, particle… · Status · Romanization (optional) / If different from the headword · IPA or pronunciation (optional) / e.g. ha.mij · Usage, etymology or notes (optional) / Where the word comes from, register, dialect, warnings… · Example (optional) / A sentence or line using the entry · Example translation (optional) / What the example means in Staynish · Source label (optional) / e.g. TEPwiki page title · Source URL (optional) / https://tep.wiki/wiki/… · Source revision (optional) / e.g. 86085 |
| CONLANG-20 | Entry actions / errors | Save entry · Cancel · Delete entry · Add a headword before saving. · Add at least one meaning or gloss before saving. |
| CONLANG-21 | Dictionary status / empty / filters | Showing {n} of {total} entries. · Export dictionary → · This dictionary is empty. Add a word, phrase, affix or name to begin. · Add first word · No entries match those filters. · Edit · Source · rev {revision} |
| CONLANG-22 | Grammar kicker / H2 / note / labels | Grammar & notes / Grammar and notes / A few starters for the shape of the language. Keep notes short or long; this is your working notebook, not a finished reference grammar. · Basic word order / e.g. SVO · Stress rule / Where does stress usually fall? · Phonology notes (optional) / Sound changes, accents, rules the Name forge does not capture… · Spelling & orthography notes (optional) / Scripts, digraphs, capitalization, punctuation… · Grammar notes (optional) / Noun classes, cases, verb endings, pronouns, word order examples… |
| CONLANG-23 | Names kicker / H2 / note | Name forge / Name generator / Names are generated from this language’s onset, vowel, coda and ending rules. They are suggestions, not attested words; keep one as a draft dictionary entry if it fits. |
| CONLANG-24 | Name controls | Name kind · Place name / Region, city or land · Person name / Given or personal name · Place-name ending · Syllables · Generate names |
| CONLANG-25 | Name output labels | Suggested names · Rules-based · not attested · Copied · Copy all · Kept · Keep · Generate a batch to see suggestions. |
| CONLANG-26 | Name footnote | Names follow the rules on the Sounds tab. They are not checked against TEPwiki, and generated names are not dictionary entries until you keep them. |
| CONLANG-27 | Export kicker / H2 / note | Export, import & blueprint / Export and import / These exports cover this language project: JSON includes the profile and full dictionary, while CSV and Markdown are for reading, sharing or moving words into a spreadsheet. For one archive of every character and language, use the Urth Folio panel above. |
| CONLANG-28 | Export buttons / file input label | Download project JSON · Download dictionary CSV · Download dictionary Markdown · Copy dictionary Markdown · Import project JSON · Print · Import a language project JSON file |
| CONLANG-29 | Blueprint heading / note / table headings | Dictionary blueprint / Every entry in the Dictionary tab uses the same fields, whether you type it, import it or later have a backstage recipe propose a source-backed row for review. / Field · Required · What goes in it / Yes · No |
| CONLANG-30 | Blueprint subheadings | Statuses · Entry kinds |
| CONLANG-31 | Blueprint footnote | Source-backed entries carry a page label, URL and revision. Drafts are the user’s own working words. The written blueprint lives in `apps/urth/docs/conlang-dictionary-blueprint.md`. |
| CONLANG-32 | Empty state / source note | No language projects are open. / Start a new language · Built-in starter source: Packilvanian language on TEPwiki, revision 86085 ↗. User-created words stay in this browser’s local vault (IndexedDB with localStorage fallback) until you export a Urth Folio. |
| CONLANG-33 | Notices and confirms | New language project created. · Language duplicated. The copy is yours to edit. · Delete “{name}” and its dictionary from this browser? Export it first if you want a backup. · Language deleted from this browser. · Packilvanian starter opened. · Packilvanian starter added. · Dictionary entry updated. · Word added to the dictionary. · Delete “{entry}” from the dictionary? · Dictionary entry deleted. · “{name}” is already in the dictionary. · “{name}” kept as a draft name entry. · Dictionary copied as Markdown. · Project JSON downloaded. · Dictionary CSV downloaded. · Dictionary Markdown downloaded. · Imported “{name}”. |
| CONLANG-34 | Import errors | Could not read that language project file. · That file is not a language project. |
| CONLANG-35 | Generator warnings | Add at least one onset and one short vowel under Sounds before forging names. · The sound inventory is small, so fewer unique names were available. |
| CONLANG-36 | Kept-name notes | `Kept from the Name forge; generated from this language’s sound rules.` · gloss `Place name` / `Personal name`; part of speech `proper noun`. |
| CONLANG-37 | Export/system labels | `Untitled language` · `Untitled language` in export filenames · `(copy)` suffix · `Original language project` default source label · `Imported language` default import name · `Penultimate syllable (default)` default stress · `SVO` default word order · `Optional`/`No` labels as above. |

---

## HOW — How these tools work

Source: `src/routes/tools/how-it-works/+page.svelte`

| ID | Element | Current copy |
| --- | --- | --- |
| HOW-01 | SEO title | How these tools work — Urth |
| HOW-02 | SEO description | Sources, checks, privacy and the role of AI in Urth’s community tools. |
| HOW-03 | Kicker / H1 | Notes / How these tools work |
| HOW-04 | Lede | Urth has twenty years of maps, wiki pages and history, and a community with good reason to be wary of AI. These are the rules the tools are built on: public sources, visible checks, and a small enough footprint that anyone can see the work. |
| HOW-05 | Ground rules H2 | Ground rules |
| HOW-06 | Rule — Public sources only | **Public sources only.** The tools read public TEPwiki pages and Urth Atlas / UrthMaps. They do not read Discord messages, the community Ledger, forum roleplay prose, private drafts, or member DMs. |
| HOW-07 | Rule — No training | **No training on community content.** Community text is not used to train models. If a model is used later, it will be a self-hosted open-weight model, not an external AI provider, and live requests would run with zero data retention and no payload logging. |
| HOW-08 | Rule — Optional name suggestions | **Optional name suggestions.** Character Builder can ask cuename.com for real-world name suggestions. cuename is a procedural name API, not an AI model. Only the chosen style, count and optional gender are sent; no character fields, names or account details leave the browser. If the service is unavailable, manual entry still works. |
| HOW-09 | Rule — Flag, never rewrite | **Flag, never silently rewrite.** Arithmetic and format checks raise questions about a page; the raw wiki value stays visible and nothing is auto-corrected. |
| HOW-10 | Rule — People own canon | **People own canon.** Urth Snapshot and Snapshot Check are references, not authorities. Cartographers decide claims, wiki editors decide accuracy, and no output is official canon because a tool produced it. |
| HOW-11 | Rule — No ghostwriting | **No ghostwriting.** These tools do not write roleplay posts, character voices, constitutions or history for members. |
| HOW-12 | Rule — Works with model off | **Works with the model switched off.** Urth Passport, Character Builder, Urth Snapshot, Snapshot Check, Founding Office, The Chronicle and Conlang Forge are deterministic code and call no language model at all. |
| HOW-13 | Rule — Local vault, durable folio | **Local vault, durable folio.** Character sheets and language projects save in IndexedDB (with a localStorage fallback). Because browsers can clear local storage, the workbench provides **Urth Folio**: one readable, self-contained HTML archive, a JSON backup, or a compressed restore code/forum DM pack. The site stores none of it. |
| HOW-14 | Rule — Community saving | **Community saving is verified and encrypted.** **Urth Courier** lets members verified by a maintainer invite code save an encrypted folio to the community GitHub archive and reopen it on another device with a Waybill. Encryption happens in the browser; the Worker holds the community GitHub token and never sees plaintext or the Waybill key. Members never connect personal GitHub accounts. Local tools and Urth Folio exports stay open to everyone. |
| HOW-15 | Table heading | What exists now |
| HOW-16 | Table headers | Tool · Status · Notes |
| HOW-17 | Passport row | Urth Passport / Available / Five-question quiz. Suggests three places and three roles. Runs entirely in the browser; no account, no writing, no AI model. |
| HOW-18 | Character Builder row | Character Builder / Available / Local character sheets following the forum form, with optional additions and a sixth connections section. Several characters per browser, live preview, Markdown copy, JSON import/export. Optional real-world name suggestions come from cuename.com (procedural API; only style, count and optional gender are sent). |
| HOW-19 | Snapshot row | Urth Snapshot / Available / Paste any TEPwiki article link or title to make an info card for a nation or territory, sized for forum signatures or profiles. Reads the current infobox; fields with high or medium Snapshot Check flags are left off the card. |
| HOW-20 | Snapshot Check row | Snapshot Check / Available / Paste a TEPwiki article link to read the current infobox facts and run basic sanity checks on the numbers. No storage; flags are questions to check, not verdicts. |
| HOW-21 | Founding Office row | Founding Office / Available / Nation-planning worksheet: tentative area, comparator density and GDP scale from public TEPwiki infoboxes, and an exportable Markdown brief. No claim is submitted; Cartographers decide every claim. |
| HOW-22 | Chronicle row | The Chronicle / Available / Timeline of establishment events from public TEPwiki pages, filterable by era, nation and text, with every entry linked to its source revision. Starts with foundings and state transitions, not every sentence. |
| HOW-23 | Conlang Forge row | Conlang Forge / Available / Language workbench: local projects with sound rules, grammar notes, an editable dictionary of words and meanings, and a procedural name forge driven by the project’s own rules. Includes a source-backed Packilvanian starter and JSON/CSV/Markdown export. No AI runs in the workbench. |
| HOW-24 | Model-fit H2 | Where a model fits, and where it does not |
| HOW-25 | Model-fit intro | The public tools use no AI model. That is deliberate. The optional AI helper runs only for maintainers, from the command line, and its output is never published automatically. |
| HOW-26 | Model-fit list item — Public tools deterministic | **Public tools are deterministic:** parsing, card drawing, TEPwiki fetching, arithmetic checks, timeline filtering, character-sheet storage and rule-based name generation. Optional cuename.com suggestions in Character Builder are procedural, not an AI model. Cards, character sheets, language projects and founding briefs are built locally in your browser; Snapshot Check reads one public TEPwiki revision and checks it in your browser. |
| HOW-27 | Model-fit list item — Backstage helper | **Backstage helper (maintainer-only):** one self-hosted LFM3-1.7B model on Modal is shared by fixed task recipes — for example `snapshot.review` for page inconsistencies or `conlang.extract_lexicon` for dictionary rows from a public page. Each recipe has its own instructions and strict JSON schema; callers choose a task, not an arbitrary prompt. Every candidate must carry an exact quote and source id, code verifies them and drops unverified output, and a maintainer decides what to do next. There is no public AI endpoint and no AI button on the site. |
| HOW-28 | Model-fit list item — No member writing | **No member writing or Discord data:** public TEPwiki text only, on infrastructure we control, with no training and no retention of request payloads. |
| HOW-29 | Model-fit list item — Consent | **Community consent first:** any future model-assisted public feature will be disclosed here and in the tool before it appears. Nothing is added silently. |
| HOW-30 | What tools do not do H2 | What these tools do not do |
| HOW-31 | Not-do list | **No archive scraping.** No Ledger, Discord channels or forum roleplay threads. · **No automatic canon.** No tool edits TEPwiki, approves a map claim, or changes a nation’s wiki page. · **No currency conversion.** Figures stay in the unit reported on the page; no invented exchange rates. · **No replacement for people.** Cartographers, wiki editors, conlangers and volunteers remain the decision-makers. |
| HOW-32 | Foot paragraph | Urth’s tools are public and need no account. Snapshot Check reads current public TEPwiki revisions; Urth Snapshot cards and checks flag inconsistencies without changing source data. If you have a correction or a concern, tell a maintainer. |
| HOW-33 | Foot links | Take the Urth Passport → · Build a character → · Make a Snapshot card → · Check a TEPwiki page → · Founding Office → · The Chronicle → · Conlang Forge → · Back to the tools · Urth main page |

---

## FOLIO — Urth Folio

Panel source: `src/lib/components/FolioTransfer.svelte`  
Export source: `src/lib/folio.ts`

| ID | Element | Current copy |
| --- | --- | --- |
| FOLIO-01 | Kicker / H2 | Urth Folio · backup & transfer / Backup and transfer |
| FOLIO-02 | Vault state | IndexedDB vault · localStorage fallback · No local storage · {size} used |
| FOLIO-03 | Persistence state | Browser persistence granted. · Browser may clear local data. · Last folio: {date} · backup recommended |
| FOLIO-04 | Panel note | Characters and languages save in this browser’s local vault, but browser storage is not an archive. Export a folio to back up or move your work. One file carries every character and language, opens offline as a document and can be imported back. A restore code can also be kept in a forum DM or trusted archive. |
| FOLIO-05 | Persistence prompt | Ask this browser to keep local data — browsers may still evict local data if storage runs low, so keep an exported folio. |
| FOLIO-06 | Action buttons | Download publishable folio (.html) · Download backup (.json) · Copy restore code · Copy forum DM pack |
| FOLIO-07 | Restore summary / note | Restore or receive a folio / Choose a folio file (`.html`, `.json` or `.txt`) or paste a restore code from a forum DM. Restored items are added alongside what is already here; nothing is overwritten. Imported entries are local copies, not automatic canon. |
| FOLIO-08 | Restore controls | Choose folio file · Import a Urth Folio file · Or paste a restore code or forum pack / placeholder `URTH-FOLIO-1:g:…` · Restore pasted code |
| FOLIO-09 | Footer note | After copying a forum pack, open a new forum message ↗ and paste it into a message to yourself or a trusted archivist. The folio leaves this browser only when you copy or download it; no server stores it. |
| FOLIO-10 | Panel statuses | Backup JSON downloaded. Keep it somewhere safe; it can be imported back with the restore panel. · Restore code copied ({n} characters). Paste it into a forum DM, a private note, or back here to restore. · Large archive: some forum posts truncate long messages, so the `.html` or `.json` download is safer. · Forum DM pack copied ({n} characters). Paste it into a message to yourself or a trusted archivist on the forum. · Large archive: the forum may truncate this message; download the `.html` or `.json` folio instead. · This browser granted persistent storage for the local vault. · The browser did not grant persistent storage. Keep a folio export as a backup. · Opening folio… · Restored {n} characters and {m} languages. They were added alongside your existing work; nothing was overwritten. |
| FOLIO-11 | Panel errors | Could not build the folio. · Could not build the backup. · The browser would not copy to the clipboard. · Could not create a restore code. · Could not create the forum pack. · Could not restore that folio. |
| FOLIO-12 | Export metadata | A TEP community · Urth · Exported {date} · {n} characters · {m} languages |
| FOLIO-13 | Export HTML intro | This file contains a readable copy and backup of the data. Open it offline, print it or publish it as a document. The same file can be imported back into the Urth tools at urth.tep.one. |
| FOLIO-14 | Export HTML headings | Characters · Languages · This folio is empty. · Character sheet · Language · {n} entries · Sound rules · Dictionary · No dictionary entries yet. · Phonology notes · Orthography notes · Grammar notes · No detail fields filled in. · Source: {source} |
| FOLIO-15 | Export language field labels | Onsets: {list} · Short vowels: {list} · Long vowels: {list} · Codas: {list} · Place-name endings: {list} · Stress: {value} · Word order: {value} · Untitled language · (no meaning yet) |
| FOLIO-16 | Export errors | That is not an Urth Folio. · That file is not an Urth Folio archive. · The folio exists but contains no readable characters or languages. · This browser cannot unpack a compressed folio code. · That does not look like an Urth Folio restore code. · The restore code could not be unpacked. Check that the whole code was copied. · Paste a folio code or choose a folio file first. · That JSON file is not an Urth Folio. · That HTML folio has an unreadable data block. · That does not look like an Urth Folio file or restore code. |
| FOLIO-17 | Forum pack intro | **Urth Folio backup — {date}** · Contains **{n} characters** and **{m} languages**. · - Characters: {names / none} · - Languages: {names / none} |
| FOLIO-18 | Forum pack instructions | Keep this message, or send it to a trusted archivist. To restore, open https://urth.tep.one/tools/characters (or /tools/conlang-forge), open "Restore or receive a folio", and paste the code below. The code is compressed text, not a link; no server stores it. |
| FOLIO-19 | Forum pack block | `[details="Urth Folio restore code"]` · ` ```text ` · `[/details]` |
| FOLIO-20 | Export content labels | `rev {revision}` · source label display in exported language entries; `Character sheet` kicker; character and language section titles reuse model data. |

---

## COURIER — Urth Courier

Panel source: `src/lib/components/CourierPanel.svelte`  
Client source: `src/lib/courier.ts`

| ID | Element | Current copy |
| --- | --- | --- |
| COURIER-01 | Kicker / H2 | Urth Courier · community saving / Community archive |
| COURIER-02 | Account state | Verified member · until {date} · Verification required to save |
| COURIER-03 | Panel note | Urth Courier keeps an encrypted copy of your Folio in the community GitHub archive and syncs it across your devices. Only members verified by a maintainer invite code can save. Everyone can still use the local tools and export a Urth Folio. The archive never sees your Waybill key or plaintext. |
| COURIER-04 | Setup / unavailable states | Checking Courier setup… · Courier status is unavailable. · Try again |
| COURIER-05 | Invite setup warning | Invite-code verification is not configured on this deployment yet. Local tools and exports still work. |
| COURIER-06 | Invite form | Maintainer invite code / placeholder `URTH-INV-…` · Verify invite code · Invite codes are issued by Urth maintainers. Verification lasts for this browser session; you can sign out at any time. |
| COURIER-07 | Verified start note | You are verified. Create a new community archive or join an existing one with a Waybill. |
| COURIER-08 | Storage warning | Community archive storage is not switched on yet. A maintainer still needs to finish the community GitHub setup. |
| COURIER-09 | New archive block | New archive / Encrypt this browser’s Folio and send it to the community archive. You will get a Waybill. / Create community archive |
| COURIER-10 | Join block | Join with a Waybill / Already have a Waybill from another device? Unlock the archive here. / Waybill / placeholder `URTH-WAY-2:…` / Join Courier archive |
| COURIER-11 | Auto-save note | Changes save automatically a few seconds after you stop typing. This page also checks the community archive on load, on focus, every minute, and when you press Sync now. |
| COURIER-12 | Sync state | Checking the community archive… · Last saved: {time} · changes waiting to save |
| COURIER-13 | Sync buttons | Sync now · Copy Waybill |
| COURIER-14 | Conflict block | **Courier conflict.** This browser and the community archive both changed since the last save. Pick one copy; nothing has been overwritten yet. · This browser: {n} characters, {m} languages. Community archive: {n} characters, {m} languages. · Keep this browser and update the archive · Load the community copy · If you are unsure, export a Urth Folio from the panel above before choosing. |
| COURIER-15 | Waybill details heading / labels | Waybill & connection / Waybill (keep private) |
| COURIER-16 | Waybill hint | A verified member with this Waybill can open this archive on another device. Keep it like a password. Lose it and the archive cannot be decrypted; export a Urth Folio as a backup too. |
| COURIER-17 | Archive buttons / delete hint | Copy Waybill · Delete community archive · Disconnect this browser · Deleting removes the current archive from GitHub; earlier encrypted versions may remain in Git history. Disconnecting leaves the archive for other devices. |
| COURIER-18 | Sign out | Sign out of verification |
| COURIER-19 | Status messages | Checking invite code… · Verified. Resuming community saving… · Verified member. You can now create or join a Courier archive. · Signed out of Courier verification. Local work stays in this browser. · Encrypting your folio and sending it to the community archive… · Community archive created. Copy the Waybill below to connect another device. · Checking the Waybill and unlocking the community archive… · Join cancelled. Local work was kept. · Joined the Courier archive. Loaded {n} characters and {m} languages. Changes save automatically. · Courier conflict: this browser and the community archive both have changes since the last save. Choose which copy to keep below. · Loaded a newer copy from the community archive ({n} characters, {m} languages). · Already in step with the community archive · {time} · Saved to the community archive · {time} · Auto-saved to the community archive · {time} · Waybill copied. Keep it private: it unlocks the archive for verified members. · Encrypting this browser’s archive and updating the community copy… · Kept this browser’s archive and updated the community copy · {time} · Loaded the community copy · {time} · Community archive deleted. Local work stays in this browser. · This browser is disconnected from the community archive. Local work stays here. |
| COURIER-20 | Confirm dialogs | This browser already has local work. Joining will replace it with the Courier archive ({n} characters, {m} languages). Export a Urth Folio first if you are unsure. Continue? · Load the community archive copy into this browser? Local changes made since the last save will be replaced. · Delete the community archive for this Waybill? Other devices using it will lose the remote copy. Your local copy stays in this browser. GitHub history may keep earlier encrypted versions. · Disconnect this browser from the community archive? The remote copy stays in the community archive and can be rejoined with the Waybill. |
| COURIER-21 | Client errors | That does not look like a Courier Waybill (URTH-WAY-2:…). · The Waybill key is not valid. · That does not look like a Courier archive envelope. · That Waybill does not unlock this community archive. · Could not reach the Courier service. Check your connection and try again. |
| COURIER-22 | Panel fallback errors | Could not check Courier status. · Could not verify that invite code. · Could not sign out. · Verify with a maintainer invite code first. · Could not create the community archive. · That Waybill does not match its archive slot. Check that it was copied completely. · Could not join that Courier archive. · Verification expired or was revoked. Enter a maintainer invite code again to resume community saving. · Community saving failed. · The browser would not copy the Waybill. · Could not overwrite the community copy. · Could not load the community copy. · Could not delete the community archive. |

---

## API — Public Worker messages

### `/api/check` — `worker/index.js`

| ID | Element | Current copy |
| --- | --- | --- |
| API-01 | Missing input | Paste a TEPwiki article link. |
| API-02 | Long link / title | That link is too long. · That page title is too long. |
| API-03 | Malformed link | That does not look like a valid link. |
| API-04 | Wrong host | Only TEPwiki links (tep.wiki) are supported. |
| API-05 | Bad article link | The page title in that link could not be read. · Use an article link like https://tep.wiki/wiki/Free_Pax_States. |
| API-06 | Disallowed page type | Only article pages can be checked (not talk, user, file, template or special pages). |
| API-07 | Bad title | That page title contains characters that cannot be checked. |
| API-08 | Wrong method | Use GET for /api/check. |
| API-09 | Upstream failures | Could not reach TEPwiki right now. Try again in a moment. · TEPwiki returned an error ({status}). Try again in a moment. · TEPwiki sent an unreadable response. |
| API-10 | Not found | No TEPwiki article found for “{title}”. |

### `/api/courier` — `worker/courier.js`

| ID | Element | Current copy |
| --- | --- | --- |
| API-11 | Origin / body envelope | Cross-origin request refused. · Request body is too large. · Request body must be a JSON object. · Missing encrypted envelope. · Encrypted envelope has unexpected fields. · Encrypted envelope is not valid. |
| API-12 | Archive size / slot | Archive is too large for community saving. Download a folio file instead. · That archive slot is not valid. |
| API-13 | Archive access | The community archive could not be reached. Try again shortly. · Community archive access is not configured correctly. · The community archive could not be read. · The community archive returned an unreadable response. · The community archive returned an unexpected file response. · The stored archive is not readable. |
| API-14 | Capability | Missing archive capability. · Archive capability does not match this slot. |
| API-15 | Invite / auth | Method not allowed. · Too many invalid invite attempts. Try again in a few minutes. · Invite-code access is not configured on this deployment yet. · Enter an invite code from a maintainer. · That invite code is not valid. · Verify with a maintainer invite code before using community saving. |
| API-16 | Storage / lookup | Community archive storage is not configured yet. · No community archive was found for that Waybill. · Too many saves in a short time. Try again in a minute. |
| API-17 | Save / conflict / delete | The archive changed while saving. Sync again to check the latest copy. · The community archive could not save this update. · The community archive could not be written. · The community archive returned an unreadable save response. · The community archive did not return a revision. · The community archive could not delete that copy. |
| API-18 | Routing / fallback | Not found. · The Courier service hit an unexpected error. |

---

## Appendix A — Urth Passport data and result copy

Sources: `src/lib/passport/data.ts`, `src/lib/passport/engine.ts`

### A.1 Questions

| Key | Prompt | Helper | Options (label — description) |
| --- | --- | --- | --- |
| theme | What pulls you into a world first? | Pick the one closest to you — you can always explore the rest later. | **Power, borders and the big picture** — Alliances, rivalries, statecraft and the shape of the map. · **Courts, intrigue and the people behind the throne** — Who really decides, and what happens when they disagree. · **Trade, money and busy crossroads** — Ports, markets, currencies and the people who move things. · **Culture, language, faith and daily life** — Beliefs, food, festivals, tongues and the texture of a place. · **Wild places, maps and the unknown** — New ground, old ruins, landscapes and the road itself. · **Ordinary people and local stories** — Neighbours, work, family, small dramas and belonging. |
| setting | Where do you feel most at home? | Geography is a mood. Pick the one you would want to read about tonight. | **A busy coast or island chain** — Sea air, ports, archipelagos and horizons. · **Mountains, highlands or river valleys** — High ground, deep valleys and a bit of weather. · **Wide open country** — Plains, forests, steppe or desert — room to breathe. · **A dense city, capital or crossroads** — Crowded streets, halls of power and everything within walking distance. · **A bit of everything, across regions** — A place that spans biomes, cultures and regions. · **Surprise me** — No preference — show me places that fit the rest of my answers. |
| pace | What pace sounds right? | There is no wrong answer; this only changes where we point you first. | **World stage** — Summits, alliances, rivalries and decisions that echo. · **Region and neighbors** — One corner of Urth, its borders and the people next door. · **One city, island or town** — A smaller stage where one person can still matter. · **Mostly here to wander** — I want room to explore before I choose a side. |
| role | What kind of role sounds most like you? | These are starting points, not rules. You can try another later. | **Delegate and envoy** — Talk, listen, and find the deal. · **Merchant and fixer** — Move goods, favors and information. · **Scholar and scribe** — Keep records and ask good questions. · **Traveller and mapmaker** — Learn the world on foot. · **Artist, chronicler or keeper of faith** — Make a place feel lived-in. · **Officer and strategist** — Plans, logistics and consequences. · **I would rather watch and learn first** — No role yet — let me look around. |
| arrival | How do you want to arrive? | You do not need to own a nation to take part. Pick whatever sounds lightest. | **Found my own nation** — I will bring a flag and a map claim to the Cartographers. · **Join an existing nation** — I would like to build a character inside somewhere that already exists. · **Play a character without ruling** — A traveller, reporter, merchant or student — attached, not in charge. · **Just explore for now** — No commitment. Let me read and look around. |

### A.2 Matching phrases

| List | Current copy |
| --- | --- |
| Theme phrases | power: big-picture politics and borders · court: courts and the people behind power · trade: trade and busy crossroads · culture: culture, faith and everyday life · frontier: wild places and discovery · everyday: ordinary lives and local stories |
| Setting phrases | islands: life on coasts and islands · mountains: mountain and river country · open: wide open country · city: a dense city or crossroads · spanning: a place that spans regions |
| Pace phrases | grand: world-stage stakes · regional: regional neighbors · local: a local stage · wander: room to wander |

### A.3 Roles

| Role | Name | Short | Description | First move |
| --- | --- | --- | --- | --- |
| diplomat | Delegate & envoy | Talk, listen and find the deal. | Represent a nation or faction in negotiations, summits and quiet conversations. Good if you like reading people and keeping track of who owes whom. | Ask a nation’s players whether they need an envoy, an observer or another voice at the table. |
| trader | Merchant & fixer | Move goods, favors and information. | Work the ports, markets and back channels where money and influence change hands. Good if you enjoy leverage and practical plans. | Look for a port city, trading hub or company to attach yourself to. |
| scholar | Scholar & scribe | Keep records and ask good questions. | Dig into history, law, science, religion — or keep the record straight. Good if you like details and connecting old facts to new ones. | Choose a wiki page that hooks you and ask its editors what still needs work. |
| traveller | Traveller & mapmaker | Learn the world at your own pace. | Arrive from elsewhere and explore roads, sea routes, border towns and the spaces between nations. Good for learning the world before picking a side. | Pick one place on Urth Atlas and trace a route to another. |
| culture | Artist, chronicler & keeper of faith | Make a place feel lived-in. | Shape the rituals, stories, music, food or beliefs that give a nation its texture. Good if you care about why people live the way they do. | Find a culture or religion page and add your question to the conversation. |
| officer | Officer & strategist | Plans, logistics and consequences. | Serve a state, fleet or faction where preparation matters. Good if you like clear objectives and seeing them through. | Ask a nation’s players what kind of service or planning help they need. |
| observer | Observer first | No commitment yet. | Read, watch and ask questions until something or someone pulls you in. There is no wrong way to start. | Bookmark two places from your matches and follow one thread or wiki page. |

### A.4 Places

Source: `PLACES` in `src/lib/passport/data.ts`. Each place also carries a `kind`, `wikiTitle`, `wikiUrl`, theme/setting/pace tags (functional, not copy).

| Place | Kind label | Blurb | Chips |
| --- | --- | --- | --- |
| Free Pax States | Nation | A federal monarchy and archipelago across Southeast Yasteria and Cereneria, with a tropical climate, desert regions and a mix of cultures. | Federal monarchy · Archipelago · Tropical & desert |
| Packilvania | Nation | The largest country on Urth by area: a theocratic monarchy in Yasteria Major whose provinces span deserts, coasts and many biomes. | Theocratic monarchy · Largest by area · Megadiverse |
| Great Morstaybishlia | Nation | A transcontinental parliamentary monarchy in Aurora and southern Cereneria, including Staynes, Kaltariezh and other lands. | Constitutional monarchy · Transcontinental · Long imperial history |
| Vekaiyu | Nation | A green country of forests, plains and western mountains, shaped by a turbulent political past and a relatively new government. | Forests & plains · Western mountains · New government |
| South Hills | Nation | The United Confederation of Concordian States: a transcontinental federal republic across much of Concord, with rich and varied ecosystems. | Federal republic · Concord · Biodiverse |
| Volkia | Nation | A federal republic in Western Itur — the most populous majority-lupine country on Urth — with 29 provinces and its capital at Vretmir. | Federal republic · Majority lupine · 29 provinces |
| Fortuna | Nation | The Second Fortunan Empire: an island nation spanning the Aspirian Isles off the Yasterian coast. | Island nation · Aspirian Isles · Unitary dictatorship |
| North Dveria | Nation | A republic on the eastern coast of the Gulf of Itur, independent since 2014, with a population of about 7.9 million. | Republic · Gulf of Itur · Independent since 2014 |
| Esteira | Nation | A centralized republic in northwest Gondwana with 15 departments, a population of nearly 30 million and its capital at Porto Verde. | Republic · Northwest Gondwana · 15 departments |
| Allegheny | Nation | A landlocked country in Yasteria where mountains, plateau and the Ufrata River meet, on the borders of Packilvania, Drakkengard and Vekaiyu. | Landlocked · Mountains & plateau · Ufrata River |
| Jiduan | Nation | A constitutional monarchy in the Gulf of Jiduan, made up of 19 provinces and 8 island territories, with its capital at Garangol. | Constitutional monarchy · Gulf of Jiduan · Islands & provinces |
| Beirais | Nation | A republic on the eastern Yasterian coast with mainland territory, southern islands and the Channel Isle, centred on Angra. | Republic · Eastern Yasteria · Autonomous islands |
| Kuter Kebir | Special Administrative Region | A Special Administrative Region of Free Pax States in Pontuarya: a former fishing village turned trading post with a mostly Feline population. | SAR of Free Pax States · Trading port · Mostly Feline |
| Christie Island | Nation | An island country in the Halcyon Sea, known as a hub of international diplomacy — the Prime Meridian passes through it. | Island country · Diplomatic hub · Prime Meridian |
| Aurora | Continent | A large continent in Urth’s south and east, home to Great Morstaybishlia and a wide range of other nations. | Continent · South & east · Many nations |
| Cereneria | Island region | A region of hundreds of islands southeast of the Yasterian mainland. | Island region · Southeast of Yasteria · Hundreds of islands |
| Gondwana | Continent | A southern continent of tropical rainforest, deserts, mountains and tundra. | Continent · Southern hemisphere · Rainforest to tundra |

### A.5 Result labels and steps

| Element | Current copy |
| --- | --- |
| Match labels | Strongest match · Also worth a look |
| Role notes | Your pick · A natural second angle · A flexible third option |
| Step 1 text / link | `Read the TEPwiki page for ${top.name} — enough to see whether it hooks you.` / `${top.name} on TEPwiki` |
| Step 2 text / link | `Open Urth Atlas and find where it sits on the map.` / `Open Urth Atlas` |
| Found steps | `Founding a nation is the longer path: read the Nation Registration Guide before claiming anything.` / link `Nation Registration Guide` · `You do not have to start as a founder. You can explore or play a character while you plan; nothing on this site is a map claim.` |
| Join steps | `Ask ${top.name}’s players whether they are open to new players, and what kind of character would fit.` · `You can arrive as a character without ruling anything — the role ideas above are a low-pressure way in.` |
| Character steps | `Pick one of the role ideas above and ask ${top.name}’s players whether a newcomer can join as that kind of character.` · `No nation ownership or wiki editing is needed to start as a character; keep your first scene small.` |
| Explore steps | `No account or commitment needed: follow links from these pages and read whatever catches your eye.` · `When you are ready, the forum and community are there — you do not have to post yet.` |
| Share summary | `My Urth Passport: ${places}. Starter role: ${role}.` |
| Fallbacks | `Traveller` (default name / share role fallback) |

---

## Appendix B — Character Builder sections and fields

Source: `src/lib/characters.ts` (`CHARACTER_SECTIONS`). Optional fields carry the `optional` tag; hints are shown above the input. Placeholders are current baseline values.

### B.1 Sections

| ID | Label / title | Roman | Intro |
| --- | --- | --- | --- |
| information | Information | I | Basic identity and role. |
| appearance | Appearance | II | Physical description. |
| personality | Personality | III | Beliefs, habits and goals. |
| gear | Gear | IV | Items carried and signature possessions. |
| history | Events & history / Events and history | V | Past events and background. |
| connections | Connections | VI | Family, allies, rivals and other ties. |

### B.2 Fields

| Section | Label | Hint | Placeholder | Flags |
| --- | --- | --- | --- | --- |
| Information | Name | — | Full name or the name they use | required |
| Information | Nickname | — | What friends, rivals or colleagues call them | |
| Information | Gender | — | e.g. woman, man, non-binary, varies by species | |
| Information | Pronouns | — | e.g. she/her, he/him, they/them | optional |
| Information | Species | — | e.g. human, elf, synthetic, non-human | |
| Information | Age | — | Chronological or apparent age | |
| Information | Place of birth | — | City, nation or world | |
| Information | Current residence | — | Where they live now | optional |
| Information | Occupation | — | Work, role or calling | |
| Information | Affiliation / allegiance | — | Nation, faction, employer, or none | optional |
| Appearance | Height | Feet/inches and metres. | e.g. 5 ft 8 in / 1.73 m | |
| Appearance | Weight | Pounds and kilograms. | e.g. 150 lb / 68 kg | |
| Appearance | Hair | Colour, length, description. | Hair, colour, cut, how it is usually worn | multiline |
| Appearance | Skin | Colour, freckles, moles, etc. | Skin, markings, texture or other features | multiline |
| Appearance | Distinguishing marks | Birthmarks, scars, disfigurements, etc. | Anything that makes them recognisable | multiline |
| Appearance | Eyes | Colour, shape, eyelashes, and pupil description if non-human. | Eyes, gaze, unusual features | multiline |
| Appearance | Clothing | What styles does the character usually wear? Add a list of favourite outfits if desired. | Usual-cut clothes, uniforms, favourite outfits | multiline |
| Appearance | Voice and manner | How they sound, move and carry themselves. | Voice, posture, habits of movement | multiline, optional |
| Personality | Temperament | — | How they usually respond to the world | multiline |
| Personality | Moral / ethical beliefs | — | What they think is right, fair or unforgivable | multiline |
| Personality | Religious beliefs | — | Faith, practice, doubt or refusal | multiline |
| Personality | Political stance | — | Where they sit in Urth’s arguments and institutions | multiline |
| Personality | Hobbies | — | What they do for pleasure or purpose | multiline |
| Personality | Habits | — | Routines, tells and everyday rituals | multiline |
| Personality | Quirks / eccentricities | — | Small oddities that make them themselves | multiline |
| Personality | Likes | — | Things they enjoy or seek out | multiline |
| Personality | Dislikes | — | Things they avoid or resent | multiline |
| Personality | Fears | — | What they are afraid of, and what they do about it | multiline |
| Personality | Strengths | — | Skills of character, talents, advantages | multiline |
| Personality | Weaknesses | — | Flaws, blind spots, soft spots | multiline |
| Personality | Short-term goals | — | What they want in the next days or months | multiline |
| Personality | Long-term goals | — | What they are working toward over years | multiline |
| Personality | Hopes and desires | — | What they quietly want most | multiline |
| Personality | Skills | — | Practical capabilities, languages, trades, training | multiline |
| Gear | Always has | Items carried on hand or within easy reach. | Everyday objects, tools, tokens, weapons | multiline |
| Gear | Sometimes has | Occasional tools, documents, finery or companions. | Things they carry only when the occasion calls for it | multiline |
| Gear | Signature possession | One object that says something about them. | A keepsake, weapon, instrument, badge or book | multiline, optional |
| Events & history | Recent notable events | — | What has happened to them lately | multiline |
| Events & history | Bad events in the past | — | Losses, failures, betrayals, disasters | multiline |
| Events & history | Good events in the past | — | Wins, meetings, lucky turns, new starts | multiline |
| Events & history | History and background details | — | Upbringing, education, career, the long version | multiline |
| Connections | Family | — | Parents, siblings, children, chosen family | multiline |
| Connections | Friends and allies | — | People they trust or work with | multiline |
| Connections | Rivals and enemies | — | People who oppose, obsess over or hunt them | multiline |
| Connections | Organisations and patrons | — | Nations, factions, guilds, mentors, employers | multiline, optional |
| Connections | Secrets and open questions | — | Hooks you want to reveal later | multiline, optional |

---

## Appendix C — Character name suggestion styles

Source: `src/lib/name-suggestions.ts` (`NAME_STYLE_GROUPS`)

| Group | Styles |
| --- | --- |
| Europe | English / American · French · Spanish · Italian · Irish · Scottish · Norwegian · Danish · Finnish · Maltese · Russian · Latin / Roman |
| Middle East & Africa | Turkish · Hebrew / Jewish · Palestinian · Pakistani |
| Asia & Pacific | Hindi · Chinese · Japanese · Korean · Vietnamese · Thai · Australian |
| Americas | Canadian · Brazilian · Jamaican · Trinidad & Tobago |

---

## Appendix D — Snapshot Check issue copy and fact labels

Sources: `src/lib/checker.ts`, `src/routes/tools/snapshot/check/+page.svelte`

### D.1 Parser notes and fact labels

| Element | Current copy |
| --- | --- |
| Parser notes | Could not parse a numeric population value. · Implausibly small for a population; may be a year entered in the population field. · No year found for this population figure. · Could not parse a numeric GDP value. · No year found for this GDP figure. |
| Fact labels | Name · Official name · Capital · Administrative centre · Largest city · Largest settlement · Government · Leaders · Legislature · Official languages · Regional / recognised languages · Demonym · Motto · Anthem · Area (km²) · Area (sq mi) · Population · Population density · GDP (nominal) · GDP (nominal) per capita · GDP (PPP) · GDP (PPP) per capita · Currency · Gini · HDI · ISO code · Calling code · Internet TLD · Drives on · Date format · Time zone · Established |
| Kind labels | No infobox · Unresolved · Sovereign state · Territory · Contested territory |
| Severity labels | High · Medium · Low · Info |

### D.2 Issues

Dynamic placeholders below follow the source template literals. `severity` is the severity assigned by `checker.ts`.

| Code | Severity | Current message | Current suggestion |
| --- | --- | --- | --- |
| NO_INFOBOX | high | No Infobox template was found on this page. Snapshot Check only reads infobox fields. | Check that this is a nation, territory or other page with an Infobox template. |
| EMPTY_INFOBOX | high | The infobox contains no usable values (its fields are blank or only HTML comments). | Check the TEPwiki page or use another source; no values were inferred. |
| AREA_CONVERSION_MISMATCH | medium / low | Listed area in sq mi ({sq mi} sq mi) differs from the km²-to-sq-mi conversion of the listed km² ({expected} sq mi) by {percent}%. | Check which area figure is source-correct. |
| DENSITY_MISMATCH | medium / low | Listed population density ({density}/km²) differs from latest population ({pop}, {year}) ÷ area ({area} km²) = {computed}/km² by {percent}%. | Check whether density uses a different population year or land-area definition. |
| POPULATION_VALUE_LOOKS_LIKE_YEAR | medium | The {qualifier} population field contains {value}, which is implausibly small for a population and looks like a year placed in the population field. | Check whether this value is a year or a population; if it is a year, move it to the matching year field. |
| POPULATION_NEEDS_REVIEW | low | The {qualifier} population value could not be accepted automatically: {notes or Value needs review.} | Confirm the value and year from the source page. |
| POPULATION_YEAR_MISSING | low | The {qualifier} population value has no year in the infobox. | Find the year on the source page or confirm it is unavailable. |
| GDP_NEEDS_REVIEW | low | The {measureLabel} GDP {stat} value could not be fully parsed: {notes} | Confirm the raw value and year. |
| GDP_YEAR_MISSING | low | The {measureLabel} GDP {stat} value has no year in the infobox. | Find the year on the source page. |
| GDP_POPULATION_YEAR_MISMATCH | low | {MeasureTitle} GDP is for {gdpYear or an unknown year} but the closest population observation is for {popYear or an unknown year}; per-capita comparison is approximate. | Check whether same-year population and GDP figures exist. |
| GDP_TOTAL_PER_CAPITA_MISMATCH | high / medium / low | Reported {measureLabel} GDP total ({total}) differs from listed per-capita GDP ({perCapita}) × {year or no-year} population ({pop}): implied total is about {impliedTotal} in the same reported currency units{differenceText}.{ratioNote} | Check for a units/scale typo (for example 'trillion' vs 'billion'), or a year/definition mismatch. Do not auto-change the value. |
| IMPLAUSIBLE_IMPLIED_GDP_PER_CAPITA | high | {MeasureTitle} GDP total ({total}) ÷ {year or no-year} population ({pop}) implies about {pc} per person in the same reported currency units, which is implausibly high. A units/scale error in the total is likely, and there is no per-capita field in the infobox to cross-check it. | Check the total's scale (for example 'trillion' vs 'billion'); do not auto-change it. |
| GINI_OUT_OF_RANGE | medium | Gini value {value} is outside the 0–100 range. | Verify the value and scale. |
| GINI_SCALE_AMBIGUOUS | low | Gini value {value} appears to use a 0–100 scale. / Gini value {value} appears to use a 0–1 scale. | Confirm the scale; display the convention explicitly rather than silently convert. |
| HDI_OUT_OF_RANGE | medium | HDI value {value} is outside the expected 0–1 range. | Verify the value and scale. |
| CURRENCY_CODE_FORMAT | low | Currency code field reads '{value}', which includes symbols or separators rather than a plain code. | Confirm the canonical currency code to display; keep the raw field for reference. |
| MISSING_CORE_FIELD | medium | Core sovereign-state fields missing or unparsed: {fields}. | Add or confirm from the source page; missing values stay blank rather than being inferred. |
| LIMITED_ECONOMIC_DATA | low | No area or GDP fields were found in the infobox; Snapshot Check can only show the identity and population information that is present. | Confirm this is expected for the page; no values are inferred. |
| PARENT_NOT_IN_INFOBOX | low | The page is classified as a territory, but the infobox contains no parent/sovereign field linking it to a parent state. | Confirm the parent relationship and its source; do not infer it from the page title alone. |
| CONTESTED_STATUS | info | Classified as a contested territory because sovereignty_type is Contested.{ Infobox note: “{note}”.} No single parent is assigned. | Confirm whether the entity is a contested territory, a separate sovereign state, or both. |

Additional dynamic text inside `GDP_TOTAL_PER_CAPITA_MISMATCH` and `IMPLAUSIBLE_IMPLIED_GDP_PER_CAPITA`: `differenceText` is ` ({percent}% difference)`; `ratioNote` is either ` The reported total is about {n}× the implied total.` or ` The reported total is about {n}× smaller than the implied total.` (empty when within tolerance).

---

## Appendix E — Founding Office source labels

Source: `src/lib/data/founding.json`. Numeric figures and revision IDs are data (shown in the table); only the note and text labels are rewrite candidates.

**Source note:** Population density is computed from the latest valid population estimate/census and area in each public TEPwiki infobox. GDP per capita is shown as reported on the page; units are not converted. Figures are planning references, not canon.

| Comparator | Government (displayed / datalist option) | GDP unit | Currency |
| --- | --- | --- | --- |
| Great Morstaybishlia | Federal parliamentary constitutional monarchy | $ | Kirib |
| Packilvania | Unitary theocratic absolute monarchy | KRB | Packilvanian dinar |
| South Hills | Republic | $ | Standard Hawking Dollar |
| Volkia | Federal presidential constitutional republic | $ | Kajat (Ӄ) |
| North Dveria | Unitary parliamentary constitutional republic | $ | Kuld (К) |
| Esteira | Unitary presidential republic under a dictatorship | $ | Esteiran prata |
| Fortuna | Unitary one-party totalitarian dictatorship | $ | Fortunan truta |

### Founding brief output strings

Source: `src/routes/tools/founding-office/+page.svelte`

| Element | Current copy |
| --- | --- |
| Brief title / subtitle | `# Founding Office brief` · `_Planning worksheet — not a claim, approval or canon._` |
| Brief section headings | `## Sketch` · `## Density comparators` · `## GDP scale` · `## Before posting a claim` · `## Sources` |
| Sketch lines | `- Working name: {name or (not yet named)}` · `- Government (as sketched): {government or (not yet decided)}` · `- Currency (as sketched): {currency or (not yet decided)}` · `- Tentative area: {area} km² ({sq mi} sq mi)` / `- Tentative area: (not entered)` · `- Expected population: {pop}` / `- Expected population: (not entered)` · `- Implied density: {density} people / km²` · `- Placement: {densityPlacement}` |
| Comparator lines | `- Selected nations: {names}` / `- Selected nations: none` · `- Comparator densities: {min}–{max} per km²; median {median}.` / `- Comparator densities: no valid density selected.` · `- Population at this area: low {low} · typical {typical} · high {high}` · `  Derived from the minimum, median and maximum density of the selected comparators; a sanity-check sketch, not a rule.` / `- Population at this area: enter a tentative area and select at least one comparator.` |
| GDP lines | `- Benchmark: {name} — {value} {unit} per person (as reported on TEPwiki).` · `- Implied total GDP at {the expected population / the typical population above}: {value}` · `- No currency conversion: this uses the reported unit of the benchmark and does not imply the sketched nation uses the same currency.` · `- GDP scale: select a comparator and enter an area or population first.` |
| Checklist line | `- [ ] **{title}** {detail}` |
| Sources lines | `- {name} — TEPwiki revision {id}: {url}` · `Population density is computed from the latest valid population and area in each public TEPwiki infobox. GDP per capita is shown as reported; units are not converted.` |
| Copy/download feedback | `Copied` · default download filename `founding-office-brief.md` |

---

## Appendix F — The Chronicle data

Source: `src/lib/data/chronicle.json`. `note` and event strings are stored data; event names and dates are taken from the linked public TEPwiki revisions. Era labels are in `CHRON-12`.

**Data note:** Selected establishment events from public TEPwiki infoboxes (and two dated diplomatic milestones from the Christie Island article). Dates are as written on the page; approximate dates are marked. Every entry links to the source revision.

**Source count displayed in lede:** 12 pages.

| Date label | Event | Nation | Era |
| --- | --- | --- | --- |
| c. 2nd century CE | Founding of Jiduan | Jiduan | Before 1000 |
| 5th–12th century CE | Lupine confederations | Volkia | Before 1000 |
| 675 | Iktanite dynasty | Packilvania | Before 1000 |
| c. 10th century CE | Absorption into Bakil | Jiduan | Before 1000 |
| 954 CE | Independence from Bakil | Jiduan | Before 1000 |
| c. 1057 | Esteiran Confederation | Esteira | 1000–1499 |
| 1139 | Kingdom | Beirais | 1000–1499 |
| 1218 | Kingdom of Volkia | Volkia | 1000–1499 |
| 1275 | Absorption into Packilvania | Jiduan | 1000–1499 |
| 1275 | Zubraynite dynasty | Packilvania | 1000–1499 |
| c. 1398 | Kingdom of Esteira | Esteira | 1000–1499 |
| 1515 | Union of the thrones under Lambertus III | Great Morstaybishlia | 1500–1799 |
| 1520 | Union of Kandarahan and Ulvrahan | Allegheny | 1500–1799 |
| 1575 | Annexation of the Kormistazmic Empire | Great Morstaybishlia | 1500–1799 |
| 1642 | Annexation of Talvaar | Allegheny | 1500–1799 |
| 1675 | Demirite dynasty | Packilvania | 1500–1799 |
| 1701 | Common Era calendar established at Christie Island | Christie Island | 1500–1799 |
| 1715 | Conquest by Packilvania | Allegheny | 1500–1799 |
| 1760 | First Constitution | South Hills | 1500–1799 |
| 17 April 1888 | Federal Republic | Volkia | 1800–1949 |
| 1910 | First Republic | Beirais | 1800–1949 |
| 1917 | Packilvanian Communist Party | Packilvania | 1800–1949 |
| 1918 | Independence from Packilvania | Jiduan | 1800–1949 |
| 1920 | Independance from Packilvania | Tarseen | 1800–1949 |
| 1921 | Independence from Packilvania | Allegheny | 1800–1949 |
| February 2, 1921 | Treaty of the Republic | Esteira | 1800–1949 |
| 1926 | Carvalho Regime | Beirais | 1800–1949 |
| 1970 | Secession of Axdel | Great Morstaybishlia | 1950–present |
| 1974 | Second Republic | Beirais | 1950–present |
| 2 March 1975 | Current constitution | Volkia | 1950–present |
| 1985 | Personal Union with Packilvania | Allegheny | 1950–present |
| 1985 | Bedonite dynasty | Packilvania | 1950–present |
| March 11, 1999 | Unification of Fortuna | Fortuna | 1950–present |
| May 17, 1999 | Fell Under Dictatorship | Fortuna | 1950–present |
| April 4, 2002 | Current constitution | Esteira | 1950–present |
| 2012 | Annexation of Medium Islands | Fortuna | 1950–present |
| 17 May 2014 | Independence declared | North Dveria | 1950–present |
| 28 May 2014 | Republic declared | North Dveria | 1950–present |
| 2016 | Acts of Union of Morstaybishlia and Jusdelva | Great Morstaybishlia | 1950–present |
| 22 July 2016 | Current constitution | North Dveria | 1950–present |
| 2017 | Negotiations at Christie Island coordinate the response to the Space Debris Crisis | Christie Island | 1950–present |
| November 2017 | Annexation of Eridani Thetan Territory | Fortuna | 1950–present |

---

## Appendix G — Conlang Forge data and starter

Sources: `src/lib/conlang/model.ts`, `src/lib/conlang/starter.ts`, `src/lib/conlang/generator.ts`

### G.1 Entries, statuses, kinds

| List | Current copy |
| --- | --- |
| Entry kinds + help | **word** — A single word or lexeme. · **phrase** — A multi-word expression, greeting or fixed saying. · **affix** — A prefix, suffix or other bound morpheme. · **name** — A place, person, house or ship name kept as vocabulary. |
| Entry statuses + help | **draft** — Your working word or meaning; not checked against a source. · **source-backed** — The form or meaning comes from a cited public page and revision. · **reviewed** — A conlanger has checked this entry; it is still a local note, not automatic canon. |
| Parts of speech | noun · verb · adjective · adverb · pronoun · preposition · conjunction · particle · interjection · affix · honorific · phrase · proper noun · other |
| Word orders | SVO · SOV · VSO · VOS · OVS · OSV · free |

### G.2 Dictionary blueprint

| Field | Required | What goes in it |
| --- | --- | --- |
| headword | Yes | The word, phrase, affix or name as written in the language. |
| gloss / meanings | Yes | Short English meanings. Separate several senses with semicolons. |
| kind | Yes | word, phrase, affix or name. |
| part of speech | No | Noun, verb, particle, honorific, etc. |
| romanization / IPA | No | Pronunciation notes when the spelling is not obvious. |
| usage & etymology | No | Where it comes from, register, dialect, or a usage warning. |
| example | No | A short sentence or line showing the entry in use, with a translation. |
| status | Yes | draft → source-backed → reviewed. Status describes evidence, not canon. |
| source | No | Page label, URL and revision when the entry is drawn from TEPwiki or another public source. |

### G.3 Defaults and generated export text

| Element | Current copy |
| --- | --- |
| Blank project defaults | name `Untitled language` · source label `Original language project` · stress `Penultimate syllable (default)` · word order `SVO` · default onsets `p, t, k, b, d, g, m, n, s, l, r, w, j, h` · default short vowels `a, e, i, o, u` · default codas `m, n, s, l, r, k, t` |
| Duplicate suffix | `{name} (copy)` |
| Import fallback name | `Imported language` |
| Export Markdown labels | `# {name} — dictionary` · `## At a glance` · `Stress: {value or not set}` · `Word order: {value or not set}` · `Onsets: {list or none set}` · `Vowels: {list or none set}` · `Long vowels: {list}` · `Codas: {list or none set}` · `Name endings: {list}` · `Language source: {source}` · `## Dictionary` · `_No entries yet._` · `### Word(s)` / `### Phrase(s)` / `### Affix(es)` / `### Name(s)` · `- **{headword}** — {pos} · {gloss or (no meaning yet)}` · `— {status}` · `Note: {notes}` · `Example: {example} — “{translation}”` · `Source: {source}` · fallbacks `(no headword)`, `rev {revision}` |
| Export CSV columns | headword · romanization · ipa · kind · part_of_speech · meanings · notes · example · example_translation · status · source_label · source_url · source_revision |
| Model/import errors | That file is not a language project. |
| Generator warnings | Add at least one onset and one short vowel under Sounds before forging names. · The sound inventory is small, so fewer unique names were available. |

### G.4 Packilvanian starter profile

| Field | Current copy |
| --- | --- |
| Name | Packilvanian starter |
| Native name | luTamuk luBakhilfaniya |
| Description | A source-backed starter profile assembled from the public TEPwiki article. Copy it to adapt the sound rules and dictionary for your own project; edit it freely as a local working copy. |
| Source label / title / revision | Packilvanian language on TEPwiki · https://tep.wiki/wiki/Packilvanian_language · 86085 |
| Stress | Penultimate syllable (default; long vowels can shift it) |
| Word order | SVO |
| Phonology notes | Default stress falls on the penultimate syllable unless shifted by a long vowel. Long vowels aa, ee and oo cannot end a word. Nasal consonants cannot precede another consonant; consonant clusters of two occur, but not every pair is allowed. The name forge uses a conservative subset of these rules. |
| Orthography notes | The source describes a Packilvanian script in Cursive and Regular forms. The Conlang Forge uses the romanized spelling from the public page. |
| Grammar notes | The article discusses noun classes (lu-, le-, mu-, me-) and verb derivation, among other topics. Add your own grammar notes here; this starter is not a complete grammar. |

### G.5 Starter dictionary entries

All entries are `source-backed`, linked to the Packilvanian language article revision 86085.

| Headword | Kind | Part of speech | Gloss | Notes |
| --- | --- | --- | --- | --- |
| hamiy | word | noun | blood | Related to the Staynish haemo-. |
| praman | word | noun | road | Relates to promenade. |
| khanon | word | noun | canon; accepted body of law or knowledge | — |
| khavnan | word | noun | covenant; agreement and commitment | — |
| slamiya | word | noun | religion | Distantly related to “psalm”. |
| yistubil | word | noun | stable; barn | A stable, such as a barn. |
| ikonomiya | word | noun | economy | Entered Packilvanian from Staynish. |
| yumabaas | word | noun | embassy | Entered Packilvanian from Staynish. |
| khomishayin | word | noun | commission | Entered Packilvanian from Staynish. |
| kino | word | noun | cinema | From Ethalrian. |
| baan | word | noun | train station | Cognate to Bahnhof. |
| tsurkh | word | noun | train | Derived from Züg. |
| lavees | word | noun | foreign language | From Unonian ilvesu. |
| yamal | word | noun | action | — |
| yamla | word | verb | to act | — |
| ikhtifiya | word | verb | to make one; to unite | — |
| mamlukumishme | word | adjective | royal | Literally “that which is made to be like a king”. |
| Paxashme | word | proper noun | Paxism | Literally “which is like Pax”. |
| muSheikh | word | honorific | Mister; generic male honorific | — |
| muSheikha | word | honorific | Married woman (honorific) | — |
| muYadhaar | word | honorific | Unmarried woman (honorific) | — |
| Ashamiliya | phrase | interjection | Hello; goodbye | Used for both greeting and farewell. |
| Shukraan | phrase | interjection | Thank you | Literally “grateful”; short for Mishukraan, “I am grateful”. |
| Fadleeki [min] | phrase | interjection | Excuse me (very polite) | The particle min is optional. |
| Gafiraki [min] | phrase | interjection | Forgive me | For something not serious, such as being late. The particle min is optional. |
| Rahmaniyaki [min] | phrase | interjection | Have mercy on me | For something serious; min is optional. |
| Nelakhtamshalv | phrase | phrase | I am lost | — |
| luBaan lulakhtamfi? | phrase | phrase | Where is the train station? | Informal; luBaan = the train station. |
| Miqadmashalv | phrase | phrase | I judge myself; I admit guilt for a deliberate wrong | — |
| Mirakhbas lu[ITEM] | phrase | phrase | I would like [to order] [item] | At the store; replace the placeholder with the thing you want. |

### G.6 Other input and export strings

| Element | Current copy |
| --- | --- |
| Draft sound defaults placeholder/help | Onsets example handled in page; long vowels placeholder `e.g. aa, ee, oo`; place-name endings placeholder `e.g. han, esh, iya, ar, yat`; entry examples `e.g. hamiy`, `e.g. blood; life-force`, `noun, verb, particle…`, `e.g. ha.mij`; language examples `e.g. luTamuk luBakhilfaniya`, `e.g. TEPwiki page title`, `https://tep.wiki/wiki/…`, `e.g. 86085`; sentence placeholder `A sentence or line using the entry`; translation placeholder `What the example means in Staynish`; notes placeholder `Where the word comes from, register, dialect, warnings…`; description placeholder `Who speaks it, where it is used, what you want it to feel like…` |
| Starter open/add notices | Packilvanian starter opened. · Packilvanian starter added. |
| Generated name notes | Kept from the Name forge; generated from this language’s sound rules. · gloss `Place name` or `Personal name` · part of speech `proper noun` |



