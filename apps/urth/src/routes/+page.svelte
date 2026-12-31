<script lang="ts">
	import Seo from '../../../../packages/ui/src/components/Seo.svelte';
	import SiteFooter from '../../../../packages/ui/src/components/SiteFooter.svelte';
	import UrthHeader from '../lib/components/UrthHeader.svelte';
</script>

<Seo
	title="Urth — Tools and gazetteer"
	description="Tools and a gazetteer for the world of Urth, a TEP community."
	url="https://urth.tep.one/"
/>

<UrthHeader active="/" />

<main>
	<section class="masthead-plate">
		<div class="wrap plate-grid">
			<div class="plate-copy">
				<span class="small-caps">A TEP community · Tools &amp; gazetteer</span>
				<h1 class="wordmark">Urth</h1>
				<p class="standfirst">Tools for reading, exploring and finding a way into the world of Urth.</p>
				<p class="plate-body">
					Urth is a shared world built over two decades by writers, mapmakers, conlangers and
					players. This is a small set of public tools for finding your way around it — whether you
					want to read first, join a story as a character, or start a nation of your own.
				</p>
				<p class="plate-links">
					<a href="/passport">Take the Urth Passport</a>
					<span>·</span>
					<a href="/characters">Build a character</a>
					<span>·</span>
					<a href="/snapshot">Make a Snapshot card</a>
					<span>·</span>
					<a href="/snapshot/check">Check a TEPwiki page</a>
					<span>·</span>
					<a href="/founding-office">Sketch a nation</a>
					<span>·</span>
					<a href="https://atlas.urthmaps.com" target="_blank" rel="noopener">Open Urth Atlas ↗</a>
				</p>
			</div>

			<figure class="map-plate">
				<img src="/urth-map.jpg" alt="Political map of the world of Urth" />
				<figcaption>
					Political map of Urth. Source: <a href="https://urthmaps.com" target="_blank" rel="noopener">UrthMaps</a>
					/ Urth Cartography Department. For the current map and markers, use
					<a href="https://atlas.urthmaps.com" target="_blank" rel="noopener">Urth Atlas</a>.
				</figcaption>
			</figure>
		</div>
	</section>

	<hr class="rule" />

	<section class="contents">
		<div class="wrap contents-grid">
			<div class="main-col">
				<h2 class="section-title">Contents</h2>
				<ol class="toc">
					<li>
						<div class="toc-head">
							<h3><a href="/passport">Urth Passport</a></h3>
						</div>
						<p>
							A five-question starting sheet for new members. It suggests three places to read
							about and three roles to try. It runs in your browser; there is no signup, no nation
							to own and nothing to write.
						</p>
					</li>
					<li>
						<div class="toc-head">
							<h3><a href="/characters">Character Builder</a></h3>
						</div>
						<p>
							A fuller local character sheet built from the community’s forum form: identity,
							appearance, personality, gear, history and connections. Keep as many characters as
							you like, preview a clean sheet, copy it as Markdown or export JSON.
						</p>
					</li>
					<li>
						<div class="toc-head">
							<h3><a href="/snapshot">Urth Snapshot</a></h3>
						</div>
						<p>
							Make a small info card for a nation or territory, sized for a forum signature or a
							profile. Download the PNG straight from your browser.
						</p>
					</li>
					<li>
						<div class="toc-head">
							<h3><a href="/snapshot/check">Snapshot Check</a></h3>
						</div>
						<p>
							Paste a TEPwiki article link to read its infobox facts and run basic sanity checks on
							the numbers. Every result links back to the revision it came from.
						</p>
					</li>
					<li>
						<div class="toc-head">
							<h3><a href="/founding-office">Founding Office</a></h3>
						</div>
						<p>
							A worksheet for sketching a nation before making a claim: tentative map area,
							comparator nations drawn from public TEPwiki infoboxes, population and GDP
							sanity ranges, and a downloadable brief for the Cartographers. Claims remain with
							the Cartographers.
						</p>
					</li>
					<li>
						<div class="toc-head">
							<h3><a href="/chronicle">The Chronicle</a></h3>
						</div>
						<p>
							A growing timeline of foundings, unions, revolutions and transitions drawn from
							public TEPwiki pages. Filter it by era, nation or text; every entry links to the
							revision it came from.
						</p>
					</li>
					<li>
						<div class="toc-head">
							<h3><a href="/conlang-forge">Conlang Forge</a></h3>
						</div>
						<p>
							A language workbench: set out sounds and spelling, keep a dictionary of words and
							meanings, record grammar notes and forge names from your own rules. Start blank or
							from the source-backed Packilvanian starter; work saves in your browser and exports
							as JSON, CSV or Markdown.
						</p>
					</li>
				</ol>
			</div>

			<aside class="margin-col" aria-label="Notes">
				<div class="margin-note">
					<h3>New here?</h3>
					<p>
						You do not need a nation to start. <a href="/passport">Urth Passport</a> points to
						places to read and roles like traveller, merchant, reporter or scholar.
					</p>
				</div>
				<div class="margin-note">
					<h3>What this is not</h3>
					<p>
						Not an official map, not TEPwiki, and not a ruling on canon. Snapshot cards are generated
						from public TEPwiki infoboxes; Snapshot Check flags numbers that look inconsistent.
					</p>
				</div>
				<div class="margin-note">
					<h3>Sources</h3>
					<p>
						Public TEPwiki pages and Urth Atlas / UrthMaps only. No Discord messages, no forum
						roleplay prose, no private drafts.
					</p>
				</div>
			</aside>
		</div>
	</section>

	<hr class="rule" />

	<section class="notes-band">
		<div class="wrap notes-grid">
			<div>
				<h2 class="section-title">Notes on this edition</h2>
				<ul class="plain-list">
					<li>
						<strong>No AI model runs in the public tools.</strong> Passport matching, card drawing,
						Snapshot Check, the Chronicle, the founding worksheet, the language workbench, the
						character builder and name generation are plain deterministic code. An optional
						model-assisted helper exists only backstage for maintainers and is never published
						automatically.
					</li>
					<li>
						<strong>Your work stays in your browser.</strong> Character sheets and language
						projects save in a local IndexedDB vault, with a localStorage fallback. They are not
						uploaded, scored or shared with anyone unless a verified member chooses
						<strong>Urth Courier</strong>, which encrypts a folio and saves it to the community
						GitHub archive; no personal GitHub account is needed. Export a <strong>Urth Folio</strong>
						for a durable, publishable copy or a forum-DM restore code.
					</li>
					<li>
						<strong>Snapshot Check flags, it does not rewrite.</strong> It reads one public TEPwiki
						revision and checks the numbers. Nothing is auto-corrected, and fields with high or
						medium flags are left off Urth Snapshot cards.
					</li>
					<li>
						<strong>Urth is its own TEP community.</strong> It began in The East Pacific roleplay
						and grew into a separate world and subcommunity.
					</li>
				</ul>
			</div>
			<div class="colophon">
				<span class="small-caps">Colophon</span>
				<p>
					Built with SvelteKit and Cloudflare. Type: Climate Crisis, League Spartan and Sora;
					colours from the official TEP brand guide. The political map is from UrthMaps. All tools
					are public; no account is needed.
				</p>
				<p><a class="text-link" href="/how-it-works">How these tools work →</a></p>
			</div>
		</div>
	</section>
