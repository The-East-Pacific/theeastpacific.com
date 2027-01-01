# Urth public copy — first-draft rewrite

Complete first-draft rewrite for review. This is **Part B** of the rewrite
worksheet; the source-linked baseline is in
[`copy-inventory.md`](./copy-inventory.md). **No public page has been changed by
this draft.** Approve sections and I will apply them to the source files.

## Voice and rules for this draft

- Plain field-guide voice: concrete nouns and verbs, short sentences, no slogans
  or stacked marketing clauses.
- Urth is the subject. TEP is where the community lives: use “A TEP community”
  or “TEP worldbuilding community”, and never describe Urth as “The East
  Pacific”.
- Headings stay as tool names unless a heading in this draft says otherwise.
- Standard names: `Urth`, `Urth Passport`, `Character Builder`, `Urth Snapshot`,
  `Snapshot Check`, `Founding Office`, `The Chronicle`, `Conlang Forge`,
  `How these tools work`, `Urth Folio`, `Urth Courier`, `Waybill`, `TEPwiki`,
  `UrthMaps`, `UrthAtlas`.
- Typography: sentence case for headings, curly apostrophes, serial commas,
  `2×` for scale, no exclamation marks.
- Source-derived data stays as data: TEPwiki facts, Passport place blurbs
  (lightly copy-edited in A.4 only where meaning is unchanged), comparator
  figures and government labels, Chronicle events, and Packilvanian starter
  entries are not rewritten for voice. Interface copy around them is.
- Where a baseline string is already clear and plain, it is kept and noted as
  “kept”. A keep is still part of the review.

---

## 1. Shared chrome (`SH`)

Source: `src/lib/components/UrthHeader.svelte`,
`src/lib/components/ToolsNav.svelte`, `packages/ui/src/nav.ts`,
`packages/ui/src/components/SiteFooter.svelte`

| ID | Draft copy |
| --- | --- |
| SH-01 | Urth |
| SH-02 | Worldbuilding |
| SH-03 | Home · Tools · How it works · UrthMaps ↗ · UrthAtlas ↗ (kept) |
| SH-04 | Join the Discord |
| SH-05 | Menu / Close (kept) |
| SH-06 | TEP sites · Urth · Site · Open site menu |
| SH-07 | TEP sites · Urth (kept) |
| SH-08 | TEP Hub · News · Forum · ChatTEP (kept) |
| SH-09 | Tools index · Passport · Characters · Snapshot · Check · Founding Office · Chronicle · Conlang Forge · How it works (kept) |
| SH-10 | Urth tools (kept) |
| SH-11–SH-20 | **Shared TEP footer: recommend no Urth rewrite.** It is owned by the TEP shell and already uses a consistent TEP voice. If the shell is being rewritten separately, only “Join the Discord” in the footer would change to match the header; the rest stays. |
| SH-21 | Shared SEO defaults unchanged (`TEP`, `The East Pacific`); every Urth page supplies its own title and description. |

Implementation note: if `SH-04` changes to “Join the Discord”, the mobile menu
link at the bottom of `UrthHeader.svelte` changes with it.

---

## 2. Main page `/` (`HOME`)

Source: `src/routes/+page.svelte`

| ID | Draft copy |
| --- | --- |
| HOME-01 | Urth — A TEP worldbuilding community |
| HOME-02 | Urth is the third planet of the Teplar System and the setting of a TEP worldbuilding community. Start with Urth Tools, UrthMaps, UrthAtlas or TEPwiki. |
| HOME-03 | A TEP worldbuilding community · The world of Urth |
| HOME-04 | Urth |
| HOME-05 | The third planet of the Teplar System, and the shared setting of a TEP worldbuilding community. |
| HOME-06 | Urth began as a roleplay in The East Pacific and grew into a world and community of its own. Writers, mapmakers, conlangers and players have built its nations, languages, histories and places together. |
| HOME-07 | Urth Tools → · UrthMaps ↗ · UrthAtlas ↗ (kept) |
| HOME-08 | Political map of Urth |
| HOME-09 | Political map of Urth, from UrthMaps and the Urth Cartography Department. For the current map and place markers, open UrthAtlas. |
| HOME-10 | Where to go (kept) |
| HOME-11 | Tools, maps, the atlas and the record |
| HOME-12 | **Tools** / **Urth Tools** / Passport, Character Builder, Snapshot, Snapshot Check, Founding Office, The Chronicle and Conlang Forge, plus notes on how they work. / Open Urth Tools → |
| HOME-13 | **Maps** / **UrthMaps ↗** / Maps of Urth from the Urth Cartography Department: political maps, regional sheets and place markers. / Open UrthMaps → |
| HOME-14 | **Atlas** / **UrthAtlas ↗** / A searchable atlas of the current map, with links to TEPwiki pages. / Open UrthAtlas → |
| HOME-15 | **Wiki** / **TEPwiki ↗** / The community encyclopedia of Urth: nations, continents, species, languages, religions, characters and history. / Read about Urth on TEPwiki → |
| HOME-16 | **Forum** / **TEP Forum · Urth ↗** / Roleplay, nation registration, guides and out-of-character discussion for Urth on the TEP forum. / Visit the Urth forum → |
| HOME-17 | **Chat** / **TEP Discord** / The community chat server for Urth and the rest of The East Pacific. / Join the Discord |
| HOME-18 | The world / Urth at a glance (kept) |
| HOME-19 | Urth is the third planet of the Teplar System, orbiting the star Tep in the Sombrero Galaxy. It has one natural satellite, **Olune**, and is the only body known to host intelligent life. |
| HOME-20 | The name *Urth* comes from the Impelanzan word *Urtia*, “the place where life grows”. It entered Staynish in the 1st–2nd centuries CE. |
| HOME-21 | Sentient species include Humans, Aurians, Elves, Dwarves, Felines, Nekomimi, Lupines, Lutrynes, Ursines and Vulpines. |
| HOME-22 | The five oceans are the Pacific, Concordian, Packilvanian, Sempiternic and Rotantic. |
| HOME-23 | Facts from the public TEPwiki article on Urth, revision 78941 ↗. Species are listed separately ↗. |
| HOME-24 | Seven continents (kept) |
| HOME-25 | **Aurora ↗** — In the southern eastern hemisphere; home of the United Nations of the Auroran Continent. · **Arcturia ↗** — West of Aurora and south of Yasteria. · **Concord ↗** — West of Yasteria and northwest of Arcturia; largely within South Hills. · **Gondwana ↗** — In the southern western hemisphere; rainforest, and home to the Feline species. · **Novaris ↗** — In the northern western hemisphere; home of the League of Novaris. · **Sempiterna ↗** — An ice-covered continent with no permanent sentient population and no sovereign claims. · **Yasteria ↗** — The largest continent by land area; includes Yasteria Major, Yasteria Minor, Southeast Yasteria, Borea and Itur. |
| HOME-26 | About Urth and this site |
| HOME-27 | **Urth is its own TEP community.** It began in The East Pacific roleplay and grew into a separate world and subcommunity. |
| HOME-28 | **Tools are at /tools.** The public tools live together at urth.tep.one/tools. |
| HOME-29 | **Public sources only.** The tools read public TEPwiki pages and UrthMaps or UrthAtlas. They don’t read Discord messages, forum roleplay prose or private drafts. |
| HOME-30 | More / How these tools work → · All tools → · Urth on TEPwiki ↗ (kept) |

Note: `HOME-25` changes “Southern eastern hemisphere” to “In the southern
eastern hemisphere” and tidies Yasteria Major/Minor punctuation without changing
the facts. If we want zero factual copy edits on source-backed sections, keep the
baseline for `HOME-19`–`HOME-25` and use only the rest.

---

## 3. Tools index `/tools` (`TOOLS`)

Source: `src/routes/tools/+page.svelte`

| ID | Draft copy |
| --- | --- |
| TOOLS-01 | Urth Tools — Urth |
| TOOLS-02 | Seven public tools for Urth: Urth Passport, Character Builder, Snapshot, Snapshot Check, Founding Office, The Chronicle and Conlang Forge. |
| TOOLS-03 | Urth · Tools |
| TOOLS-04 | Urth Tools |
| TOOLS-05 | Seven public tools for reading, writing and checking Urth, all under `/tools`. No account needed. |
| TOOLS-06 | Tools (kept) |
| TOOLS-07 | A five-question starting sheet for newcomers. It suggests three places to read and three roles to try, based on what you already enjoy. No signup, nation or writing required. |
| TOOLS-08 | A local character sheet based on the community forum form, with an optional sixth section for connections. Keep several characters, preview the finished sheet, copy it as Markdown or export JSON. |
| TOOLS-09 | Paste a TEPwiki link or title to make an info card for a nation or territory, sized for a forum signature or profile. The card is drawn in your browser; fields flagged high or medium by Snapshot Check stay off it. |
| TOOLS-10 | Paste a TEPwiki article link to read its infobox and run basic arithmetic and format checks on the numbers. Every result links to the exact revision checked. |
| TOOLS-11 | A planning sheet for a nation before a map claim: tentative area, density and GDP comparisons from public TEPwiki infoboxes, and a Markdown brief you can keep. Claims still go to the Cartographers. |
| TOOLS-12 | A timeline of foundings, unions, revolutions and state transitions drawn from public TEPwiki pages. Filter by era, nation or text; each entry links to its source revision. |
| TOOLS-13 | A local language workspace for sounds and spelling, grammar notes, a personal dictionary and rule-based names. Start blank or from the source-backed Packilvanian starter; export JSON, CSV or Markdown. |
| TOOLS-14 | Where the tools get their data, what they check, how local storage and Urth Courier treat your work, and where AI does and doesn’t fit. |
| TOOLS-15 | **Access** / Every tool is public and free to use without an account. Local work stays in your browser; export or save it when you choose. |
| TOOLS-16 | **Local work** / Character Builder and Conlang Forge save to this browser’s vault. Export a Urth Folio to back up your work or move it to another browser. |
| TOOLS-17 | **Community archive** / Members with a maintainer invite code can use **Urth Courier** to save an encrypted archive in the community GitHub repository and reopen it on another device with a Waybill. You don’t need a personal GitHub account. See how it works. |
| TOOLS-18 | **Elsewhere on Urth** / Urth main page · UrthMaps ↗ · UrthAtlas ↗ (kept) |

