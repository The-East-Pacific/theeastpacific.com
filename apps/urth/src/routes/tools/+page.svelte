<script lang="ts">
	import Seo from '../../../../../packages/ui/src/components/Seo.svelte';
</script>

<Seo
	title="Urth Tools — the workbench"
	description="Public tools for the world of Urth: Passport, Character Builder, Snapshot, Snapshot Check, Founding Office, The Chronicle and Conlang Forge."
	url="https://urth.tep.one/tools"
/>

<main>
	<section class="tools-head">
		<div class="wrap">
			<span class="small-caps">Urth · Tools index</span>
			<h1 class="display-title">The workbench.</h1>
			<p class="lede">
				Public tools for reading, making and keeping the world of Urth. Everything here lives under
				<strong>/tools</strong>; new tools will join this shelf as they are built. No account is needed.
			</p>
		</div>
	</section>

	<hr class="rule" />

	<section class="contents">
		<div class="wrap contents-grid">
			<div class="main-col">
				<h2 class="section-title">Tools</h2>
				<ol class="toc">
					<li>
						<div class="toc-head">
							<h3><a href="/tools/passport">Urth Passport</a></h3>
						</div>
						<p>
							A five-question starting sheet for new members. It suggests three places to read
							about and three roles to try. It runs in your browser; there is no signup, no nation
							to own and nothing to write.
						</p>
					</li>
					<li>
						<div class="toc-head">
							<h3><a href="/tools/characters">Character Builder</a></h3>
						</div>
						<p>
							A fuller local character sheet built from the community’s forum form: identity,
							appearance, personality, gear, history and connections. Keep as many characters as you
							like, preview a clean sheet, copy it as Markdown or export JSON.
						</p>
					</li>
					<li>
						<div class="toc-head">
							<h3><a href="/tools/snapshot">Urth Snapshot</a></h3>
						</div>
						<p>
							Make a small info card for a nation or territory, sized for a forum signature or a
							profile. Download the PNG straight from your browser.
						</p>
					</li>
					<li>
						<div class="toc-head">
							<h3><a href="/tools/snapshot/check">Snapshot Check</a></h3>
						</div>
						<p>
							Paste a TEPwiki article link to read its infobox facts and run basic sanity checks on
							the numbers. Every result links back to the revision it came from.
						</p>
					</li>
					<li>
						<div class="toc-head">
							<h3><a href="/tools/founding-office">Founding Office</a></h3>
						</div>
						<p>
							A worksheet for sketching a nation before making a claim: tentative map area,
							comparator nations drawn from public TEPwiki infoboxes, population and GDP sanity
							ranges, and a downloadable brief for the Cartographers. Claims remain with the
							Cartographers.
						</p>
					</li>
					<li>
						<div class="toc-head">
							<h3><a href="/tools/chronicle">The Chronicle</a></h3>
						</div>
						<p>
							A growing timeline of foundings, unions, revolutions and transitions drawn from
							public TEPwiki pages. Filter it by era, nation or text; every entry links to the
							revision it came from.
						</p>
					</li>
					<li>
						<div class="toc-head">
							<h3><a href="/tools/conlang-forge">Conlang Forge</a></h3>
						</div>
						<p>
							A language workbench: set out sounds and spelling, keep a dictionary of words and
							meanings, record grammar notes and forge names from your own rules. Start blank or
							from the source-backed Packilvanian starter; work saves in your browser and exports
							as JSON, CSV or Markdown.
						</p>
					</li>
					<li>
						<div class="toc-head">
							<h3><a href="/tools/how-it-works">How these tools work</a></h3>
						</div>
						<p>
							Sources, checks, privacy, local storage, Urth Courier and the role of AI — the rules
							the tools are built on, in plain language.
						</p>
					</li>
				</ol>
			</div>

			<aside class="margin-col" aria-label="Notes">
				<div class="margin-note">
					<h3>Public by default</h3>
					<p>
						Every tool is free to open and needs no account. Local work stays in your browser; you
						decide if and when to export or save it.
					</p>
				</div>
				<div class="margin-note">
					<h3>Local-first tools</h3>
					<p>
						Character Builder and Conlang Forge save in this browser’s vault. Export a
						<a href="/tools/characters">Urth Folio</a> for a durable, publishable copy or a forum-DM
						restore code.
					</p>
				</div>
				<div class="margin-note">
					<h3>Verified archive</h3>
					<p>
						Members verified by a maintainer invite code can use <strong>Urth Courier</strong> to
						keep an encrypted archive in the community GitHub and reopen it with a Waybill — no
						personal GitHub account needed. See
						<a href="/tools/how-it-works">how it works</a>.
					</p>
				</div>
				<div class="margin-note">
					<h3>Elsewhere on Urth</h3>
					<p>
						<a href="/">Urth main page</a><br />
						<a href="https://urthmaps.com" target="_blank" rel="noopener">UrthMaps ↗</a><br />
						<a href="https://atlas.urthmaps.com" target="_blank" rel="noopener">UrthAtlas ↗</a>
					</p>
				</div>
			</aside>
		</div>
	</section>

	<section class="tools-foot">
		<div class="wrap">
			<p class="small-caps">More tools will appear under /tools as they are built.</p>
		</div>
	</section>
</main>

<style>
	.tools-head {
		padding: 36px 0 30px;
	}

	@media (min-width: 800px) {
		.tools-head {
			padding: 48px 0 38px;
		}
	}

	.tools-head .display-title {
		margin-top: 8px;
	}

	.contents {
		padding: 32px 0 38px;
	}

	.contents-grid {
		display: grid;
		gap: 34px;
	}

	@media (min-width: 880px) {
		.contents-grid {
			grid-template-columns: minmax(0, 1fr) 250px;
			gap: 52px;
			align-items: start;
		}
	}

	.toc {
		margin: 14px 0 0;
		padding: 0;
		list-style: none;
		border-top: 1px solid var(--line);
	}

	.toc > li {
		padding: 15px 0 16px;
		border-bottom: 1px solid var(--line);
	}

	.toc-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 4px 16px;
		margin-bottom: 5px;
	}

	.toc h3 {
		margin: 0;
		font-family: var(--font-display);
		font-size: 21px;
		font-weight: 900;
		line-height: 1.1;
		letter-spacing: -0.015em;
	}

	.toc h3 a {
		color: var(--ink);
		text-decoration: underline;
		text-decoration-color: rgba(40, 31, 36, 0.3);
		text-underline-offset: 4px;
	}

	.toc h3 a:hover {
		color: var(--green);
		text-decoration-color: currentColor;
	}

	.toc p {
		max-width: 640px;
		margin: 0;
		color: var(--muted);
		font-size: 13px;
		line-height: 1.68;
	}

	.margin-col {
		display: grid;
		gap: 20px;
	}

	.margin-note {
		padding-left: 13px;
		border-left: 2px solid var(--teal);
	}

	.margin-note h3 {
		margin: 0 0 4px;
		font-family: var(--font-body);
		font-size: 12.5px;
		font-weight: 700;
		letter-spacing: 0;
	}

	.margin-note p {
		margin: 0;
		color: var(--muted);
		font-size: 12px;
		line-height: 1.65;
	}

	.margin-note a {
		color: var(--green);
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.tools-foot {
		padding: 0 0 44px;
	}

	.tools-foot .small-caps {
		margin: 0;
	}
</style>
