<script lang="ts">
	import Seo from '../../../../../packages/ui/src/components/Seo.svelte';
	import SiteFooter from '../../../../../packages/ui/src/components/SiteFooter.svelte';
	import UrthHeader from '../../lib/components/UrthHeader.svelte';
</script>

<Seo
	title="How these tools work — Urth"
	description="Sources, checks, privacy and the role of AI in Urth’s community tools."
	url="https://urth.tep.one/how-it-works"
/>

<UrthHeader active="/how-it-works" />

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
					<strong>Flag, never silently rewrite.</strong> Arithmetic and format checks raise questions
					about a page; the raw wiki value stays visible and nothing is auto-corrected.
				</li>
				<li>
					<strong>People own canon.</strong> Urth Snapshot and Snapshot Check are references, not
					authorities. Cartographers decide claims, wiki editors decide accuracy, and no output is
					official canon because a tool produced it.
				</li>
				<li>
					<strong>No ghostwriting.</strong> These tools do not write roleplay posts, character
					voices, constitutions or history for members.
				</li>
				<li>
					<strong>Works with the model switched off.</strong> Urth Passport, Urth Snapshot and
					Snapshot Check are deterministic code and call no language model at all.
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
						<td><a class="text-link" href="/passport">Urth Passport</a></td>
						<td>Available</td>
						<td>
							Five-question quiz. Suggests three places and three roles. Runs entirely in the
							browser; no account, no writing, no AI model.
						</td>
					</tr>
					<tr>
						<td><a class="text-link" href="/snapshot">Urth Snapshot</a></td>
						<td>Available</td>
						<td>
							Downloadable info cards for nations and territories, sized for forum signatures or
							profiles. Draws from eight TEPwiki pages; fields with high or medium Snapshot Check
							flags are left off the card.
						</td>
					</tr>
					<tr>
						<td><a class="text-link" href="/snapshot/check">Snapshot Check</a></td>
						<td>Available</td>
						<td>
							Paste a TEPwiki article link to read the current infobox facts and run basic sanity
							checks on the numbers. No storage; flags are questions to check, not verdicts.
						</td>
					</tr>
					<tr>
						<td>Founding Office</td>
						<td>Planned</td>
						<td>
							Guided nation sketch: tentative map area, realistic ranges from comparable nations,
							neighbour brief, and a packet for the Cartographers. Cartographers still decide
							every claim.
						</td>
					</tr>
					<tr>
						<td>The Chronicle</td>
						<td>Planned</td>
						<td>
							Timeline of major events from public wiki pages, linked back to their sources. Starts
							with major events, not every sentence.
						</td>
					</tr>
					<tr>
						<td>Conlang Forge</td>
						<td>Planned</td>
						<td>
							Structured lexicons and naming tools for Urth’s languages. Conlangers review every
							entry and rule; nothing is invented.
						</td>
					</tr>
				</tbody>
			</table>
		</section>

		<section>
			<h2 class="section-title">Where a model fits, and where it does not</h2>
			<p>
				The public tools use no AI model. That is deliberate. The optional AI helper runs only for
				maintainers, from the command line, and its output is never published automatically.
			</p>
			<ul class="plain-list">
				<li>
					<strong>Public tools are deterministic:</strong> parsing, card drawing, TEPwiki fetching
					and arithmetic checks only. Cards are rendered locally in your browser; Snapshot Check
					reads one public TEPwiki revision and checks it in your browser.
				</li>
				<li>
					<strong>Backstage helper (maintainer-only):</strong> a self-hosted LFM3-1.7B model on
					Modal can review a public TEPwiki article and suggest candidate inconsistencies. Every
					candidate must carry an exact quote, a script verifies the quote against the page and
					drops unverified suggestions, and a maintainer decides what to do next. There is no
					public AI endpoint and no AI button on the site.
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
				If you have a correction or a concern, tell a maintainer.
			</p>
			<p>
				<a class="text-link" href="/passport">Take the Urth Passport →</a>
				<span class="dot">·</span>
				<a class="text-link" href="/snapshot">Make a Snapshot card →</a>
				<span class="dot">·</span>
				<a class="text-link" href="/snapshot/check">Check a TEPwiki page →</a>
				<span class="dot">·</span>
				<a class="text-link" href="/">Back to the gazetteer</a>
			</p>
		</footer>
	</div>
</main>

<SiteFooter />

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