---

## 4. Urth Passport (`PASS`)

Page source: `src/routes/tools/passport/+page.svelte`  
Data and result source: `src/lib/passport/data.ts`, `src/lib/passport/engine.ts`

### 4.1 Page copy

| ID | Draft copy |
| --- | --- |
| PASS-01 | Urth Passport — Urth |
| PASS-02 | Five questions about what you enjoy, then three places to read and three roles to try in Urth. No signup or nation required. |
| PASS-03 | Urth Passport · Starting sheet / Urth Passport |
| PASS-04 | Five short questions about what you enjoy, then three places to read and three roles to try. The result is a suggestion, not a test or a rule. |
| PASS-05 | Urth Passport / Five questions · about two minutes (kept) |
| PASS-06 | What draws you into a world first? · Where do you feel most at home? · What pace sounds right? · What kind of role sounds most like you? · How do you want to arrive? |
| PASS-07 | No signup, no nation and nothing to write. Your answers and optional name stay in this browser; a shared result link carries only your choices. |
| PASS-08 | Begin the sheet (kept) |
| PASS-09 | What you get at the end (kept) |
| PASS-10 | Three places to read first, chosen from 17 nations, territories and regions, with links to their public TEPwiki pages. · Three roles worth trying, from delegate and merchant to traveller, artist or officer. · A short list of first steps. You don’t need to own a nation: you can arrive as a reader, a character or a founder. |
| PASS-11 | If you would rather read first, choose that on the last question. It is a real answer, and you can retake the sheet whenever you like. |
| PASS-12 | **Not sure you want a Passport yet?** Check a TEPwiki page or read how these tools work. (kept) |
| PASS-13 | ← Back (kept) |
| PASS-14 | Question {n} of {total} (kept) |
| PASS-15 | Progress (kept) |
| PASS-16 | First impression · Setting · Pace · Role · Arrival (kept) |
| PASS-17 | Question {n} · {kicker} (kept) |
| PASS-18 | Nothing here is sent to a server or saved to an account. Your answers stay in this browser tab. (kept) |
| PASS-19 | Urth Passport · Result / Your result |
| PASS-20 | Three places to read, three roles to try and a few first steps. None of it commits you to join, claim or write anything. |
| PASS-21 | This result came from a shared link. Take the sheet again to change the answers. |
| PASS-22 | Urth Passport / Keepsake · not an official document (kept) |
| PASS-23 | Holder · Top match · Starter role · Arrival (kept) |
| PASS-24 | Founder · Join a nation · Play a character · Explore |
| PASS-25 | Name on the sheet (optional · stays in this browser) / Traveller (kept) |
| PASS-26 | Copy result and link · Print / save PDF · Change answers · Start over |
| PASS-27 | Copied (kept) |
| PASS-28 | Copied. The link contains only your quiz choices, not your name. |
| PASS-29 | Your browser blocked clipboard access. You can still print or save this page as a PDF. (kept) |
| PASS-30 | Places to read first / Matched to your answers, not ranked. Descriptions come from the linked public TEPwiki pages. |
| PASS-31 | Strongest match · Also worth a look (kept) |
| PASS-32 | Read on TEPwiki ↗ · Find on UrthAtlas ↗ · Why it fits: |
| PASS-33 | Roles to try / Starting points, not rules. Ask a nation’s players what they need before you settle on one. |
| PASS-34 | Your pick · A second good fit · A third option · First move: |
| PASS-35 | First steps (kept) |
| PASS-36 | Urth Passport is a keepsake and orientation sheet. It isn’t an official document, map claim or canon ruling. Descriptions come from the public TEPwiki pages linked above, and the sheet runs entirely in your browser. |
| PASS-37 | Result step copy: see **Result engine copy** below. |
| PASS-38 | `My Urth Passport: {places}. Starter role: {role}.` (kept) |

### 4.2 Questions, roles and result copy (Appendix A)

**Questions.** Draft rewrite; labels and options:

- **theme — What draws you into a world first?**  
  Helper: “Pick whichever is closest. You can explore the rest later.”
  - **Power, borders and the big picture** — Alliances, rivalries, statecraft and the shape of the map. *(kept)*
  - **Courts, intrigue and the people behind the throne** — Who really decides, and what happens when they disagree. *(kept)*
  - **Trade, money and busy crossroads** — Ports, markets, currencies and the people who move things. *(kept)*
  - **Culture, language, faith and daily life** — Beliefs, food, festivals, languages and the texture of a place.
  - **Wild places, maps and the unknown** — New ground, old ruins, landscapes and the road itself. *(kept)*
  - **Ordinary people and local stories** — Neighbours, work, family, small dramas and belonging. *(kept)*

- **setting — Where do you feel most at home?**  
  Helper: “Geography sets a mood. Pick the place you’d want to read about tonight.”
  - **A busy coast or island chain** — Sea air, ports, archipelagos and open horizons.
  - **Mountains, highlands or river valleys** — High ground, deep valleys and a little weather.
  - **Wide open country** — Plains, forests, steppe or desert. Room to breathe.
  - **A dense city, capital or crossroads** — Crowded streets, halls of power, and everything within walking distance.
  - **A bit of everything, across regions** — A place that spans biomes, cultures and regions. *(kept)*
  - **Surprise me** — No preference. Show me places that fit the rest of my answers.

- **pace — What pace sounds right?**  
  Helper: “There’s no wrong answer. This only changes where the sheet points you first.”
  - **World stage** — Summits, alliances, rivalries and decisions that echo. *(kept)*
  - **Region and neighbours** — One corner of Urth, its borders and the people next door.
  - **One city, island or town** — A smaller stage, where one person can still matter.
  - **Mostly here to wander** — I want room to explore before choosing a side.

- **role — What kind of role sounds most like you?**  
  Helper: “These are starting points, not rules. You can try another later.” *(kept)*
  - **Delegate and envoy** — Talk, listen and find the deal. *(kept)*
  - **Merchant and fixer** — Move goods, favours and information.
  - **Scholar and scribe** — Keep records and ask good questions. *(kept)*
  - **Traveller and mapmaker** — Learn the world on foot. *(kept)*
  - **Artist, chronicler or keeper of faith** — Make a place feel lived-in. *(kept)*
  - **Officer and strategist** — Plans, logistics and consequences. *(kept)*
  - **I’d rather watch and learn first** — No role yet. Let me look around.

- **arrival — How do you want to arrive?**  
  Helper: “You don’t need to own a nation to take part. Pick whatever sounds lightest.”
  - **Found my own nation** — I’ll bring a flag and a map claim to the Cartographers.
  - **Join an existing nation** — I’d like to build a character somewhere that already exists.
  - **Play a character without ruling** — A traveller, reporter, merchant or student. Attached, not in charge.
  - **Just explore for now** — No commitment. Let me read and look around. *(kept)*

**Matching phrases** (`THEME_PHRASES`, `SETTING_PHRASES`, `PACE_PHRASES`): keep
all baseline phrases. They are short labels in “Why it fits”, and changing them
would not add meaning.

**Roles map:**

| Role | Draft name | Draft short | Draft description | Draft first move |
| --- | --- | --- | --- | --- |
| diplomat | Delegate & envoy | Talk, listen and find the deal. | Represent a nation or faction in negotiations, summits and quiet conversations. A good fit if you read people well and keep track of who owes whom. | Ask a nation’s players whether they need an envoy, an observer or another voice at the table. |
| trader | Merchant & fixer | Move goods, favours and information. | Work the ports, markets and back channels where money and influence change hands. A good fit if you like leverage and practical plans. | Look for a port city, trading hub or company to attach yourself to. |
| scholar | Scholar & scribe | Keep records and ask good questions. | Dig into history, law, science or religion, or keep the record straight. A good fit if you like details and connecting old facts to new ones. | Choose a wiki page that hooks you and ask its editors what still needs work. |
| traveller | Traveller & mapmaker | Learn the world at your own pace. | Arrive from elsewhere and explore roads, sea routes, border towns and the spaces between nations. A good way to learn the world before picking a side. | Pick one place on UrthAtlas and trace a route to another. |
| culture | Artist, chronicler & keeper of faith | Make a place feel lived-in. | Shape the rituals, stories, music, food or beliefs that give a nation its texture. A good fit if you care about why people live the way they do. | Find a culture or religion page and add your question to the conversation. |
| officer | Officer & strategist | Plans, logistics and consequences. | Serve a state, fleet or faction where preparation matters. A good fit if you like clear objectives and seeing them through. | Ask a nation’s players what kind of service or planning help they need. |
| observer | Observer first | No commitment yet. | Read, watch and ask questions until something or someone pulls you in. There’s no wrong way to start. | Bookmark two of the places above and follow one thread or wiki page. |

**Places (Appendix A.4).** Light copyedit only; every factual claim stays the
same as the baseline.

