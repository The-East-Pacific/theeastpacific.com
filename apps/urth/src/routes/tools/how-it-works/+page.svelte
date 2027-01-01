<script lang="ts">
	import Seo from '../../../../../../packages/ui/src/components/Seo.svelte';
</script>

<Seo
	title="How these tools work — Urth"
	description="Sources, checks, privacy and local storage for Urth’s community tools."
	url="https://urth.tep.one/tools/how-it-works"
/>


<main class="article">
	<div class="narrow">
		<header class="article-head">
			<span class="small-caps">Notes</span>
			<h1 class="display-title">How these tools work</h1>
			<p class="lede">
				Urth has twenty years of maps, wiki pages and history. These tools make public sources easier
				to read and check, keep working data in your browser, and leave decisions with people.
			</p>
		</header>

		<section>
			<h2 class="section-title">Ground rules</h2>
			<ul class="rules">
				<li>
					<strong>Public sources only.</strong> The tools read public TEPwiki pages and UrthAtlas /
					UrthMaps. They do not read Discord messages, the community Ledger, forum roleplay prose,
					private drafts or member DMs.
				</li>
				<li>
					<strong>No archive scraping.</strong> No Ledger, Discord channels or forum roleplay threads.
					Character Builder’s optional name suggestions use cuename.com, a procedural name API; only
					the chosen style, count and optional gender are sent.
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
							browser; no account and no writing.
						</td>
					</tr>
					<tr>
						<td><a class="text-link" href="/tools/characters">Character Builder</a></td>
						<td>Available</td>
						<td>
							Local character sheets following the forum form, with optional additions and a sixth
							connections section. Several characters per browser, live preview, Markdown copy,
							JSON import/export. Optional real-world name suggestions come from cuename.com.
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
							infoboxes. An optional neighbor brief adds quoted context when switched on.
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
							JSON/CSV/Markdown export.
						</td>
					</tr>
				</tbody>
			</table>
		</section>

		<section>
			<h2 class="section-title">Optional AI</h2>
			<p>
				The tools are deterministic by default. When switched on, Neighbors has one optional neighbor
				brief: a fixed task on our self-hosted model. It sends only the selected public TEPwiki pages
				and returns quoted points for review. No other tool sends data to a model.
			</p>
			<ul class="plain-list">
				<li>
					<strong>No chat or writing.</strong> There is no free-form prompt, conversation history,
					generated roleplay or writing helper.
				</li>
				<li>
					<strong>No training or automatic changes.</strong> Community text is not used to train
					models, and model request logging is disabled. Returned points pass only if their quote is
					found in the fetched revision; nothing is applied automatically.
				</li>
				<li>
					<strong>Maintainer review.</strong> The same model handles a few fixed internal tasks from
					the command line, never public and never published automatically.
				</li>
				<li>
					<strong>Community consent.</strong> Any future public model feature will be disclosed here
					and in the tool before it appears.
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
				If you have a correction or a concern, tell a maintainer.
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
