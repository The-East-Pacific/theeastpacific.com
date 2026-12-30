<script lang="ts">
	import Seo from '../../../../../packages/ui/src/components/Seo.svelte';
	import SiteFooter from '../../../../../packages/ui/src/components/SiteFooter.svelte';
	import UrthHeader from '../../lib/components/UrthHeader.svelte';

	const tools = [
		{
			id: 'passport',
			index: 'LIVE NOW',
			name: 'Urth Passport',
			badge: 'Live preview',
			badgeClass: 'badge-live',
			body: 'The first tool built for people who have no nation, no wiki page, and no idea where to begin. A two-minute quiz matches what someone enjoys to nations, regions and roles worth exploring — including roles that are not “found a nation.” No account, no signup, no writing, and it runs entirely in the browser.',
			status: 'Live in the preview. Start with the two-minute quiz.',
			href: '/passport',
			linkLabel: 'Take the Urth Passport'
		},
		{
			id: 'snapshot',
			index: 'PILOT',
			name: 'Urth Snapshot',
			badge: 'Pilot preview',
			badgeClass: 'badge-next',
			body: 'A source-linked reference for Urth’s nations and territories. The first pilot covers eight TEPwiki pages: Free Pax States, Packilvania, Great Morstaybishlia, Tarseen, Iseul, Hoopland, Kuter Kebir and East Gemica. Every value keeps its raw infobox text and revision link; arithmetic and format checks raise questions instead of changing data.',
			status: 'Pilot open for review. Values are not approved canon yet.',
			href: '/snapshot',
			linkLabel: 'Open the pilot preview'
		},
		{
			id: 'founding-office',
			index: 'LATER',
			name: 'Founding Office',
			badge: 'In design',
			badgeClass: 'badge-plan',
			body: 'A guided way to sketch a nation before committing to a claim: tentative map area, realistic population and economy ranges drawn from comparable Urth nations, a short brief on neighboring history, and a clean packet to bring to the Cartographers. Cartographers still make every claim decision.',
			status: 'In design. It will depend on Snapshot data and Urth Atlas links.'
		},
		{
			id: 'chronicle',
			index: 'LATER',
			name: 'The Chronicle',
			badge: 'In design',
			badgeClass: 'badge-plan',
			body: 'Twenty years of Urth history organized as a timeline you can explore by era, region, nation or person — with links back to the pages each event came from. Built for newcomers placing a story in context and for returning members catching up.',
			status: 'In design. Starts with major events, not every sentence on the wiki.'
		},
		{
			id: 'conlang-forge',
			index: 'LATER',
			name: 'Conlang Forge',
			badge: 'Exploring',
			badgeClass: 'badge-plan',
			body: 'Structured lexicons and naming tools for Urth’s languages, starting with what is already documented on TEPwiki. The aim is language support, not inventing canon: conlangers review every entry and naming rule.',
			status: 'Exploring. Likely the smallest, most specialist tool.'
		}
	];
</script>

<Seo
	title="How the tools work — Urth"
	description="How Urth’s community tools handle sources, review, privacy and AI — and what is being built next."
	url="https://urth.tep.one/how-it-works"
	noindex={true}
/>

<div class="private-ribbon">
	<span class="dot"></span>
	<span>Private preview · password-protected development build · nothing here is official canon</span>
</div>

<UrthHeader active="/how-it-works" />