| Place | Draft blurb |
| --- | --- |
| Free Pax States | A federal monarchy and archipelago across Southeast Yasteria and Cereneria, with a tropical climate, deserts and a mix of cultures. |
| Packilvania | The largest country on Urth by area: a theocratic monarchy in Yasteria Major, with provinces spanning deserts, coasts and many biomes. |
| Great Morstaybishlia | A transcontinental parliamentary monarchy in Aurora and southern Cereneria, including Staynes, Kaltariezh and other lands. |
| Vekaiyu | A green country of forests, plains and western mountains, shaped by a turbulent political past and a relatively new government. |
| South Hills | The United Confederation of Concordian States: a transcontinental federal republic across much of Concord, with varied ecosystems. |
| Volkia | A federal republic in Western Itur, the most populous majority-lupine country on Urth, with 29 provinces and its capital at Vretmir. |
| Fortuna | The Second Fortunan Empire: an island nation across the Aspirian Isles off the Yasterian coast. |
| North Dveria | A republic on the eastern coast of the Gulf of Itur, independent since 2014, with a population of about 7.9 million. |
| Esteira | A centralised republic in northwest Gondwana with 15 departments, a population of nearly 30 million and its capital at Porto Verde. |
| Allegheny | A landlocked country in Yasteria where the mountains, plateau and Ufrata River meet, on the borders of Packilvania, Drakkengard and Vekaiyu. |
| Jiduan | A constitutional monarchy in the Gulf of Jiduan, made up of 19 provinces and 8 island territories, with its capital at Garangol. |
| Beirais | A republic on the eastern Yasterian coast with mainland territory, southern islands and the Channel Isle, centred on Angra. |
| Kuter Kebir | A Special Administrative Region of Free Pax States in Pontuarya: a former fishing village turned trading port with a mostly Feline population. |
| Christie Island | An island country in the Halcyon Sea, known as a hub of international diplomacy. The Prime Meridian passes through it. |
| Aurora | A large continent in Urth’s south and east, home to Great Morstaybishlia and many other nations. |
| Cereneria | A region of hundreds of islands southeast of the Yasterian mainland. *(kept)* |
| Gondwana | A southern continent of tropical rainforest, deserts, mountains and tundra. *(kept)* |

Place chips, names, kind labels and matching tags: keep baseline.

**Result engine copy:**

| Element | Draft copy |
| --- | --- |
| Match labels | Strongest match · Also worth a look *(kept)* |
| Role notes | Your pick · A second good fit · A third option |
| Step 1 | `Read the TEPwiki page for ${top.name} — enough to see whether it hooks you.` / link `${top.name} on TEPwiki` |
| Step 2 | `Find ${top.name} on UrthAtlas and see where it sits on the map.` / link `Open UrthAtlas` |
| Found steps | `Founding a nation is the longer path: read the Nation Registration Guide before claiming anything.` / link `Nation Registration Guide` · `You don’t have to start as a founder. You can read or play a character while you plan; nothing on this site is a map claim.` |
| Join steps | `Ask ${top.name}’s players whether they’re open to new players, and what kind of character would fit.` · `You can join as a character without ruling anything. The role ideas above are a low-pressure place to start.` |
| Character steps | `Pick one of the roles above and ask ${top.name}’s players whether a newcomer can join as that kind of character.` · `No nation ownership or wiki editing is needed to start as a character. Keep the first scene small.` |
| Explore steps | `No account or commitment needed: follow the links from these pages and read whatever catches your eye.` · `When you’re ready, the forum and community are there. There’s no need to post yet.` |
| Share summary | `My Urth Passport: ${places}. Starter role: ${role}.` *(kept)* |

---

## 5. Character Builder (`CHAR`)

Page source: `src/routes/tools/characters/+page.svelte`  
Data source: `src/lib/characters.ts`  
Name suggestions: `src/lib/components/NameSuggestions.svelte`

### 5.1 Page and microcopy

| ID | Draft copy |
| --- | --- |
| CHAR-01 | Character Builder — Urth |
| CHAR-02 | A local character sheet for Urth covering identity, appearance, personality, gear, history and connections. Keep several characters in this browser and export a sheet as Markdown or JSON. |
| CHAR-03 | Character Builder · Urth / Character Builder |
| CHAR-04 | A character sheet for Urth covering identity, appearance, personality, gear, history and connections. Keep as many characters as you like; work saves in this browser until you export it as Markdown or JSON. |
| CHAR-05 | Opening your character shelf… (kept) |
| CHAR-06 | Character (kept) |
| CHAR-07 | New character · Duplicate · Export JSON · Import · Delete |
| CHAR-08 | Saved in {vault} · download a Urth Folio below for a backup. |
| CHAR-09 | Couldn’t save to this browser — download a Urth Folio below before closing. |
| CHAR-10 | Import a character JSON file (kept) |
| CHAR-11 | Character sheet / {n} of {total} fields filled |
| CHAR-12 | Edit sheet · Preview sheet; accessible label: Character sheet view |
| CHAR-13 | Sections (kept) |
| CHAR-14 | Filled fields save as you type. Empty fields stay off the preview and the copied sheet. |
| CHAR-15 | Section {roman} of VI · {section title} · {section intro} |
| CHAR-16 | ← Previous section · Next section → · Preview sheet |
| CHAR-17 | optional (kept) |
| CHAR-18 | ← Back to editor · Copy Markdown (state: Copied) · Download JSON · Print / save PDF |
| CHAR-19 | Character sheet · Urth (kept) |
| CHAR-20 | No details yet. Fill in a few fields and they’ll appear here as a clean sheet. |
| CHAR-21 | No characters yet. / Start a new character |
| CHAR-22 | Character sheets save in this browser’s local vault (IndexedDB, with a localStorage fallback) until you export them. The fields follow the community forum character form, with a few optional additions. |
| CHAR-23 | New character created. · Character duplicated. · Character deleted from this browser. · Character sheet copied as Markdown. · Character JSON downloaded. · Imported “{name}”. |
| CHAR-24 | Delete “{name}” from this browser? Export the sheet first if you want a backup. |
| CHAR-25 | Couldn’t read that character file. · That file isn’t a character sheet. · That character file has no field data. |
| CHAR-26 | Unnamed character · `(copy)` suffix · `_No fields filled in yet._` (kept) |
| CHAR-27 | Name suggestions / Real-world name styles (kept) |
| CHAR-28 | cuename.com · procedural, not AI (kept) |
| CHAR-29 | Optional. Pick a style and an optional gender, then choose a name to fill the Name field. Only the style, count and optional gender go to cuename.com; nothing else from this character leaves the browser. |
| CHAR-30 | Name style · Gender (Any / Female / Male / Neutral) · Suggest names · Getting names… |
| CHAR-31 | Suggestions for {style} — pick one to use: / Name set to “{name}”. You can edit it in the Name field. |
| CHAR-32 | cuename.com is limiting requests right now. Try again in a minute. · cuename.com returned an error ({status}). · cuename.com didn’t return any names for this style. Try another style. · Couldn’t reach cuename.com. Check your connection or type a name in manually. |
| CHAR-33 | Name data from cuename.com ↗. If the service is unavailable, type a name in yourself. |
| CHAR-34 | Europe · Middle East & Africa · Asia & Pacific · Americas (kept) |

### 5.2 Section intros and field changes (Appendix B)

Section intros:

| Section | Draft intro |
| --- | --- |
| Information | Who they are, where they come from and what they do. |
| Appearance | How they look, dress and carry themselves. |
| Personality | How they think, what they value and what they want. |
| Gear | What they carry day to day, and the one thing that says something about them. |
| Events & history | The events that shaped them and the background behind them. |
| Connections | Family, allies, rivals and the groups they belong to. |

Field changes (all other labels, hints and placeholders stay as baseline):

| Section | Field | Draft label / hint / placeholder |
| --- | --- | --- |
| Information | Name | placeholder: “Full name, or the name they go by” |
| Information | Affiliation / allegiance | label: “Affiliation or allegiance” |
| Appearance | Height | hint: “Feet and inches, metres, or both.” |
| Appearance | Weight | hint: “Pounds, kilograms, or both.” |
| Appearance | Hair | hint: “Colour, length and usual style.” / placeholder: “Colour, cut and how it is usually worn” |
| Appearance | Skin | hint: “Tone, markings, scales, fur or other features.” / placeholder: “Skin tone, markings, texture, fur or scales” |
| Appearance | Distinguishing marks | hint: “Birthmarks, scars, tattoos or other features.” / placeholder: “Anything that makes them recognisable at a glance” |
| Appearance | Eyes | hint: “Colour, shape and any non-human traits.” / placeholder: “Colour, shape, unusual pupils or gaze” |
| Appearance | Clothing | hint: “Usual styles, uniforms and favourite outfits.” / placeholder: “How they usually dress; favourite outfits” |
| Appearance | Voice and manner | hint: “Voice, posture and habits of movement.” (baseline hint already close; placeholder kept) |
| Personality | Moral / ethical beliefs | label: “Morals and ethics” |
| Personality | Political stance | placeholder: “Where they stand in Urth’s arguments and institutions” |
| Personality | Quirks / eccentricities | label: “Quirks and eccentricities” |
| Personality | Fears | placeholder: “What they fear, and how they deal with it” |
| Personality | Strengths | placeholder: “Talents, skills and advantages” |
| Personality | Long-term goals | placeholder: “What they’re working toward over the years” |
| Personality | Skills | placeholder: “Practical skills, languages, trades and training” |
| Gear | Always has | hint: “Everyday objects within easy reach, or carried on hand.” (baseline wording kept) |
| Gear | Sometimes has | hint: “Occasional tools, documents, finery or companions.” (kept) |

All other 30 field rows keep their baseline label, hint and placeholder. Character
sheet field labels feed exports and Markdown, so changing labels changes those
outputs too; the field keys stay the same.

---

## 6. Urth Snapshot (`SNAP`)

Source: `src/routes/tools/snapshot/+page.svelte`, `src/lib/snapshot-card.ts`,
`src/lib/snapshot-entity.ts`

