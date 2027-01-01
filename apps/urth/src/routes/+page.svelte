<script lang="ts">
	import Seo from '../../../../packages/ui/src/components/Seo.svelte';
	import SiteFooter from '../../../../packages/ui/src/components/SiteFooter.svelte';
	import { discordUrl } from '../../../../packages/ui/src/nav';
	import UrthHeader from '../lib/components/UrthHeader.svelte';
</script>

<Seo
	title="Urth — A TEP community"
	description="Urth is the third planet of the Teplar System: a shared world of maps, nations, languages and stories. Begin with Urth Tools, UrthMaps, UrthAtlas or TEPwiki."
	url="https://urth.tep.one/"
/>

<UrthHeader active="/" />

<main>
	<section class="masthead-plate">
		<div class="wrap plate-grid">
			<div class="plate-copy">
				<span class="small-caps">A TEP community · The world of Urth</span>
				<h1 class="wordmark">Urth</h1>
				<p class="standfirst">The third planet of the Teplar System, and the setting of a shared worldbuilding community.</p>
				<p class="plate-body">
					Urth began in The East Pacific roleplay and grew into its own setting and subcommunity.
					Writers, mapmakers, conlangers and players have built its nations, languages, histories
					and places together.
				</p>
				<p class="plate-links">
					<a href="/tools">Urth Tools →</a>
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

	<section class="routes">
		<div class="wrap">
			<span class="small-caps">Where to go</span>
			<h2 class="section-title">Tools, maps, the atlas and the record.</h2>

			<div class="route-list">
				<article class="route">
					<div class="route-label">Tools</div>
					<div class="route-body">
						<h3><a href="/tools">Urth Tools</a></h3>
						<p>
							Passport, Character Builder, Urth Snapshot, Snapshot Check, Founding Office, Neighbors,
							The Chronicle and Conlang Forge, with notes on how they work.
						</p>
						<a class="text-link" href="/tools">Open Urth Tools →</a>
					</div>
				</article>

				<article class="route">
					<div class="route-label">Maps</div>
					<div class="route-body">
						<h3>
							<a href="https://urthmaps.com" target="_blank" rel="noopener">UrthMaps ↗</a>
						</h3>
						<p>
							Maps of Urth from the Urth Cartography Department: political maps, regional sheets
							and markers.
						</p>
						<a class="text-link" href="https://urthmaps.com" target="_blank" rel="noopener">
							Open UrthMaps →
						</a>
					</div>
				</article>

				<article class="route">
					<div class="route-label">Atlas</div>
					<div class="route-body">
						<h3>
							<a href="https://atlas.urthmaps.com" target="_blank" rel="noopener">UrthAtlas ↗</a>
						</h3>
						<p>
							The searchable atlas of the current map, with links to TEPwiki pages.
						</p>
						<a class="text-link" href="https://atlas.urthmaps.com" target="_blank" rel="noopener">
							Open UrthAtlas →
						</a>
					</div>
				</article>

				<article class="route">
					<div class="route-label">Wiki</div>
					<div class="route-body">
						<h3><a href="https://tep.wiki/wiki/Main_Page" target="_blank" rel="noopener">TEPwiki ↗</a></h3>
						<p>
							The Urth encyclopedia: nations, continents, species, languages, religions,
							characters and history, maintained by the community.
						</p>
						<a class="text-link" href="https://tep.wiki/wiki/Urth" target="_blank" rel="noopener">
							Read about Urth on TEPwiki →
						</a>
					</div>
				</article>

				<article class="route">
					<div class="route-label">Forum</div>
					<div class="route-body">
						<h3>
							<a href="https://forum.theeastpacific.com/c/urth/16" target="_blank" rel="noopener">
								TEP Forum · Urth ↗
							</a>
						</h3>
						<p>
							Roleplaying, nation registration, guides and out-of-character discussion for Urth
							on the TEP forum.
						</p>
						<a class="text-link" href="https://forum.theeastpacific.com/c/urth/16" target="_blank" rel="noopener">
							Visit the Urth forum →
						</a>
					</div>
				</article>

				<article class="route">
					<div class="route-label">Chat</div>
					<div class="route-body">
						<h3><a href={discordUrl}>TEP Discord</a></h3>
						<p>
							The community’s chat server for Urth and the rest of The East Pacific.
						</p>
						<a class="text-link" href={discordUrl}>Join the Discord</a>
					</div>
				</article>
			</div>
		</div>
	</section>

	<hr class="rule" />

	<section class="world">
		<div class="wrap world-grid">
			<div class="world-copy">
				<span class="small-caps">The world</span>
				<h2 class="section-title">Urth at a glance</h2>
				<p>
					Urth is the third planet of the Teplar System, in orbit of the star Tep in the Sombrero
					Galaxy. It has one natural satellite, <strong>Olune</strong>, and is the only body known to
					host intelligent life.
				</p>
				<p>
					The name <em>Urth</em> comes from the Impelanzan word <em>Urtia</em>, “the place where life
					grows”. It was adopted into Staynish in the 1st–2nd centuries CE.
				</p>
				<p>
					Sentient species include Humans, Aurians, Elves, Dwarves, Felines, Nekomimi, Lupines,
					Lutrynes, Ursines and Vulpines.
				</p>
				<p>
					The five oceans are the Pacific, Concordian, Packilvanian, Sempiternic and Rotantic
					oceans.
				</p>
				<p class="world-source">
					World facts from the public
					<a class="text-link" href="https://tep.wiki/wiki/Urth" target="_blank" rel="noopener">
						TEPwiki Urth article, revision 78941 ↗
					</a>. See also <a class="text-link" href="https://tep.wiki/wiki/Species" target="_blank" rel="noopener">Species ↗</a>.
				</p>
			</div>

			<div class="continents">
				<h2 class="section-title">Seven continents</h2>
				<ul class="continent-list">
					<li>
						<a href="https://tep.wiki/wiki/Aurora" target="_blank" rel="noopener">Aurora ↗</a>
						<span>Southern eastern hemisphere; home of the United Nations of the Auroran Continent.</span>
					</li>
					<li>
						<a href="https://tep.wiki/wiki/Arcturia" target="_blank" rel="noopener">Arcturia ↗</a>
						<span>West of Aurora and south of Yasteria.</span>
					</li>
					<li>
						<a href="https://tep.wiki/wiki/Concord" target="_blank" rel="noopener">Concord ↗</a>
						<span>West of Yasteria and northwest of Arcturia; largely taken up by South Hills.</span>
					</li>
					<li>
						<a href="https://tep.wiki/wiki/Gondwana" target="_blank" rel="noopener">Gondwana ↗</a>
						<span>Southern western hemisphere; rainforest and the home of the Feline species.</span>
					</li>
					<li>
						<a href="https://tep.wiki/wiki/Novaris" target="_blank" rel="noopener">Novaris ↗</a>
						<span>Northern western hemisphere; home of the League of Novaris.</span>
					</li>
					<li>
						<a href="https://tep.wiki/wiki/Sempiterna" target="_blank" rel="noopener">Sempiterna ↗</a>
						<span>Ice-covered continent with no permanent sentient inhabitants and no sovereign claims.</span>
					</li>
					<li>
						<a href="https://tep.wiki/wiki/Yasteria" target="_blank" rel="noopener">Yasteria ↗</a>
						<span>Largest continent by land area; includes Yasteria Major, Minor, Southeast Yasteria, Borea and Itur.</span>
					</li>
				</ul>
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
						<strong>Tools are at /tools.</strong> The public tools are collected at
						<a class="text-link" href="/tools">urth.tep.one/tools</a>.
					</li>
					<li>
						<strong>Public sources only.</strong> The tools read public TEPwiki pages and UrthMaps /
						UrthAtlas. No Discord messages, forum roleplay prose or private drafts.
					</li>
				</ul>
			</div>
			<div class="colophon">
				<span class="small-caps">More</span>
				<p><a class="text-link" href="/tools/how-it-works">How these tools work →</a></p>
				<p><a class="text-link" href="/tools">All tools →</a></p>
				<p><a class="text-link" href="https://tep.wiki/wiki/Urth" target="_blank" rel="noopener">Urth on TEPwiki ↗</a></p>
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
		max-width: 460px;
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

	.routes {
		padding: 34px 0 38px;
	}

	.routes .section-title {
		margin-top: 5px;
	}

	.route-list {
		margin-top: 20px;
		border-top: 1px solid var(--ink);
	}

	.route {
		display: grid;
		grid-template-columns: 1fr;
		gap: 5px 24px;
		padding: 17px 0 18px;
		border-bottom: 1px solid var(--line);
	}

	@media (min-width: 760px) {
		.route {
			grid-template-columns: 110px minmax(0, 1fr);
		}
	}

	.route-label {
		color: var(--green);
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.1em;
		line-height: 1.7;
		text-transform: uppercase;
	}

	.route-body h3 {
		margin: 0 0 4px;
		font-family: var(--font-display);
		font-size: clamp(22px, 3vw, 27px);
		font-weight: 900;
		line-height: 1.04;
		letter-spacing: -0.02em;
	}

	.route-body h3 a {
		color: var(--ink);
		text-decoration: underline;
		text-decoration-color: rgba(40, 31, 36, 0.28);
		text-underline-offset: 4px;
	}

	.route-body h3 a:hover {
		color: var(--green);
		text-decoration-color: currentColor;
	}

	.route-body p {
		max-width: 640px;
		margin: 0 0 7px;
		color: var(--muted);
		font-size: 13px;
		line-height: 1.68;
	}

	.world {
		padding: 34px 0 40px;
	}

	.world-grid {
		display: grid;
		gap: 30px;
	}

	@media (min-width: 880px) {
		.world-grid {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
			gap: 58px;
			align-items: start;
		}
	}

	.world-copy .section-title,
	.continents .section-title {
		margin-top: 5px;
	}

	.world-copy p {
		margin: 0 0 10px;
		color: var(--muted);
		font-size: 13.5px;
		line-height: 1.72;
	}

	.world-copy strong {
		color: var(--ink);
	}

	.world-copy .world-source {
		margin-top: 14px;
		padding-top: 10px;
		border-top: 1px solid var(--line);
		font-size: 11px;
		line-height: 1.6;
	}

	.continent-list {
		margin: 14px 0 0;
		padding: 0;
		list-style: none;
		border-top: 1px solid var(--ink);
	}

	.continent-list li {
		display: grid;
		grid-template-columns: 1fr;
		gap: 2px 18px;
		padding: 9px 0 10px;
		border-bottom: 1px solid var(--line);
		font-size: 12.5px;
		line-height: 1.55;
	}

	@media (min-width: 600px) {
		.continent-list li {
			grid-template-columns: 105px minmax(0, 1fr);
		}
	}

	.continent-list a {
		color: var(--ink);
		font-family: var(--font-display);
		font-size: 17px;
		font-weight: 900;
		line-height: 1.1;
		letter-spacing: -0.01em;
		text-decoration: underline;
		text-decoration-color: rgba(40, 31, 36, 0.25);
		text-underline-offset: 3px;
	}

	.continent-list a:hover {
		color: var(--green);
		text-decoration-color: currentColor;
	}

	.continent-list span {
		color: var(--muted);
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
