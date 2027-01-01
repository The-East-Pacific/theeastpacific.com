<script lang="ts">
	import Seo from '../../../../../../packages/ui/src/components/Seo.svelte';
</script>

<Seo
	title="How these tools work — Urth"
	description="Sources, checks, privacy and the role of AI in Urth’s community tools."
	url="https://urth.tep.one/tools/how-it-works"
/>


<main class="article">
	<div class="narrow">
		<header class="article-head">
			<span class="small-caps">Notes</span>
			<h1 class="display-title">How these tools work</h1>
			<p class="lede">
				Urth has twenty years of maps, wiki pages and history, and a community with good reason to be
				wary of AI. These are the rules the tools are built on: public sources, visible checks, and a
				small enough footprint that anyone can see the work.
			</p>
		</header>

		<section>
			<h2 class="section-title">Ground rules</h2>
			<ul class="rules">
				<li>
					<strong>Public sources only.</strong> The tools read public TEPwiki pages and Urth Atlas /
					UrthMaps. They do not read Discord messages, the community Ledger, forum roleplay prose,
					private drafts, or member DMs.
				</li>
				<li>
					<strong>No training on community content.</strong> Community text is not used to train
					models. If a model is used later, it will be a self-hosted open-weight model, not an
					external AI provider, and live requests would run with zero data retention and no payload
					logging.
				</li>
				<li>
					<strong>Optional name suggestions.</strong> Character Builder can ask cuename.com for
					real-world name suggestions. cuename is a procedural name API, not an AI model. Only the
					chosen style, count and optional gender are sent; no character fields, names or account
					details leave the browser. If the service is unavailable, manual entry still works.
				</li>
				<li>
					<strong>Flag, never silently rewrite.</strong> Arithmetic and format checks raise questions
					about a page; the raw wiki value stays visible and nothing is auto-corrected.
				</li>
				<li>
					<strong>People own canon.</strong> Urth Snapshot and Snapshot Check are references, not
					authorities. Cartographers decide claims, wiki editors decide accuracy, and no output is
					official canon because a tool produced it.
				</li>
				<li>
					<strong>No ghostwriting or chat.</strong> These tools do not write roleplay posts, character
					voices, constitutions or history for members. There is no chatbot and no free-form prompt.
				</li>
				<li>
					<strong>Optional AI, off by default.</strong> Every tool works without any AI model. When
					switched on, the only public AI helper is a fixed neighbor brief in Neighbors: it sends
					selected public TEPwiki pages to our self-hosted LFM3 model and returns quoted candidates
					for review. It cannot write prose, accept arbitrary instructions or change data
					automatically.
				</li>
				<li>
					<strong>Local vault, durable folio.</strong> Character sheets and language projects save
					in IndexedDB (with a localStorage fallback). Because browsers can clear local storage,
					the workbench provides <strong>Urth Folio</strong>: one readable, self-contained HTML
					archive, a JSON backup, or a compressed restore code/forum DM pack. The site stores none
					of it.
				</li>
				<li>
					<strong>Community saving is verified and encrypted.</strong> <strong>Urth Courier</strong>
					lets members verified by a maintainer invite code save an encrypted folio to the community
					GitHub archive and reopen it on another device with a Waybill. Encryption happens in the
					browser; the Worker holds the community GitHub token and never sees plaintext or the
					Waybill key. Members never connect personal GitHub accounts. Local tools and Urth Folio
					exports stay open to everyone.
				</li>
			</ul>
		</section>

		<section>
			<h2 class="section-title">What exists now</h2>
			<table class="status-table">
				<thead>
					<tr>
						<th scope="col">Tool</th>
						<th scope="col">Status</th>
						<th scope="col">Notes</th>
					</tr>
				</thead>
				<tbody>
					<tr>
						<td><a class="text-link" href="/tools/passport">Urth Passport</a></td>
						<td>Available</td>
						<td>
							Five-question quiz. Suggests three places and three roles. Runs entirely in the
							browser; no account, no writing, no AI model.
						</td>
					</tr>
					<tr>
						<td><a class="text-link" href="/tools/characters">Character Builder</a></td>
						<td>Available</td>
						<td>
							Local character sheets following the forum form, with optional additions and a sixth
							connections section. Several characters per browser, live preview, Markdown copy,
							JSON import/export. Optional real-world name suggestions come from cuename.com
							(procedural API; only style, count and optional gender are sent).
						</td>
					</tr>
					<tr>
						<td><a class="text-link" href="/tools/snapshot">Urth Snapshot</a></td>
						<td>Available</td>
						<td>
							Paste any TEPwiki article link or title to make an info card for a nation or territory,
							sized for forum signatures or profiles. Reads the current infobox; fields with high or
							medium Snapshot Check flags are left off the card.
						</td>
					</tr>
					<tr>
						<td><a class="text-link" href="/tools/snapshot/check">Snapshot Check</a></td>
						<td>Available</td>
						<td>
							Paste a TEPwiki article link to read the current infobox facts and run basic sanity
							checks on the numbers. No storage; flags are questions to check, not verdicts.
						</td>
					</tr>
					<tr>
						<td><a class="text-link" href="/tools/founding-office">Founding Office</a></td>
						<td>Available</td>
						<td>
							Nation-planning worksheet: tentative area, comparator density and GDP scale from
							public TEPwiki infoboxes, and an exportable Markdown brief. No claim is submitted;
							Cartographers decide every claim.
						</td>
					</tr>
					<tr>
						<td><a class="text-link" href="/tools/neighbors">Neighbors</a></td>
						<td>Available</td>
						<td>
							Compare selected bordering nations side by side from their current public TEPwiki
							infoboxes. When the optional AI helper is switched on, a fixed task adds a short
							neighbor brief with exact quotes and source revisions; no chat or automatic changes.
						</td>
					</tr>
					<tr>
						<td><a class="text-link" href="/tools/chronicle">The Chronicle</a></td>
						<td>Available</td>
						<td>
							Timeline of establishment events from public TEPwiki pages, filterable by era,
							nation and text, with every entry linked to its source revision. Starts with
							foundings and state transitions, not every sentence.
						</td>
					</tr>
					<tr>
						<td><a class="text-link" href="/tools/conlang-forge">Conlang Forge</a></td>
						<td>Available</td>
						<td>
							Language workbench: local projects with sound rules, grammar notes, an editable
							dictionary of words and meanings, and a procedural name forge driven by the
							project’s own rules. Includes a source-backed Packilvanian starter and
							JSON/CSV/Markdown export. No AI runs in the workbench.
						</td>
					</tr>
				</tbody>
			</table>
		</section>

		<section>
			<h2 class="section-title">Where a model fits, and where it does not</h2>
			<p>
				The tools are deterministic by default. There is no chatbot and no open-ended prompt. When the
				optional AI helper is switched on, its only public task is the fixed neighbor brief in
				Neighbors. It returns quoted candidates for review and never changes data automatically.
				Maintainers use the same self-hosted model for a few extra fixed recipes.
			</p>
			<ul class="plain-list">
				<li>
					<strong>Public tools are deterministic by default:</strong> parsing, card drawing, TEPwiki
					fetching, arithmetic checks, timeline filtering, character-sheet storage and rule-based
					name generation. Optional cuename.com suggestions in Character Builder are procedural,
					not an AI model. Cards, character sheets, language projects and founding briefs are built
					locally in your browser; Snapshot Check reads one public TEPwiki revision and checks it
					in your browser. The optional Neighbors brief is the only public AI task when switched on.
				</li>
				<li>
					<strong>Self-hosted model:</strong> one LFM3-1.7B model runs on our private Modal Server.
					The public Neighbors task sends only the selected public TEPwiki pages through the site
					Worker; the browser never receives the model URL or token. Every candidate must carry an
					exact quote, code verifies the quote against the fetched revision and drops unverified
					output, and the visitor chooses whether to use anything. No result is applied
					automatically.
				</li>
				<li>
					<strong>Backstage helper (maintainer-only):</strong> the same model is shared by fixed
					task recipes — for example `snapshot.review` for page inconsistencies or
					`conlang.extract_lexicon` for dictionary rows from a public page. Each recipe has its own
					instructions and strict JSON schema; callers choose a task, not an arbitrary prompt. A
					maintainer decides what to do next. There is no chat interface, no free-form prompt
					endpoint and no writing helper.
				</li>
				<li>
					<strong>No member writing or Discord data:</strong> public TEPwiki text only, on
					infrastructure we control, with no training and no retention of request payloads.
				</li>
				<li>
					<strong>Community consent first:</strong> any future model-assisted public feature will
					be disclosed here and in the tool before it appears. Nothing is added silently.
				</li>
			</ul>
		</section>

		<section>
			<h2 class="section-title">What these tools do not do</h2>
			<ul class="plain-list">
				<li><strong>No archive scraping.</strong> No Ledger, Discord channels or forum roleplay threads.</li>
				<li><strong>No automatic canon.</strong> No tool edits TEPwiki, approves a map claim, or changes a nation’s wiki page.</li>
				<li><strong>No currency conversion.</strong> Figures stay in the unit reported on the page; no invented exchange rates.</li>
				<li><strong>No replacement for people.</strong> Cartographers, wiki editors, conlangers and volunteers remain the decision-makers.</li>
			</ul>
		</section>

		<footer class="article-foot">
			<p>
				Urth’s tools are public and need no account. Snapshot Check reads current public TEPwiki
				revisions; Urth Snapshot cards and checks flag inconsistencies without changing source data.
				The optional Neighbors brief uses our self-hosted LFM3 model when switched on and also never
				changes source data. If you have a correction or a concern, tell a maintainer.
			</p>
			<p>
				<a class="text-link" href="/tools/passport">Take the Urth Passport →</a>
				<span class="dot">·</span>
				<a class="text-link" href="/tools/characters">Build a character →</a>
				<span class="dot">·</span>
				<a class="text-link" href="/tools/snapshot">Make a Snapshot card →</a>
				<span class="dot">·</span>
				<a class="text-link" href="/tools/snapshot/check">Check a TEPwiki page →</a>
				<span class="dot">·</span>
				<a class="text-link" href="/tools/founding-office">Founding Office →</a>
				<span class="dot">·</span>
				<a class="text-link" href="/tools/neighbors">Neighbors →</a>
				<span class="dot">·</span>
				<a class="text-link" href="/tools/chronicle">The Chronicle →</a>
				<span class="dot">·</span>
				<a class="text-link" href="/tools/conlang-forge">Conlang Forge →</a>
				<span class="dot">·</span>
				<a class="text-link" href="/tools">Back to the tools</a>
				<span class="dot">·</span>
				<a class="text-link" href="/">Urth main page</a>
			</p>
		</footer>
	</div>