| ID | Draft copy |
| --- | --- |
| SNAP-01 | Urth Snapshot — Urth |
| SNAP-02 | Paste a TEPwiki link or page title to make an info card for a nation or territory from its current infobox. |
| SNAP-03 | Urth Snapshot · Info cards / Urth Snapshot |
| SNAP-04 | Paste a TEPwiki article link or page title to make a card from its current infobox, sized for a forum signature or profile. Download the PNG straight from the browser. Fields flagged high or medium by Snapshot Check stay off the card. |
| SNAP-05 | TEPwiki page or link / `https://tep.wiki/wiki/Free_Pax_States` (kept) |
| SNAP-06 | Make card · Reading page… (kept) |
| SNAP-07 | Try: · Free Pax States · Packilvania · Great Morstaybishlia · Kuter Kebir (kept) |
| SNAP-08 | Format (kept) |
| SNAP-09 | Forum signature / 600 × 200 · downloaded at 2× (1200 × 400) |
| SNAP-10 | Profile card / 480 × 600 · downloaded at 2× (960 × 1200) |
| SNAP-11 | Download PNG · Downloaded {filename} (kept) |
| SNAP-12 | Card preview / Preview · {format label} · {format hint} (kept) |
| SNAP-13 | Source · {wiki title} ↗ · revision {id} ↗ · {date} · Check this page with Snapshot Check → · **Not on the card:** {notes} (kept) |
| SNAP-14 | Paste a TEPwiki link or page title to make a card. |
| SNAP-15 | No usable infobox data was found on that page. Cards need an Infobox template with at least one usable field. |
| SNAP-16 | Reading the current TEPwiki revision… (kept) |
| SNAP-17 | The PNG downloads at twice the preview size. Missing fields are left out, not guessed. |
| SNAP-18 | Urth Snapshot card preview for {entity name} (kept) |
| SNAP-19 | **Card formats and data** / **Forum signatures.** 600 × 200 (downloaded at 1200 × 400) for forum signature blocks that allow images. · **Profile cards.** 480 × 600 (downloaded at 960 × 1200) for profile pages, wiki user pages, or anywhere without a signature limit. · **Any page with an Infobox.** Paste a TEPwiki link or title. Facts come from the current Infobox; fields flagged high or medium by Snapshot Check are hidden. · **Drawn in your browser.** The PNG is made locally from the page data. No image is uploaded or stored. |
| SNAP-20 | See the full checks for any page in Snapshot Check → |
| SNAP-21 | Paste a TEPwiki article link or page title. · The wiki service sent an unreadable response. · Couldn’t read that TEPwiki page. · Couldn’t reach the wiki service. Try again in a moment. · This browser couldn’t draw the card. · The browser couldn’t export the PNG. |
| SNAP-22 | Urth Snapshot (kept) |
| SNAP-23 | No usable infobox data on this page. (kept) |
| SNAP-24 | Public TEPwiki data · Snapshot Check · urth.tep.one (kept) |
| SNAP-25 | Not on the card / Facts come from the current TEPwiki infobox. Snapshot Check flags are applied before the card is made. |
| SNAP-26 | Urth · A TEP community · Public TEPwiki data · not an official document · urth.tep.one (kept) |
| SNAP-27 | `{label} was flagged by Snapshot Check and is hidden.` · `GDP figures were flagged by Snapshot Check and are hidden.` (kept) |
| SNAP-28 | Capital · Administrative centre · Population · Area · GDP (nominal) · Currency · ISO code · Government · Official languages · GDP (nominal) per capita · GDP (PPP) · Demonym · Established (kept) |

---

## 7. Snapshot Check (`CHECK`)

Page source: `src/routes/tools/snapshot/check/+page.svelte`  
Checker source: `src/lib/checker.ts`

### 7.1 Page copy

| ID | Draft copy |
| --- | --- |
| CHECK-01 | Snapshot Check — Urth |
| CHECK-02 | Paste a TEPwiki article link to read its infobox and run simple arithmetic and format checks on the numbers. |
| CHECK-03 | Snapshot Check / Snapshot Check (kept) |
| CHECK-04 | Paste a TEPwiki article link to read its infobox and run simple arithmetic and format checks on the numbers. Every result links to the revision it read. |
| CHECK-05 | TEPwiki link or page title / `https://tep.wiki/wiki/Free_Pax_States` (kept) |
| CHECK-06 | Check page · Checking… (kept) |
| CHECK-07 | Try: · Free Pax States · Packilvania · Great Morstaybishlia · Kuter Kebir (kept) |
| CHECK-08 | Reading the current TEPwiki revision… (kept) |
| CHECK-09 | Result · {kind label} / {page title} (kept) |
| CHECK-10 | TEPwiki ↗ · revision {id} · {date} (kept) |
| CHECK-11 | {n} facts read · No checks flagged OR {n} checks flagged ({high} high, {medium} medium, {low} low, {info} info) |
| CHECK-12 | **Checks** / No arithmetic or format checks were raised. That doesn’t certify the page; it only means no rule tripped in this pass. |
| CHECK-13 | Filter checks by severity · All · High · Medium · Low · Info (kept) |
| CHECK-14 | What to check: (kept) |
| CHECK-15 | **Infobox facts** / Field · Value · Infobox parameter / No infobox fields were found on this page. (kept) |
| CHECK-16 | Snapshot Check reads the current public TEPwiki infobox and runs arithmetic and format checks. Values appear as written; nothing is corrected. |
| CHECK-17 | How this check works (kept) |
| CHECK-18 | **Reads one current revision.** The link is resolved through the public TEPwiki API. This site stores nothing. · **Checks the numbers.** Area conversions, population density, GDP totals against per-capita × population, population fields that look like years, Gini and HDI ranges, currency code format, and missing core infobox fields. · **Flags are questions, not verdicts.** Missing fields stay blank and nothing is rewritten. A clean pass means only that no rule tripped. · **Related tools:** Urth Snapshot cards, and how these tools work. |
| CHECK-19 | High · Medium · Low · Info / No infobox · Unresolved · Sovereign state · Territory · Contested territory (kept) |
| CHECK-20 | Paste a TEPwiki article link. · The check service sent an unreadable response. · Couldn’t check that page. · Couldn’t reach the check service. Try again in a moment. |

### 7.2 Parser notes and issue wording (Appendix D)

Parser notes:

- “Could not read a number from the population value.”
- “Too small to be a population; this may be a year entered in the population field.”
- “No year was found for this population figure.”
- “Could not read a number from the GDP value.”
- “No year was found for this GDP figure.”

| Code | Draft message | Draft “What to check” |
| --- | --- | --- |
| NO_INFOBOX | No Infobox template was found on this page. Snapshot Check only reads infobox fields. *(kept)* | Check that this is a nation, territory or other page with an Infobox template. *(kept)* |
| EMPTY_INFOBOX | The infobox has no usable values; its fields are blank or contain only HTML comments. | Check the TEPwiki page or use another source. No values were inferred. |
| AREA_CONVERSION_MISMATCH | The listed area in square miles ({sq mi} sq mi) is {percent}% away from the conversion of the listed square kilometres ({expected} sq mi). | Check which area figure matches the source. |
| DENSITY_MISMATCH | Listed density ({density}/km²) is {percent}% away from the latest population ({pop}, {year}) divided by area ({area} km²), or {computed}/km². | Check whether the density uses a different population year or a different land-area definition. |
| POPULATION_VALUE_LOOKS_LIKE_YEAR | The {qualifier} population field contains {value}. That is too small for a population and looks like a year entered in the wrong field. | Check whether this is a year or a population. If it is a year, move it to the matching year field. |
| POPULATION_NEEDS_REVIEW | The {qualifier} population value couldn’t be read automatically: {notes or Value needs review.} | Confirm the value and year on the source page. |
| POPULATION_YEAR_MISSING | The {qualifier} population value has no year in the infobox. *(kept)* | Find the year on the source page, or confirm that none is given. |
| GDP_NEEDS_REVIEW | The {measureLabel} GDP {stat} value couldn’t be read in full: {notes} | Confirm the raw value and year on the source page. |
| GDP_YEAR_MISSING | The {measureLabel} GDP {stat} value has no year in the infobox. *(kept)* | Find the year on the source page. *(kept)* |
| GDP_POPULATION_YEAR_MISMATCH | {MeasureTitle} GDP is for {gdp year or an unknown year}, but the closest population figure is for {population year or an unknown year}. The per-capita comparison is approximate. | Check whether same-year population and GDP figures are available. |
| GDP_TOTAL_PER_CAPITA_MISMATCH | Reported {measureLabel} GDP total ({total}) differs from listed per-capita GDP ({perCapita}) × {year or no-year} population ({pop}): the implied total is about {impliedTotal} in the same reported units ({percent}% difference).{ratioNote} | Check for a units or scale typo (for example, “trillion” instead of “billion”), or for a year or definition mismatch. Don’t change the value automatically. |
| IMPLAUSIBLE_IMPLIED_GDP_PER_CAPITA | Listed {MeasureTitle} GDP total ({total}) divided by the {year or no-year} population ({pop}) implies about {implied per person} per person in the same reported units. That is implausibly high, and there is no per-capita field to cross-check it. A unit or scale error in the total is likely. | Check the total’s scale (for example, “trillion” instead of “billion”). Don’t change the source value automatically. |
| GINI_OUT_OF_RANGE | Gini value {value} is outside the 0–100 range. *(kept)* | Verify the value and the scale used. |
| GINI_SCALE_AMBIGUOUS | Gini value {value} appears to use a 0–100 scale. / Gini value {value} appears to use a 0–1 scale. *(kept)* | Confirm the scale and state it explicitly rather than converting silently. |
| HDI_OUT_OF_RANGE | HDI value {value} is outside the expected 0–1 range. *(kept)* | Verify the value and the scale. *(kept)* |
| CURRENCY_CODE_FORMAT | The currency code field reads ‘{value}’, which contains symbols or separators instead of a plain code. | Confirm the canonical currency code to display; keep the raw field for reference. |
| MISSING_CORE_FIELD | Core sovereign-state fields are missing or couldn’t be read: {fields}. | Add or confirm them from the source page. Missing values are left blank rather than guessed. |
| LIMITED_ECONOMIC_DATA | No area or GDP fields were found in this infobox, so Snapshot Check can only show the identity and population information that is present. | Confirm that this is expected for the page; no values were inferred. |
| PARENT_NOT_IN_INFOBOX | The page is classified as a territory, but its infobox has no parent or sovereign field linking it to a parent state. | Confirm the parent relationship and its source; don’t infer it from the page title alone. |
| CONTESTED_STATUS | Classified as a contested territory because sovereignty_type is Contested.{ Infobox note: “{note}”.} No single parent is assigned. *(kept)* | Confirm whether this is a contested territory, a separate sovereign state, or both. *(kept)* |