</main>

<SiteFooter />

<style>
	.masthead-plate {
		padding: 40px 0 40px;
	}

	@media (min-width: 900px) {
		.masthead-plate {
			padding: 56px 0 48px;
		}
	}

	.plate-grid {
		display: grid;
		gap: 30px;
		align-items: start;
	}

	@media (min-width: 920px) {
		.plate-grid {
			grid-template-columns: 0.9fr 1.1fr;
			gap: 46px;
		}
	}

	.wordmark {
		margin: 10px 0 10px;
		font-family: var(--font-accent);
		font-size: clamp(78px, 15vw, 136px);
		font-weight: 400;
		line-height: 0.78;
		letter-spacing: -0.005em;
		color: var(--ink);
	}

	.standfirst {
		max-width: 440px;
		margin: 18px 0 12px;
		font-family: var(--font-display);
		font-size: clamp(23px, 3.2vw, 30px);
		font-weight: 900;
		line-height: 1.03;
		letter-spacing: -0.02em;
	}

	.plate-body {
		max-width: 500px;
		color: var(--muted);
		font-size: 14px;
		line-height: 1.72;
	}

	.plate-links {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 8px;
		align-items: baseline;
		margin: 18px 0 0;
		font-size: 13px;
		font-weight: 600;
	}

	.plate-links a {
		color: var(--green);
		text-decoration: underline;
		text-underline-offset: 3px;
		text-decoration-color: rgba(26, 111, 52, 0.4);
	}

	.plate-links a:hover {
		text-decoration-color: currentColor;
	}

	.plate-links span {
		color: var(--line);
	}

	.map-plate {
		margin: 0;
	}

	.map-plate img {
		width: 100%;
		border: 1px solid var(--line);
		background: #fff;
	}

	.map-plate figcaption {
		margin-top: 7px;
		color: var(--muted);
		font-size: 10.5px;
		line-height: 1.55;
	}

	.map-plate figcaption a {
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.contents {
		padding: 34px 0 42px;
	}

	.contents-grid {
		display: grid;
		gap: 34px;
	}

	@media (min-width: 880px) {
		.contents-grid {
			grid-template-columns: minmax(0, 1fr) 260px;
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
		color: var(--muted);
		font-size: 12px;
		line-height: 1.65;
	}

	.margin-note a {
		color: var(--green);
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.notes-band {
		padding: 34px 0 44px;
	}

	.notes-grid {
		display: grid;
		gap: 28px;
	}

	@media (min-width: 840px) {
		.notes-grid {
			grid-template-columns: minmax(0, 1fr) 250px;
			gap: 52px;
			align-items: start;
		}
	}

	.notes-band .plain-list {
		margin-top: 12px;
	}

	.colophon {
		padding-left: 14px;
		border-left: 1px solid var(--line);
		color: var(--muted);
		font-size: 11.5px;
		line-height: 1.65;
	}

	.colophon p {
		margin: 7px 0 0;
	}

	.colophon .text-link {
		font-size: 12px;
	}
</style>