<main>
	<section class="page-head">
		<div class="container">
			<span class="urth-kicker">How it works</span>
			<h1>Quiet tools,<br />built carefully.</h1>
			<p class="lede">
				Urth has twenty years of history, a working map, a detailed wiki and a community with good
				reason to be wary of AI. These tools are meant to be useful without asking for trust on faith:
				public sources, visible review, and a small enough footprint that you can check our work.
			</p>
			<div class="head-actions">
				<a class="btn btn-yellow btn-sm" href="/passport">Take the Urth Passport</a>
				<a class="btn btn-light btn-sm" href="/snapshot">Open the pilot preview</a>
			</div>
		</div>
	</section>

	<section class="section">
		<div class="container">
			<span class="urth-kicker">Ground rules</span>
			<h2 class="section-title">What every tool follows.</h2>
			<div class="rules">
				<article>
					<span class="rule-num">01</span>
					<h3>Public sources only</h3>
					<p>
						The pilot reads TEPwiki infoboxes. The next integration is Urth Atlas markers and
						coordinates. Nothing reads Discord messages, the Discord archive, forum roleplay prose,
						private drafts, or member DMs.
					</p>
				</article>
				<article>
					<span class="rule-num">02</span>
					<h3>No training on community content</h3>
					<p>
						If a model is used, it will be a self-hosted open-weight one, not an external AI provider.
						Community text is not used to train models. A live endpoint would run with zero data
						retention and no request-body logging.
					</p>
				</article>
				<article>
					<span class="rule-num">03</span>
					<h3>Flag, never silently rewrite</h3>
					<p>
						Arithmetic and format checks raise review questions. The raw wiki value stays visible and
						nothing is auto-corrected. Reviewer decisions are kept beside the source record, tied to the
						revision they checked.
					</p>
				</article>
				<article>
					<span class="rule-num">04</span>
					<h3>People own canon</h3>
					<p>
						Urth Snapshot is a reference, not an authority. Cartographers still decide claims, wiki
						staff and volunteers decide what is accurate, and no output is official canon because a
						tool produced it.
					</p>
				</article>
				<article>
					<span class="rule-num">05</span>
					<h3>No ghostwriting</h3>
					<p>
						These tools will not write roleplay posts, character voices, constitutions or history for
						members. They organize what the community already made and help people find their way into
						it.
					</p>
				</article>
				<article>
					<span class="rule-num">06</span>
					<h3>Works with the model switched off</h3>
					<p>
						Urth Passport and the Snapshot pilot are deterministic code and call no language model at
						all. The tools should remain useful even if every model-assisted feature is removed.
					</p>
				</article>
			</div>
		</div>
	</section>

	<section class="section status">
		<div class="container">
			<span class="urth-kicker">Status</span>
			<h2 class="section-title">What exists, and what comes next.</h2>
			<p class="section-lede">
				The newcomer on-ramp comes first: Urth Passport is live in the preview. Urth Snapshot is the
				source-linked data layer underneath the rest, and the nation-building and history tools wait
				until both are reviewed and useful.
			</p>
			<div class="status-list">
				{#each tools as tool}
					<article class="tool-row" id={tool.id}>
						<div class="tool-row-head">
							<div>
								<span class="tool-index">{tool.index}</span>
								<h3>{tool.name}</h3>
							</div>
							<span class="urth-badge {tool.badgeClass}">{tool.badge}</span>
						</div>
						<p>{tool.body}</p>
						<p class="tool-status">{tool.status}</p>
						{#if tool.href}
							<a class="urth-link" href={tool.href}>{tool.linkLabel} →</a>
						{/if}
					</article>
				{/each}
			</div>
		</div>
	</section>

	<section class="section ai-note">
		<div class="container ai-grid">
			<div>
				<span class="urth-kicker">About the AI question</span>
				<h2 class="section-title">Backstage, optional, boring.</h2>
			</div>
			<div class="ai-copy">
				<p>
					We are not going to pretend these tools are “AI-free” and then quietly put a chatbot in the
					corner. Nor are we going to make AI the point. The honest picture is this:
				</p>
				<ul>
					<li>
						<strong>The current Urth Snapshot pilot uses no model.</strong> It is a deterministic parser
						and a set of arithmetic checks. That is the baseline.
					</li>
					<li>
						<strong>A small self-hosted model may help later</strong> only with irregular wiki text that
						plain parsing cannot handle well. If that happens, its job will be extraction, not writing:
						it must return the exact source text for every value, the code checks that quote, and a
						volunteer approves the result before it is treated as reviewed.
					</li>
					<li>
						<strong>No model touches member writing or Discord data.</strong> Public TEPwiki text only,
						on infrastructure we control, with no training and no retention of request bodies.
					</li>
					<li>
						<strong>Community consent comes first.</strong> This is a private preview. Nothing is
						promoted as finished, and any model-assisted feature will be disclosed on this page and in
						the tool itself.
					</li>
				</ul>
			</div>
		</div>
	</section>

	<section class="section not-doing">
		<div class="container">
			<span class="urth-kicker">Scope</span>
			<h2 class="section-title">What we are not doing.</h2>
			<div class="not-grid">
				<div>
					<h3>No archive scraping</h3>
					<p>Urth Snapshot does not read the community Ledger, Discord channels, or forum roleplay threads.</p>
				</div>
				<div>
					<h3>No automatic canon</h3>
					<p>No tool edits TEPwiki, approves a map claim, or changes a nation’s wiki page.</p>
				</div>
				<div>
					<h3>No currency conversions</h3>
					<p>GDP and other figures stay in the unit reported on the page. No invented exchange rates.</p>
				</div>
				<div>
					<h3>No replacement for people</h3>
					<p>Cartographers, wiki staff, conlangers and volunteers remain the decision-makers.</p>
				</div>
			</div>
		</div>
	</section>

	<section class="closing">
		<div class="container closing-inner">
			<div>
				<span class="urth-kicker">Private preview</span>
				<h2 class="section-title">Here while it is being built.</h2>
				<p class="section-lede">
					This site is password-protected while the tools are in development. Pilot values are
					unreviewed. If you have a correction or a concern, tell a maintainer — that feedback is the
					point of opening it early.
				</p>
			</div>
			<div class="closing-actions">
				<a class="btn btn-yellow" href="/passport">Take the Urth Passport</a>
				<a class="btn btn-light" href="/snapshot">Open the pilot preview</a>
			</div>
		</div>
	</section>
</main>

<SiteFooter />

<style>
	.page-head {
		padding: 48px 0 36px;
		background:
			radial-gradient(700px 320px at 92% 0%, rgba(245, 228, 35, 0.24), transparent 65%),
			var(--paper);
	}

	h1 {
		margin: 14px 0 16px;
		font-family: var(--font-display);
		font-size: clamp(48px, 10vw, 88px);
		font-weight: 900;
		line-height: 0.86;
		letter-spacing: -0.04em;
	}

	.lede {
		max-width: 720px;
		color: var(--muted);
		font-size: 15px;
		line-height: 1.7;
	}

	.head-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 22px;
	}

	.section-title {
		margin: 10px 0 12px;
		font-family: var(--font-display);
		font-size: clamp(34px, 7vw, 54px);
		font-weight: 900;
		line-height: 0.94;
		letter-spacing: -0.035em;
	}

	.section-lede {
		max-width: 700px;
		color: var(--muted);
		font-size: 14.5px;
		line-height: 1.7;
	}

	.rules {
		display: grid;
		gap: 14px;
		margin-top: 28px;
	}

	@media (min-width: 840px) {
		.rules {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	.rules article {
		padding: 20px;
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		background: #fff;
	}

	.rule-num {
		font-family: var(--font-accent);
		font-size: 22px;
		color: var(--green);
		line-height: 0.9;
	}

	.rules h3 {
		margin: 12px 0 7px;
		font-family: var(--font-display);
		font-size: 24px;
		font-weight: 900;
		letter-spacing: -0.02em;
	}

	.rules p {
		color: var(--muted);
		font-size: 13px;
		line-height: 1.68;
	}

	.status {
		background: var(--soft);
	}

	.status-list {
		display: grid;
		gap: 14px;
		margin-top: 26px;
	}

	.tool-row {
		padding: 20px 22px 22px;
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		background: #fff;
	}

	.tool-row-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 10px;
	}

	.tool-index {
		display: block;
		margin-bottom: 3px;
		color: var(--muted);
		font-size: 9.5px;
		font-weight: 800;
		letter-spacing: 0.14em;
	}

	.tool-row h3 {
		margin: 0;
		font-family: var(--font-display);
		font-size: 30px;
		font-weight: 900;
		line-height: 0.95;
		letter-spacing: -0.025em;
	}

	.tool-row p {
		max-width: 820px;
		color: var(--muted);
		font-size: 13.5px;
		line-height: 1.7;
	}

	.tool-row .tool-status {
		margin: 8px 0 10px;
		color: var(--ink);
		font-size: 12px;
		font-weight: 600;
	}

	.ai-note {
		background: var(--ink);
		color: var(--paper);
	}

	.ai-note :global(.urth-kicker) {
		color: var(--yellow);
	}

	.ai-grid {
		display: grid;
		gap: 26px;
	}

	@media (min-width: 900px) {
		.ai-grid {
			grid-template-columns: 0.8fr 1.2fr;
			gap: 56px;
			align-items: start;
		}
	}

	.ai-copy p {
		margin: 0 0 14px;
		color: rgba(242, 242, 240, 0.78);
		font-size: 14px;
		line-height: 1.75;
	}

	.ai-copy ul {
		display: grid;
		gap: 11px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.ai-copy li {
		position: relative;
		padding-left: 16px;
		color: rgba(242, 242, 240, 0.7);
		font-size: 13px;
		line-height: 1.7;
	}

	.ai-copy li::before {
		content: '';
		position: absolute;
		left: 0;
		top: 0.7em;
		width: 5px;
		height: 5px;
		border-radius: 50%;
		background: var(--yellow);
	}

	.ai-copy strong {
		color: var(--paper);
	}

	.not-grid {
		display: grid;
		gap: 18px 28px;
		margin-top: 26px;
	}

	@media (min-width: 840px) {
		.not-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	.not-grid div {
		padding-top: 14px;
		border-top: 2px solid var(--line);
	}

	.not-grid h3 {
		margin: 0 0 5px;
		font-family: var(--font-display);
		font-size: 22px;
		font-weight: 900;
		letter-spacing: -0.02em;
	}

	.not-grid p {
		color: var(--muted);
		font-size: 13px;
		line-height: 1.65;
	}

	.closing {
		padding: 52px 0 60px;
		background:
			radial-gradient(650px 300px at 90% 50%, rgba(245, 228, 35, 0.28), transparent 70%),
			var(--green);
		color: var(--paper);
	}

	@media (min-width: 900px) {
		.closing {
			padding: 68px 0 76px;
		}
	}

	.closing :global(.urth-kicker) {
		color: var(--yellow);
	}

	.closing .section-title {
		color: var(--paper);
	}

	.closing .section-lede {
		color: rgba(242, 242, 240, 0.82);
	}

	.closing-inner {
		display: flex;
		flex-direction: column;
		gap: 22px;
	}

	@media (min-width: 900px) {
		.closing-inner {
			flex-direction: row;
			align-items: flex-end;
			justify-content: space-between;
			gap: 48px;
		}
	}

	.closing-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 9px;
		flex: 0 0 auto;
	}

	.closing-actions .btn-light {
		background: transparent;
		color: var(--paper);
		border-color: rgba(242, 242, 240, 0.35);
	}

	.closing-actions .btn-light:hover {
		border-color: var(--paper);
	}
</style>