Dynamic ratio note variables stay as in the source: `The reported total is
about {n}× the implied total.` / `The reported total is about {n}× smaller than
the implied total.` The `differenceText` fragment becomes ` ({percent}%
difference)` so the sentence above reads cleanly.

Fact labels, kind labels, severity labels and table headings stay as baseline.

---

## 8. Founding Office (`FOUND`)

Source: `src/routes/tools/founding-office/+page.svelte`, `src/lib/data/founding.json`

| ID | Draft copy |
| --- | --- |
| FOUND-01 | Founding Office — Urth |
| FOUND-02 | A planning worksheet for a nation before a map claim: tentative area, comparator nations from public TEPwiki pages, and a brief for the Cartographers. |
| FOUND-03 | Founding Office · Urth / Founding Office |
| FOUND-04 | A planning sheet for a nation before you make a claim. Enter a tentative area, compare it with nations from public TEPwiki infoboxes and download a brief. This isn’t a claim, application or approval; claims stay with the Cartographers. |
| FOUND-05 | Sketch / Basic outline (kept) |
| FOUND-06 | Working name (optional) / What are you calling it for now? (kept) |
| FOUND-07 | Tentative area (km²) / e.g. 150000 / Measure with UrthAtlas before treating it as your claim area. |
| FOUND-08 | Expected population (optional) / e.g. 24000000 / Leave blank to use the comparator density range. |
| FOUND-09 | Currency (as you would write it) / Name and code, if you have them |
| FOUND-10 | Government (as you would describe it) / e.g. Federal republic, constitutional monarchy… / Suggestions come from the comparator pages. |
| FOUND-11 | Comparators / Comparator nations / Select all · Clear (kept) |
| FOUND-12 | Density is calculated from the latest valid population and area in each public TEPwiki infobox. GDP per capita is shown as reported; units are not converted. Links go to the page and the exact revision used. |
| FOUND-13 | Use · Comparator · Area km² · Population · Density / km² · GDP per capita · Government (kept) |
| FOUND-14 | revision {id} ↗ · Include {name} in the comparison (kept) |
| FOUND-15 | Numbers / Population and GDP estimates (kept) |
| FOUND-16 | Sparse end · {density}/km² · Median · {density}/km² · Dense end · {density}/km² (kept) |
| FOUND-17 | For {area} km² ({sq mi} sq mi), across {n} comparator(s). A sanity check, not a rule or a prediction. |
| FOUND-18 | Enter a positive area and select at least one comparator with a valid density. |
| FOUND-19 | Your expected population · {density} people / km² · Enter an expected population to compare its density with the selected band. |
| FOUND-20 | Below the selected band. The sparsest comparator is {density} per km². · Above the selected band. The densest comparator is {density} per km². · Within the range of the selected comparators. |
| FOUND-21 | **GDP scale** / GDP per capita benchmark / {name} — {value} {unit} / Implied total GDP using {name}’s reported {value} {unit} per person, applied to {your expected population / the typical population above}. No currency conversion; this is a scale check, not a forecast. / Select a comparator and enter an area or population to see a GDP scale. |
| FOUND-22 | Checklist / Before posting a claim (kept) |
| FOUND-23 | **Measure the area.** Draw the tentative borders in UrthAtlas and note the area in square kilometres. The atlas measurement is the shared reference. · **Read the map and registration guides.** Check the TEP forum’s map-claim thread and TEPwiki’s Urth pages for current rules, reserved areas and the registration format. · **Look at the neighbours.** Read the wiki pages of at least two nearby nations or the closest existing claims. Note their scale, government and history before posting. · **Keep the numbers defensible.** Compare population, density and GDP per capita with the comparator table, and be ready to explain any outlier. · **Sketch the page before the claim.** Know what will go in your infobox: name, government, capital, area, population and currency. If a page already exists, run its link through Snapshot Check. · **Post the claim with the Cartographers.** Claims, borders and canon belong to the Cartographers and wiki editors. This brief is a starting sheet, not an application or an approval. |
| FOUND-24 | Useful links: UrthAtlas ↗ and Snapshot Check. Claims and map decisions stay with the Cartographers. |
| FOUND-25 | Brief / Brief · Everything below is built in your browser from the fields above and the public figures in the comparison table. Nothing you type is sent anywhere. |
| FOUND-26 | Copy brief (state: Copied) · Download .md · Print / accessible label: Founding brief |
| FOUND-27 | Density is calculated from the latest valid population estimate or census and area in each public TEPwiki infobox. GDP per capita is shown as reported; units are not converted. Figures are planning references, not canon. |
| FOUND-28 | Brief output: see below. |

**Checklist / brief output copy:**

- Title: `# Founding Office brief`
- Subtitle: `_Planning worksheet — not a claim, approval or canon._`
- Sections: `## Sketch` · `## Density comparators` · `## GDP scale` · `## Before posting a claim` · `## Sources`
- Sketch lines: `- Working name: {name or (not named yet)}` · `- Government (as sketched): {government or (not yet decided)}` · `- Currency (as sketched): {currency or (not yet decided)}` · area, expected population and density lines kept · placement line kept.
- Comparator lines: `- Selected nations: {names}` / `- Selected nations: none` (kept) · comparator density and population-at-area lines kept, including `  Derived from the minimum, median and maximum density of the selected comparators; a sanity-check sketch, not a rule.`
- GDP lines kept, including `- No currency conversion: this uses the reported unit of the benchmark and does not imply the sketched nation uses the same currency.`
- Sources line kept; default download name `founding-office-brief.md` kept.
- Comparator names, government labels, currency names, units, figures and revision links: **source data, kept unchanged** (Appendix E).

---

## 9. The Chronicle (`CHRON`)

Source: `src/routes/tools/chronicle/+page.svelte`, `src/lib/data/chronicle.json`

| ID | Draft copy |
| --- | --- |
| CHRON-01 | The Chronicle — Urth |
| CHRON-02 | A timeline of foundings, unions, revolutions and state transitions drawn from public TEPwiki pages. |
| CHRON-03 | The Chronicle / The Chronicle (kept) |
| CHRON-04 | A timeline drawn from public TEPwiki pages: foundings, unions, revolutions and state transitions, each linked to the revision it came from. {n} entries from {m} pages. |
| CHRON-05 | Search / Place, nation or event… · Era / All eras · Nation or place / All pages · Reset |
| CHRON-06 | Showing {n} of {total} entries. (kept) |
| CHRON-07 | {n} entry / entries (kept) |
| CHRON-08 | {nation} ↗ · revision {id} ↗ (kept) |
| CHRON-09 | No entries match those filters. Reset the filters. |
| CHRON-10 | About this timeline (kept) |
| CHRON-11 | **Where the dates come from.** The “established” fields in public TEPwiki infoboxes, plus two dated diplomatic milestones from the Christie Island article. Each entry links to its source page and revision. · **Dates are shown as written.** Approximate and century dates are marked with “c.” and placed in the era of their earliest likely year. · **Not a complete history.** This is a starting chronology, with room to grow as more pages are added. It includes only events that appear on the linked pages. |
| CHRON-12 | Before 1000 · 1000–1499 · 1500–1799 · 1800–1949 · 1950–present · Undated (kept) |
| CHRON-13 | Data note (not currently displayed): Selected establishment events from public TEPwiki infoboxes, plus two dated diplomatic milestones from the Christie Island article. Dates are as written on the page; approximate dates are marked. Every entry links to its source revision. |

Era labels and all 42 event entries are source/structure data and stay
unchanged (Appendix F). “Independance from Packilvania” for Tarseen is a typo in
the recorded data; correcting it would be a data edit against the source
revision, not a copy edit.

---

## 10. Conlang Forge (`CONLANG`)

Source: `src/routes/tools/conlang-forge/+page.svelte`,
`src/lib/conlang/model.ts`, `src/lib/conlang/starter.ts`,
`src/lib/conlang/generator.ts`

### 10.1 Page copy