</main>


<style>
	.article {
		padding: 34px 0 46px;
	}

	@media (min-width: 800px) {
		.article {
			padding: 48px 0 58px;
		}
	}

	.article-head {
		padding-bottom: 20px;
		border-bottom: 1px solid var(--line);
	}

	.article-head .display-title {
		margin-top: 8px;
	}

	.article section {
		padding: 24px 0 26px;
		border-bottom: 1px solid var(--line);
	}

	.article p {
		margin: 0 0 10px;
		color: var(--muted);
		font-size: 13.5px;
		line-height: 1.72;
	}

	.rules {
		margin: 10px 0 0;
		padding-left: 1.2rem;
		color: var(--muted);
		font-size: 13.5px;
		line-height: 1.7;
	}

	.rules li {
		margin: 0;
		padding: 0 0 8px;
	}

	.rules li::marker {
		color: var(--green);
	}

	.rules li:last-child {
		padding-bottom: 0;
	}

	.rules strong {
		color: var(--ink);
	}

	.status-table {
		width: 100%;
		margin-top: 12px;
		border-collapse: collapse;
		font-size: 12.5px;
		line-height: 1.6;
	}

	.status-table th {
		padding: 7px 10px 7px 0;
		border-bottom: 1px solid var(--ink);
		color: var(--ink);
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.1em;
		text-align: left;
		text-transform: uppercase;
	}

	.status-table td {
		padding: 11px 12px 11px 0;
		border-bottom: 1px solid var(--line);
		color: var(--muted);
		vertical-align: top;
	}

	.status-table td:first-child {
		width: 26%;
		color: var(--ink);
		font-weight: 600;
	}

	.status-table td:nth-child(2) {
		width: 22%;
		white-space: nowrap;
	}

	@media (max-width: 600px) {
		.status-table td:nth-child(2) {
			white-space: normal;
		}
	}

	.plain-list {
		margin-top: 10px;
	}

	.article-foot {
		padding-top: 20px;
	}

	.article-foot p:last-child {
		margin-top: 10px;
		font-weight: 600;
	}

	.dot {
		margin: 0 4px;
		color: var(--line);
	}
</style>
