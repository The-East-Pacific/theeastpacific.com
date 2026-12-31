<script lang="ts">
	import Seo from '../../../../packages/ui/src/components/Seo.svelte';
	import SiteFooter from '../../../../packages/ui/src/components/SiteFooter.svelte';
	import UrthHeader from '../lib/components/UrthHeader.svelte';
</script>

<Seo
	title="Urth — A TEP community"
	description="Urth is a shared world of maps, nations, languages and stories. Begin with Urth Tools, UrthMaps or UrthAtlas."
	url="https://urth.tep.one/"
/>

<UrthHeader active="/" />

<main>
	<section class="masthead-plate">
		<div class="wrap plate-grid">
			<div class="plate-copy">
				<span class="small-caps">A TEP community</span>
				<h1 class="wordmark">Urth</h1>
				<p class="standfirst">A shared world of maps, nations, languages and stories.</p>
				<p class="plate-body">
					Urth is a collaborative worldbuilding community that began inside The East Pacific roleplay
					and grew into its own setting and subcommunity. For over two decades, writers, mapmakers,
					conlangers and players have built its nations, histories and places together.
				</p>
				<p class="plate-links">
					<a href="/tools">Open Urth Tools →</a>
					<span>·</span>
					<a href="https://urthmaps.com" target="_blank" rel="noopener">UrthMaps ↗</a>
					<span>·</span>
					<a href="https://atlas.urthmaps.com" target="_blank" rel="noopener">UrthAtlas ↗</a>
				</p>
			</div>

			<figure class="map-plate">
				<img src="/urth-map.jpg" alt="Political map of the world of Urth" />
				<figcaption>
					Political map of Urth. Source: <a href="https://urthmaps.com" target="_blank" rel="noopener">UrthMaps</a>
					/ Urth Cartography Department. For the current map and markers, use
					<a href="https://atlas.urthmaps.com" target="_blank" rel="noopener">UrthAtlas</a>.
				</figcaption>
			</figure>
		</div>
	</section>

	<hr class="rule" />

	<section class="destinations">
		<div class="wrap">
			<span class="small-caps">Where to begin</span>
			<h2 class="section-title">Tools, maps and the atlas.</h2>
			<p class="destinations-intro">
				The public tools now have their own shelf under <strong>/tools</strong>. The maps and the live
				atlas stay with the Urth Cartography Department.
			</p>

			<div class="door-list">
				<article class="door">
					<div class="door-label">Tools</div>
					<div class="door-body">
						<h3><a href="/tools">Urth Tools</a></h3>
						<p>
							Passport, Character Builder, Urth Snapshot, Snapshot Check, Founding Office, The
							Chronicle and Conlang Forge — plus the notes on how they work. Public, account-free
							and mostly local-first.
						</p>
						<a class="text-link" href="/tools">Open the workbench →</a>
					</div>
				</article>

				<article class="door">
					<div class="door-label">Maps</div>
					<div class="door-body">
						<h3>
							<a href="https://urthmaps.com" target="_blank" rel="noopener">UrthMaps ↗</a>
						</h3>
						<p>
							The home of Urth’s maps and the Urth Cartography Department: political maps, regional
							sheets, map markers and the records behind them.
						</p>
						<a class="text-link" href="https://urthmaps.com" target="_blank" rel="noopener">
							Visit UrthMaps →
						</a>
					</div>
				</article>

				<article class="door">
					<div class="door-label">Atlas</div>
					<div class="door-body">
						<h3>
							<a href="https://atlas.urthmaps.com" target="_blank" rel="noopener">UrthAtlas ↗</a>
						</h3>
						<p>
							The live, searchable atlas: explore nations, cities and markers on the current map,
							and follow places into their TEPwiki pages.
						</p>
						<a class="text-link" href="https://atlas.urthmaps.com" target="_blank" rel="noopener">
							Open UrthAtlas →
						</a>
					</div>
				</article>
			</div>
		</div>
	</section>

	<hr class="rule" />

	<section class="notes-band">
		<div class="wrap notes-grid">
			<div>
				<h2 class="section-title">About this place</h2>
				<ul class="plain-list">
					<li>
						<strong>Urth is its own TEP community.</strong> It began in The East Pacific roleplay and
						grew into a separate world and subcommunity.
					</li>
					<li>
						<strong>Tools live under /tools.</strong> The public workbench is at
						<a class="text-link" href="/tools">urth.tep.one/tools</a>; new tools will be added there
						rather than scattered across the site.
					</li>
					<li>
						<strong>Public sources only.</strong> The tools read public TEPwiki pages and UrthMaps /
						UrthAtlas. No Discord messages, forum roleplay prose or private drafts.
					</li>
					<li>
						<strong>No AI model runs in the public tools.</strong> Passport matching, card drawing,
						checks, the Chronicle, the character builder, the language workbench and the community
						archive are deterministic code.
					</li>
				</ul>
			</div>
			<div class="colophon">
				<span class="small-caps">Colophon</span>
				<p>
					Built with SvelteKit and Cloudflare under TEP Digital. Type: Climate Crisis, League Spartan
					and Sora; colours from the official TEP brand guide. The political map is from UrthMaps.
				</p>
				<p><a class="text-link" href="/tools/how-it-works">How these tools work →</a></p>
				<p><a class="text-link" href="/tools">All tools →</a></p>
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
		margin: 0;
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

	.destinations {
		padding: 34px 0 38px;
	}

	.destinations .section-title {
		margin-top: 5px;
	}

	.destinations-intro {
		max-width: 650px;
		margin: 6px 0 0;
		color: var(--muted);
		font-size: 13.5px;
		line-height: 1.7;
	}

	.door-list {
		margin-top: 20px;
		border-top: 1px solid var(--ink);
	}

	.door {
		display: grid;
		grid-template-columns: 1fr;
		gap: 5px 24px;
		padding: 18px 0 20px;
		border-bottom: 1px solid var(--line);
	}

	@media (min-width: 760px) {
		.door {
			grid-template-columns: 110px minmax(0, 1fr);
		}
	}

	.door-label {
		color: var(--green);
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.1em;
		line-height: 1.7;
		text-transform: uppercase;
	}

	.door-body h3 {
		margin: 0 0 4px;
		font-family: var(--font-display);
		font-size: clamp(22px, 3vw, 27px);
		font-weight: 900;
		line-height: 1.04;
		letter-spacing: -0.02em;
	}

	.door-body h3 a {
		color: var(--ink);
		text-decoration: underline;
		text-decoration-color: rgba(40, 31, 36, 0.28);
		text-underline-offset: 4px;
	}

	.door-body h3 a:hover {
		color: var(--green);
		text-decoration-color: currentColor;
	}

	.door-body p {
		max-width: 640px;
		margin: 0 0 7px;
		color: var(--muted);
		font-size: 13px;
		line-height: 1.68;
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