| ID | Draft copy |
| --- | --- |
| CONLANG-01 | Conlang Forge — Urth |
| CONLANG-02 | Build a language for Urth: sound rules, spelling, grammar notes, a personal dictionary and rule-based names. Saves in this browser. |
| CONLANG-03 | Conlang Forge / Conlang Forge (kept) |
| CONLANG-04 | Set out sounds and spelling, keep a dictionary of words and meanings, write grammar notes and generate names from your own rules. Start blank or with the Packilvanian starter. Work saves in this browser; export JSON, CSV or Markdown whenever you need a copy. |
| CONLANG-05 | Opening your language desk… (kept) |
| CONLANG-06 | Language · New language · Duplicate · Delete · Add Packilvanian starter (kept) |
| CONLANG-07 | Saved in {vault} · download a Urth Folio below for a backup. |
| CONLANG-08 | Couldn’t save to this browser — download a Urth Folio below before closing. |
| CONLANG-09 | Desk · Sounds & spelling · Dictionary · Grammar & notes · Name generator · Export & blueprint (kept) |
| CONLANG-10 | Workbench sections (kept) |
| CONLANG-11 | Language profile / Language profile / Keep the language’s name, purpose and source here. The other tabs hold the working parts: sounds, dictionary, grammar notes, name generator and exports. |
| CONLANG-12 | Language name / Name of the language · Name in the language (optional) / e.g. luTamuk luBakhilfaniya · Description or purpose / Who speaks it, where it’s used, what you want it to feel like… · Source label (if documented elsewhere) / e.g. TEPwiki page title · Source URL (optional) / https://tep.wiki/wiki/… · Source revision (optional) / e.g. 86085 |
| CONLANG-13 | Sounds / {n} onsets · {n} vowels · {n} long vowels · {n} codas · {n} place-name endings · Open sound rules → · Dictionary / {n} entries / {n} source-backed · {n} reviewed · {n} draft. Keep words, phrases, affixes and names here. · Open dictionary → · Names & grammar / {word order or No word order set} / {stress or No stress rule yet} · {Grammar notes started. or No grammar notes yet.} · Open grammar and notes → |
| CONLANG-14 | Sounds & spelling / Sound rules / The name generator builds names from these lists. Separate sounds with commas or spaces; digraphs such as *sh* or *th* count as one item. These are working rules for this language, not a claim about real-world linguistics. |
| CONLANG-15 | Onsets (sounds that begin a syllable) · Short vowels · Long vowels (optional) / e.g. aa, ee, oo · Codas (sounds that end a syllable) · Place-name endings (optional) / e.g. han, esh, iya, ar, yat / Write endings with or without a leading hyphen; the hyphen is removed when saved. |
| CONLANG-16 | No nasal before another consonant / Keeps m, n, ng, ny and similar nasal codas from appearing inside generated names. · Long vowels don’t end a word / The generator uses long vowels only in non-final syllables. |
| CONLANG-17 | Dictionary / Dictionary / Keep the language’s vocabulary here: words, phrases, affixes and names you want to remember. Source-backed entries cite a page and revision; drafts are your own notes; reviewed entries have been checked by a conlanger. None of it is automatic canon. |
| CONLANG-18 | Search dictionary / Headword, meaning or note… · Kind / All kinds · Status / All statuses · Add word |
| CONLANG-19 | Edit dictionary entry / New dictionary entry · Edit entry / New entry · Untitled entry · Close · Headword (word, phrase or name) / e.g. hamiy · Kind · Meaning or gloss (separate senses with semicolons) / e.g. blood; life-force · Part of speech (optional) / noun, verb, particle… · Status · Romanization (optional) / If it differs from the headword · IPA or pronunciation (optional) / e.g. ha.mij · Usage, etymology or notes (optional) / Where the word comes from, register, dialect or warnings… · Example (optional) / A sentence or line using the entry · Example translation (optional) / What the example means in Staynish · Source label (optional) / e.g. TEPwiki page title · Source URL (optional) / https://tep.wiki/wiki/… · Source revision (optional) / e.g. 86085 |
| CONLANG-20 | Save entry · Cancel · Delete entry · Add a headword before saving. · Add at least one meaning or gloss before saving. (kept) |
| CONLANG-21 | Showing {n} of {total} entries. · Export dictionary → · This dictionary is empty. Add a word, phrase, affix or name to start. · Add first word · No entries match those filters. · Edit · Source · rev {revision} |
| CONLANG-22 | Grammar & notes / Grammar and notes / Some starters for the shape of the language. Keep notes as short or as long as you like; this is a working notebook, not a finished reference grammar. · Basic word order / e.g. SVO · Stress rule / Where does stress usually fall? · Phonology notes (optional) / Sound changes, accents and rules the name generator doesn’t capture… · Spelling & orthography notes (optional) / Scripts, digraphs, capitalisation, punctuation… · Grammar notes (optional) / Noun classes, cases, verb endings, pronouns, example sentences… |
| CONLANG-23 | Name forge / Name generator / Names come from this language’s onset, vowel, coda and ending rules. They are suggestions, not attested words; keep one as a draft dictionary entry if it fits. |
| CONLANG-24 | Name kind · Place name / Region, city or land · Person name / Given or personal name · Place-name ending · Syllables · Generate names (kept) |
| CONLANG-25 | Suggested names · Rule-based · not attested · Copied · Copy all · Kept · Keep · Generate a batch to see suggestions. |
| CONLANG-26 | Names follow the rules on the Sounds tab. They aren’t checked against TEPwiki, and generated names aren’t dictionary entries until you keep them. |
| CONLANG-27 | Export, import & blueprint / Export and import / These exports cover this language project. JSON includes the profile and full dictionary; CSV and Markdown are for reading, sharing or moving words into a spreadsheet. For one archive of every character and language, use the Urth Folio panel above. |
| CONLANG-28 | Download project JSON · Download dictionary CSV · Download dictionary Markdown · Copy dictionary Markdown · Import project JSON · Print · Import a language project JSON file (kept) |
| CONLANG-29 | Dictionary blueprint / Every entry in the Dictionary tab uses the same fields, whether you type it, import it or review a source-backed suggestion from a backstage recipe. / Field · Required · What goes in it / Yes · No |
| CONLANG-30 | Statuses · Entry kinds (kept) |
| CONLANG-31 | Source-backed entries carry a page label, URL and revision. Drafts are your own working words. The written blueprint lives in `apps/urth/docs/conlang-dictionary-blueprint.md`. (kept) |
| CONLANG-32 | No language projects are open. / Start a new language · Built-in starter source: Packilvanian language on TEPwiki, revision 86085 ↗. Your own words save in this browser’s local vault (IndexedDB, with localStorage fallback) until you export a Urth Folio. |
| CONLANG-33 | New language project created. · Language duplicated. The copy is yours to edit. · Delete “{name}” and its dictionary from this browser? Export it first if you want a backup. · Language deleted from this browser. · Packilvanian starter opened. · Packilvanian starter added. · Dictionary entry updated. · Word added to the dictionary. · Delete “{entry}” from the dictionary? · Dictionary entry deleted. · “{name}” is already in the dictionary. · “{name}” kept as a draft name entry. · Dictionary copied as Markdown. · Project JSON downloaded. · Dictionary CSV downloaded. · Dictionary Markdown downloaded. · Imported “{name}”. |
| CONLANG-34 | Couldn’t read that language project file. · That file isn’t a language project. |
| CONLANG-35 | Add at least one onset and one short vowel under Sounds before generating names. · The sound inventory is small, so fewer unique names were available. |
| CONLANG-36 | Kept-name note: `Kept from the Name forge; generated from this language’s sound rules.` · gloss `Place name` / `Personal name` · part of speech `proper noun` (kept) |
| CONLANG-37 | Defaults and export labels kept: `Untitled language`, `(copy)`, `Original language project`, `Imported language`, `Penultimate syllable (default)`, `SVO`. The Markdown/CSV labels listed in Appendix G.3 are kept except where the draft model table below changes a blueprint/status description. |

### 10.2 Model, blueprint and helper copy (Appendix G)

| Element | Draft copy |
| --- | --- |
| Draft status help | Your own working word or meaning, not yet checked against a source. |
| Source-backed status help | The form or meaning comes from a cited public page and revision. *(kept)* |
| Reviewed status help | A conlanger has checked this entry. It remains a local note, not automatic canon. |
| Entry kinds help | word: A single word or lexeme. · phrase: A multi-word expression, greeting or fixed saying. · affix: A prefix, suffix or other bound morpheme. · name: A place, person, house or ship name kept as vocabulary. *(kept)* |
| Blueprint — headword | The word, phrase, affix or name as written in the language. *(kept)* |
| Blueprint — gloss / meanings | Short English meanings. Separate more than one sense with semicolons. |
| Blueprint — kind | word, phrase, affix or name *(kept)* |
| Blueprint — part of speech | Noun, verb, particle, honorific and so on. |
| Blueprint — romanization / IPA | Pronunciation notes where the spelling isn’t obvious. |
| Blueprint — usage & etymology | Origin, register, dialect or a usage warning. |
| Blueprint — example | A short sentence or line showing the entry in use, with a translation. *(kept)* |
| Blueprint — status | draft → source-backed → reviewed. Status records evidence, not canon. |
| Blueprint — source | Page label, URL and revision when the entry comes from TEPwiki or another public source. |
| Starter description | A source-backed starter assembled from the public TEPwiki article. Copy it to adapt the sound rules and dictionary for your own language, or edit it freely as a local working copy. |
| Starter profile fields | Name, native name, source link and the three starter notes stay as baseline; they describe the source page. |
| Starter dictionary entries | **Source data, kept unchanged.** The 30 entries in Appendix G.5 (headwords, glosses, notes) quote the Packilvanian article at revision 86085. |
| Generator warnings | Add at least one onset and one short vowel under Sounds before generating names. · The sound inventory is small, so fewer unique names were available. |
| Export/system labels | Kept as baseline (Appendix G.3), including CSV column keys, Markdown headings and fallbacks. |

---

## 11. How these tools work (`HOW`)

Source: `src/routes/tools/how-it-works/+page.svelte`

| ID | Draft copy |
| --- | --- |
| HOW-01 | How these tools work — Urth |
| HOW-02 | Where the Urth tools get their data, what they check, how privacy and local storage work, and where AI fits. |
| HOW-03 | Notes / How these tools work (kept) |
| HOW-04 | Urth has two decades of maps, wiki pages and history, and a community with good reason to be careful about AI. The tools rest on a few rules: public sources, visible checks, and a footprint small enough to inspect. |
| HOW-05 | Ground rules (kept) |
| HOW-06 | **Public sources only.** The tools read public TEPwiki pages and UrthAtlas or UrthMaps. They don’t read Discord messages, the community Ledger, forum roleplay prose, private drafts or member DMs. |
| HOW-07 | **No training on community content.** Community text isn’t used to train models. If a model is used later, it will be a self-hosted open-weight model rather than an external AI provider, and live requests will run with zero data retention and no payload logging. |
| HOW-08 | **Optional name suggestions.** Character Builder can ask cuename.com for real-world name suggestions. cuename is a procedural name API, not an AI model. Only the chosen style, count and optional gender are sent; no character fields, names or account details leave the browser. You can always type a name yourself if the service is unavailable. |
| HOW-09 | **Flag, never silently rewrite.** Arithmetic and format checks raise questions about a page. The raw wiki value stays visible and nothing is corrected automatically. |
| HOW-10 | **People own canon.** Urth Snapshot and Snapshot Check are references, not authorities. Cartographers decide claims, wiki editors decide accuracy, and a tool’s output is never canon just because a tool produced it. |
| HOW-11 | **No ghostwriting.** These tools don’t write roleplay posts, character voices, constitutions or history for members. |
| HOW-12 | **Works with the model switched off.** Urth Passport, Character Builder, Urth Snapshot, Snapshot Check, Founding Office, The Chronicle and Conlang Forge are deterministic code. They call no language model. |
| HOW-13 | **Local vault, durable folio.** Character sheets and language projects save in IndexedDB, with a localStorage fallback. Browsers can clear local data, so the workbench also provides **Urth Folio**: a readable, self-contained HTML archive, a JSON backup, or a compressed restore code and forum DM pack. The site stores none of it. |
| HOW-14 | **Community saving is verified and encrypted.** **Urth Courier** lets members verified by a maintainer invite code save an encrypted folio to the community GitHub archive and reopen it on another device with a Waybill. Encryption happens in the browser. The Worker holds the community GitHub token and never sees the plaintext or the Waybill key. Members never connect a personal GitHub account. Local tools and Urth Folio exports remain open to everyone. |
| HOW-15 | What exists now (kept) |
| HOW-16 | Tool · Status · Notes (kept) |
| HOW-17 | **Urth Passport** / Available / Five-question orientation sheet. Suggests three places and three roles. Runs entirely in the browser; no account, no writing and no AI model. |
| HOW-18 | **Character Builder** / Available / Local character sheets based on the forum form, with optional additions and a sixth Connections section. Several characters per browser, live preview, Markdown copy, JSON import and export. Optional real-world name suggestions come from cuename.com, a procedural API; only style, count and optional gender are sent. |
| HOW-19 | **Urth Snapshot** / Available / Paste any TEPwiki article link or title to make an info card for a nation or territory, sized for forum signatures or profiles. Reads the current infobox; fields with high or medium Snapshot Check flags stay off the card. |
| HOW-20 | **Snapshot Check** / Available / Paste a TEPwiki article link to read the current infobox and run basic sanity checks on the numbers. Nothing is stored; flags are questions to check, not verdicts. |
| HOW-21 | **Founding Office** / Available / Planning worksheet: tentative area, comparator density and GDP scale from public TEPwiki infoboxes, and an exportable Markdown brief. No claim is submitted; the Cartographers decide every claim. |
| HOW-22 | **The Chronicle** / Available / Timeline of establishment events from public TEPwiki pages, filterable by era, nation and text, with every entry linked to its source revision. It starts with foundings and state transitions, not every event in a nation’s history. |
| HOW-23 | **Conlang Forge** / Available / Language workbench: local projects with sound rules, grammar notes, an editable dictionary of words and meanings, and a rule-based name generator driven by the project’s own sound rules. Includes a source-backed Packilvanian starter and JSON, CSV and Markdown export. No AI runs in the workbench. |
| HOW-24 | Where a model fits, and where it does not (kept) |
| HOW-25 | The public tools use no AI model. That is deliberate. The AI helper is available only to maintainers, from the command line, and its output is never published automatically. |
| HOW-26 | **Public tools are deterministic.** Parsing, card drawing, TEPwiki fetching, arithmetic checks, timeline filtering, character-sheet storage and rule-based name generation are ordinary code. Optional cuename.com suggestions in Character Builder are procedural, not an AI model. Cards, character sheets, language projects and founding briefs are built in your browser; Snapshot Check reads one public TEPwiki revision and checks it locally. |
| HOW-27 | **Backstage helper (maintainers only).** One self-hosted LFM3-1.7B model on Modal handles a fixed set of task recipes, such as `snapshot.review` for page inconsistencies or `conlang.extract_lexicon` for dictionary rows from a public page. Each recipe has its own instructions and strict JSON schema. Callers choose a task, not an arbitrary prompt. Every candidate must include an exact quote and source ID; code verifies them and discards anything unverified. A maintainer decides what happens next. There is no public AI endpoint and no AI button on the site. |
| HOW-28 | **No member writing or Discord data.** Public TEPwiki text only, on infrastructure we control, with no training and no retention of request payloads. |
| HOW-29 | **Community consent first.** Any future model-assisted public feature will be disclosed here and in the tool before it appears. Nothing is added silently. |
| HOW-30 | What these tools do not do (kept) |
| HOW-31 | **No archive scraping.** No Ledger, Discord channels or forum roleplay threads. · **No automatic canon.** No tool edits TEPwiki, approves a map claim or changes a nation’s wiki page. · **No currency conversion.** Figures stay in the unit reported on the page. We don’t invent exchange rates. · **No replacement for people.** Cartographers, wiki editors, conlangers and volunteers remain the decision-makers. |
| HOW-32 | Urth’s tools are public and need no account. Snapshot Check reads current public TEPwiki revisions; Urth Snapshot cards and checks flag inconsistencies without changing the source data. If you spot a correction or have a concern, tell a maintainer. |
| HOW-33 | Take the Urth Passport → · Build a character → · Make a Snapshot card → · Check a TEPwiki page → · Founding Office → · The Chronicle → · Conlang Forge → · Back to the tools · Urth home |

Policy check: these keep the public-tools-are-deterministic rule, the optional
procedural cuename call, the maintainer-only LFM3 recipe description, the
zero-retention statement and “no public AI endpoint / no AI button”.

---

## 12. Urth Folio (`FOLIO`)

Panel source: `src/lib/components/FolioTransfer.svelte`  
Export source: `src/lib/folio.ts`

| ID | Draft copy |
| --- | --- |
| FOLIO-01 | Urth Folio · backup & transfer / Backup and transfer (kept) |
| FOLIO-02 | IndexedDB vault · localStorage fallback · No local storage · {size} used (kept) |
| FOLIO-03 | Browser persistence granted. · Browser may clear local data. · Last folio: {date} · backup recommended (kept) |
| FOLIO-04 | Characters and languages save in this browser’s local vault, but browser storage isn’t an archive. Export a folio to back up or move your work. One file carries every character and language, opens offline as a document and can be imported back. A restore code can also be kept in a forum DM or trusted archive. |
| FOLIO-05 | Ask this browser to keep local data — browsers can still clear local data when storage runs low, so keep an exported folio. |
| FOLIO-06 | Download readable folio (.html) · Download backup (.json) · Copy restore code · Copy forum DM pack |
| FOLIO-07 | Restore or receive a folio / Choose a folio file (`.html`, `.json` or `.txt`) or paste a restore code from a forum DM. Restored items are added alongside what’s already here; nothing is overwritten. Imported entries are local copies, not automatic canon. |
| FOLIO-08 | Choose folio file · Import a Urth Folio file · Or paste a restore code or forum pack / `URTH-FOLIO-1:g:…` · Restore pasted code |
| FOLIO-09 | After copying a forum pack, open a new forum message ↗ and paste it into a message to yourself or a trusted archivist. The folio leaves this browser only when you copy or download it. Nothing is stored on a server. |
| FOLIO-10 | Backup JSON downloaded. Keep it somewhere safe; you can import it back from the restore panel. · Restore code copied ({n} characters). Paste it into a forum DM, a private note, or back here to restore. · This archive is large. Some forum posts truncate long messages, so the `.html` or `.json` download is safer. · Forum DM pack copied ({n} characters). Paste it into a message to yourself or a trusted archivist on the forum. · This archive is large. The forum may truncate this message, so download the `.html` or `.json` folio instead. · This browser granted persistent storage for the local vault. · The browser didn’t grant persistent storage. Keep a folio export as a backup. · Opening folio… · Restored {n} characters and {m} languages. They were added alongside your existing work; nothing was overwritten. |
| FOLIO-11 | Couldn’t build the folio. · Couldn’t build the backup. · The browser wouldn’t copy to the clipboard. · Couldn’t create a restore code. · Couldn’t create the forum pack. · Couldn’t restore that folio. |
| FOLIO-12 | A TEP community · Urth · Exported {date} · {n} characters · {m} languages (kept) |
| FOLIO-13 | This file holds a readable copy and backup of your Urth data. Open it offline, print it or publish it as a document. The same file can be imported back into the Urth tools at urth.tep.one. |
| FOLIO-14 | Characters · Languages · This folio is empty. · Character sheet · Language · {n} entries · Sound rules · Dictionary · No dictionary entries yet. · Phonology notes · Orthography notes · Grammar notes · No details filled in yet. · Source: {source} |
| FOLIO-15 | Onsets: {list} · Short vowels: {list} · Long vowels: {list} · Codas: {list} · Place-name endings: {list} · Stress: {value} · Word order: {value} · Untitled language · (no meaning yet) (kept) |
| FOLIO-16 | That isn’t an Urth Folio. · That file isn’t an Urth Folio archive. · The folio contains no readable characters or languages. · This browser can’t unpack a compressed folio code. · That doesn’t look like an Urth Folio restore code. · The restore code couldn’t be unpacked. Check that you copied the whole code. · Paste a folio code or choose a folio file first. · That JSON file isn’t an Urth Folio. · The HTML folio has an unreadable data block. · That doesn’t look like an Urth Folio file or restore code. |
| FOLIO-17 | **Urth Folio backup — {date}** · Contains **{n} characters** and **{m} languages**. · - Characters: {names / none} · - Languages: {names / none} (kept) |
| FOLIO-18 | Keep this message, or send it to a trusted archivist. To restore, open https://urth.tep.one/tools/characters (or /tools/conlang-forge), open “Restore or receive a folio” and paste the code below. The code is compressed text, not a link; no server stores it. |
| FOLIO-19 | `[details="Urth Folio restore code"]` · ` ```text ` · `[/details]` (kept) |
| FOLIO-20 | `rev {revision}` kept; export field labels and section headings reuse the final `characters.ts` and `model.ts` copy. |

Implementation note: if FOLIO-06’s label changes, the copy in
`docs/copy-deck.md` and any help text referencing “publishable folio” should
change with it. The exported HTML itself needs no structural code change.

---

## 13. Urth Courier (`COURIER`)

Panel source: `src/lib/components/CourierPanel.svelte`  
Client source: `src/lib/courier.ts`

| ID | Draft copy |
| --- | --- |
| COURIER-01 | Urth Courier · community saving / Community archive (kept) |
| COURIER-02 | Verified member · until {date} · Verification required to save (kept) |
| COURIER-03 | Urth Courier stores an encrypted copy of your Folio in the community GitHub archive so you can sync across devices. Only members verified by a maintainer invite code can save. Everyone can still use the local tools and export a Urth Folio. The archive never sees your Waybill key or the plaintext. |
| COURIER-04 | Checking Courier setup… · Courier status is unavailable. · Try again (kept) |
| COURIER-05 | Invite-code verification isn’t configured on this deployment yet. Local tools and exports still work. |
| COURIER-06 | Maintainer invite code / `URTH-INV-…` · Verify invite code · Invite codes come from Urth maintainers. Verification lasts for this browser session; you can sign out at any time. |
| COURIER-07 | You’re verified. Create a new community archive, or join one you already use with its Waybill. |
| COURIER-08 | Community archive storage isn’t switched on yet. A maintainer still needs to finish the community GitHub setup. |
| COURIER-09 | **New archive** / Encrypt this browser’s Folio and save it to the community archive. You’ll get a Waybill. / Create community archive |
| COURIER-10 | **Join with a Waybill** / Already have a Waybill from another device? Unlock the archive here. / Waybill / `URTH-WAY-2:…` / Join Courier archive |
| COURIER-11 | Changes save automatically a few seconds after you stop typing. The panel also checks the community archive when the page loads, when you return to the tab, once a minute, and whenever you press Sync now. |
| COURIER-12 | Checking the community archive… · Last saved: {time} · changes waiting to save (kept) |
| COURIER-13 | Sync now · Copy Waybill (kept) |
| COURIER-14 | **Courier conflict.** This browser and the community archive have both changed since the last save. Pick one copy; nothing has been overwritten yet. · This browser: {n} characters, {m} languages. Community archive: {n} characters, {m} languages. · Keep this browser and update the archive · Load the community copy · If you’re unsure, export a Urth Folio from the panel above before choosing. |
| COURIER-15 | Waybill & connection / Waybill (keep private) (kept) |
| COURIER-16 | A verified member with this Waybill can open the archive on another device. Keep it like a password. If you lose it, the archive can’t be decrypted; export a Urth Folio as a backup too. |
| COURIER-17 | Copy Waybill · Delete community archive · Disconnect this browser · Deleting removes the current archive from GitHub. Earlier encrypted versions may remain in Git history. Disconnecting leaves the archive available to other devices. |
| COURIER-18 | Sign out of verification (kept) |
| COURIER-19 | Checking invite code… · Verified. Resuming community saving… · Verified member. You can now create or join a Courier archive. · Signed out of Courier verification. Local work stays in this browser. · Encrypting your folio and sending it to the community archive… · Community archive created. Copy the Waybill below to connect another device. · Checking the Waybill and unlocking the community archive… · Join cancelled. Local work was kept. · Joined the Courier archive. Loaded {n} characters and {m} languages. Changes save automatically. · Courier conflict: this browser and the community archive have both changed since the last save. Choose which copy to keep below. · Loaded a newer copy from the community archive ({n} characters, {m} languages). · Already in step with the community archive · {time} · Saved to the community archive · {time} · Auto-saved to the community archive · {time} · Waybill copied. Keep it private: it unlocks the archive for verified members. · Encrypting this browser’s archive and updating the community copy… · Kept this browser’s archive and updated the community copy · {time} · Loaded the community copy · {time} · Community archive deleted. Local work stays in this browser. · This browser is disconnected from the community archive. Local work stays here. |
| COURIER-20 | This browser already has local work. Joining will replace it with the Courier archive ({n} characters, {m} languages). Export a Urth Folio first if you’re unsure. Continue? · Load the community archive copy into this browser? Local changes since the last save will be replaced. · Delete the community archive for this Waybill? Other devices using it will lose the remote copy. Your local copy stays in this browser. GitHub history may keep earlier encrypted versions. · Disconnect this browser from the community archive? The remote copy stays in the archive and can be rejoined with the Waybill. |
| COURIER-21 | That doesn’t look like a Courier Waybill (URTH-WAY-2:…). · The Waybill key isn’t valid. · That doesn’t look like a Courier archive. · That Waybill doesn’t unlock this archive. · Couldn’t reach the Courier service. Check your connection and try again. |
| COURIER-22 | Couldn’t check Courier status. · Couldn’t verify that invite code. · Couldn’t sign out. · Verify with a maintainer invite code first. · Couldn’t create the community archive. · That Waybill doesn’t match its archive slot. Check that it was copied completely. · Couldn’t join that Courier archive. · Verification expired or was revoked. Enter a maintainer invite code again to resume community saving. · Community saving failed. · The browser wouldn’t copy the Waybill. · Couldn’t overwrite the community copy. · Couldn’t load the community copy. · Couldn’t delete the community archive. |

Implementation note: `COURIER-08` is the conditional storage warning. It
disappears from the live panel once `COURIER_GITHUB_TOKEN` is set and
`storageReady` is true; keep the string for deployments where storage is off.
Note: COURIER-19 status strings are slightly copy-edited for apostrophes and
plain phrasing, but their trigger points stay the same.

---

## 14. Public API messages (`API`)

Source: `worker/index.js`, `worker/courier.js`

### 14.1 `/api/check`

| ID | Draft message |
| --- | --- |
| API-01 | Paste a TEPwiki article link. *(kept)* |
| API-02 | That link is too long. · That page title is too long. *(kept)* |
| API-03 | That doesn’t look like a valid link. |
| API-04 | Only TEPwiki links (tep.wiki) are supported. *(kept)* |
| API-05 | Couldn’t read the page title from that link. · Use an article link such as https://tep.wiki/wiki/Free_Pax_States. |
| API-06 | Only article pages can be checked; talk, user, file, template and special pages aren’t supported. |
| API-07 | That page title contains characters that can’t be checked. |
| API-08 | Use GET for /api/check. *(kept)* |
| API-09 | Couldn’t reach TEPwiki right now. Try again in a moment. · TEPwiki returned an error ({status}). Try again in a moment. · TEPwiki sent an unreadable response. |
| API-10 | No TEPwiki article was found for “{title}”. |

### 14.2 `/api/courier`

| ID | Draft message |
| --- | --- |
| API-11 | Cross-origin request refused. · Request body is too large. · Request body must be a JSON object. · Missing encrypted envelope. · Encrypted envelope has unexpected fields. · Encrypted envelope isn’t valid. |
| API-12 | This archive is too large for community saving. Download a folio file instead. · That archive slot isn’t valid. |
| API-13 | The community archive couldn’t be reached. Try again shortly. · Community archive access isn’t configured correctly. · The community archive couldn’t be read. · The community archive returned an unreadable response. · The community archive returned an unexpected file response. · The stored archive isn’t readable. |
| API-14 | Missing archive capability. · Archive capability doesn’t match this slot. |
| API-15 | Method not allowed. · Too many invalid invite attempts. Try again in a few minutes. · Invite-code access isn’t configured on this deployment yet. · Enter an invite code from a maintainer. · That invite code isn’t valid. · Verify with a maintainer invite code before using community saving. |
| API-16 | Community archive storage isn’t configured yet. · No community archive was found for that Waybill. · Too many saves in a short time. Try again in a minute. |
| API-17 | The archive changed while saving. Sync again to check the latest copy. · The community archive couldn’t save this update. · The community archive couldn’t be written. · The community archive returned an unreadable save response. · The community archive didn’t return a revision. · The community archive couldn’t delete that copy. |
| API-18 | Not found. · The Courier service hit an unexpected error. |

Error codes (`invalid_input`, `not_found`, `storage_not_configured`, etc.) and
HTTP statuses stay unchanged. Only the human `message` strings change. The
`/api/check` limit and parse logic stay the same.

---

## Review and apply order

1. **Shared chrome + main page + tools index** — settles names, spelling and
   the public voice.
2. **How these tools work** — locks the policy wording before touching the tool
   pages that echo it.
3. **Passport, Snapshot, Snapshot Check** — mostly public, high-traffic pages.
4. **Character Builder + name suggestions, Conlang Forge** — larger microcopy
   surfaces and data-driven fields.
5. **Founding Office, The Chronicle** — page copy and dynamic result/brief copy.
6. **Urth Folio, Urth Courier, public API messages** — shared state and error
   copy.

Approve by section number (for example, “apply 1–3” or “apply all except
Courier”) and I’ll edit the source files, update `copy-deck.md` to match, run
`svelte-check`, build, deploy and verify. Untouched sections keep the live
baseline until approved.





