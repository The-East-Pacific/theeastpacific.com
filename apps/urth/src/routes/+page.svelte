<script lang="ts">
	import Seo from '../../../../packages/ui/src/components/Seo.svelte';
	import SiteFooter from '../../../../packages/ui/src/components/SiteFooter.svelte';
	import UrthHeader from '../lib/components/UrthHeader.svelte';
	import snapshotJson from '../lib/data/snapshot.json';
	import type { SnapshotData } from '../lib/snapshot';

	const snapshot = snapshotJson as unknown as SnapshotData;

	type Tool = {
		name: string;
		kicker: string;
		badge: string;
		badgeClass: string;
		summary: string;
		detail: string;
		href?: string;
		external?: boolean;
		action?: string;
		featured?: boolean;
	};

	const tools: Tool[] = [
		{
			name: 'Urth Passport',
			kicker: 'For newcomers',
			badge: 'Live preview',
			badgeClass: 'badge-live',
			summary: 'Find your place in Urth in about two minutes.',
			detail:
				'Five quick choices match what you enjoy to three places and three roles worth exploring. No account, no nation, no wiki editing — and you do not have to arrive as a ruler.',
			href: '/passport',
			featured: true,
			action: 'Take the Urth Passport'
		},
		{
			name: 'Urth Snapshot',
			kicker: 'Pilot preview',
			badge: 'Open pilot',
			badgeClass: 'badge-live',
			summary: 'A source-linked view of Urth’s nations and territories.',
			detail: `Our first working tool. It reads public TEPwiki infoboxes, separates facts from review questions, and links every value back to its revision. Currently a ${snapshot.summary.entity_count}-page pilot, still under review.`,
			href: '/snapshot',
			action: 'Open the pilot preview'
		},
		{
			name: 'Founding Office',
			kicker: 'For nation builders',
			badge: 'In design',
			badgeClass: 'badge-plan',
			summary: 'Sketch a nation before you claim one.',
			detail:
				'Pick a tentative corner of the map, see realistic population and economy ranges drawn from comparable Urth nations, and prepare a clean packet for the Cartographers.',
			href: '/how-it-works#founding-office',
			action: 'See where it fits'
		},
		{
			name: 'The Chronicle',
			kicker: 'For history readers',
			badge: 'In design',
			badgeClass: 'badge-plan',
			summary: 'Twenty years of Urth history as a timeline you can explore.',
			detail:
				'Browse by era, region, nation or person — and see what was happening around the world when your story begins.',
			href: '/how-it-works#chronicle',
			action: 'See where it fits'
		},
		{
			name: 'Conlang Forge',
			kicker: 'For language lovers',
			badge: 'Exploring',
			badgeClass: 'badge-plan',
			summary: 'Lexicons and naming tools for Urth’s languages.',
			detail:
				'Structured word lists and phonotactic name suggestions built from the languages already documented on TEPwiki — never invented canon.',
			href: '/how-it-works#conlang-forge',
			action: 'See where it fits'
		}
	];

	const steps = [
		{
			num: '01',
			title: 'Find your corner',
			body: 'Urth Passport asks what you enjoy — politics, trade, court intrigue, exploration, a quiet character scene — and points you to three places and three roles worth a look. No signup. No nation required.',
			tag: 'Start here',
			badgeClass: 'badge-next',
			href: '/passport',
			linkLabel: 'Take the two-minute quiz'
		},
		{
			num: '02',
			title: 'Meet the world',
			body: 'Browse Urth Snapshot’s pilot profiles to see who is who, what is known, and what still needs a volunteer’s eyes. Every fact links back to its TEPwiki source.',
			tag: 'Pilot open',
			badgeClass: 'badge-live',
			href: '/snapshot',
			linkLabel: 'Open the pilot preview'
		},
		{
			num: '03',
			title: 'Step onto the map',
			body: 'Open Urth Atlas to explore the political map, terrain, cities and measurements. When you are ready, the forum and Discord are there — at your pace, not as a prerequisite.',
			tag: 'Open now',
			badgeClass: 'badge-plan',
			href: 'https://atlas.urthmaps.com/',
			external: true,
			linkLabel: 'Open Urth Atlas'
		}
	];
</script>

<Seo
	title="Urth — Find your place in the world"
	description="Tools for exploring, building and joining the world of Urth, a TEP community."
	url="https://urth.tep.one/"
	noindex={true}
/>

<div class="private-ribbon">
	<span class="dot"></span>
	<span>Private preview · password-protected development build · nothing here is official canon</span>
</div>

<UrthHeader active="/" />

<main>
	<section class="hero">
		<div class="container hero-grid">
			<div class="hero-copy">
				<span class="urth-kicker">World of Urth · A TEP community</span>
				<h1>Find your place<br />in Urth.</h1>
				<p class="hero-lede">
					Urth is a shared world twenty years in the making. These tools help you explore it, build in
					it, and join the story — without needing to know where to start.
				</p>
				<div class="hero-actions">
					<a class="btn btn-yellow" href="/passport">Take the Urth Passport</a>
					<a class="btn btn-light" href="/snapshot">Explore the pilot preview</a>
				</div>
				<p class="hero-note">
					Two minutes, no signup, no nation required. Or read
					<a class="urth-link" href="/how-it-works">how the tools work</a>.
				</p>
			</div>

			<aside class="hero-card" aria-label="Private preview summary">
				<div class="hero-card-top">
					<span class="urth-badge badge-private">Private preview</span>
					<img src="/icons/urth-icon.png" alt="" class="hero-icon" />
				</div>
				<h2>A world, not a wiki dump.</h2>
				<p>
					Start with what fits you. You do not need to own a nation, finish a wiki page, or read twenty
					years of history first.
				</p>
				<ul>
					<li><strong>No Discord archive.</strong> Tools read public TEPwiki and Atlas data only.</li>
					<li><strong>No training.</strong> Nothing here is used to train a model.</li>
					<li><strong>People decide.</strong> Every fact is sourced, and volunteers review before anything is canon.</li>
				</ul>
				<div class="hero-card-foot">
					<span><strong>8</strong> pilot pages</span>
					<span><strong>0</strong> AI models used in the pilot build</span>
				</div>
			</aside>
		</div>
	</section>

	<section class="section start">
		<div class="container">
			<span class="urth-kicker">New to Urth?</span>
			<h2 class="section-title">You don’t need a nation yet.</h2>
			<p class="section-lede">
				Most roleplay gatekeeping is really just a long list of things to learn before the fun starts.
				We are trying to flip that: something useful first, community later.
			</p>
			<div class="steps">
				{#each steps as step}
					<article class="step">
						<div class="step-top">
							<span class="step-num">{step.num}</span>
							<span class="urth-badge {step.badgeClass}">{step.tag}</span>
						</div>
						<h3>{step.title}</h3>
						<p>{step.body}</p>
						<a
							class="step-link"
							href={step.href}
							target={step.external ? '_blank' : undefined}
							rel={step.external ? 'noopener' : undefined}
						>
							{step.linkLabel} <span aria-hidden="true">→</span>
						</a>
					</article>
				{/each}
			</div>
		</div>
	</section>

	<section class="section toolkit" id="toolkit">
		<div class="container">
			<span class="urth-kicker">The toolkit</span>
			<h2 class="section-title">Built around the world you already have.</h2>
			<p class="section-lede">
				One shared dataset behind several focused tools. No open-ended chatbot, no ghostwritten posts —
				just useful things to do with Urth’s maps, nations, history and languages.
			</p>

			<div class="tool-grid">
				{#each tools as tool}
					<article class:featured={tool.featured} class="tool-card">
						<div class="tool-head">
							<div>
								<span class="tool-kicker">{tool.kicker}</span>
								<h3>{tool.name}</h3>
							</div>
							<span class="urth-badge {tool.badgeClass}">{tool.badge}</span>
						</div>
						<p class="tool-summary">{tool.summary}</p>
						<p class="tool-detail">{tool.detail}</p>
						{#if tool.href}
							<a class="tool-action" href={tool.href} target={tool.external ? '_blank' : undefined} rel={tool.external ? 'noopener' : undefined}>
								{tool.action} <span aria-hidden="true">→</span>
							</a>
						{:else}
							<span class="tool-action muted">{tool.action}</span>
						{/if}
					</article>
				{/each}
			</div>
		</div>
	</section>

	<section class="section trust">
		<div class="container trust-grid">
			<div>
				<span class="urth-kicker">Trust by design</span>
				<h2 class="section-title">Quiet, careful, accountable.</h2>
				<p class="section-lede">
					This is a community that has reason to be wary of AI. So the tools are built so you do not
					have to take anyone’s word for it.
				</p>
			</div>
			<div class="trust-points">
				<div class="trust-point">
					<span class="tp-icon">01</span>
					<div>
						<h3>Public sources only</h3>
						<p>TEPwiki and Urth Atlas. Never Discord messages, forum roleplay prose, or private drafts.</p>
					</div>
				</div>
				<div class="trust-point">
					<span class="tp-icon">02</span>
					<div>
						<h3>No model in the pilot build</h3>
						<p>The first Snapshot preview is deterministic parsing and arithmetic. No language model was called.</p>
					</div>
				</div>
				<div class="trust-point">
					<span class="tp-icon">03</span>
					<div>
						<h3>Flag, don’t rewrite</h3>
						<p>Checks raise review questions. Source values are kept; corrections are recorded, never silently applied.</p>
					</div>
				</div>
				<div class="trust-point">
					<span class="tp-icon">04</span>
					<div>
						<h3>Volunteers decide</h3>
						<p>Nothing is approved canon until a person checks it against its linked wiki revision.</p>
					</div>
				</div>
			</div>
		</div>
	</section>

	<section class="closing">
		<div class="container closing-inner">
			<div>
				<span class="urth-kicker">Start here</span>
				<h2 class="section-title">Not sure where you fit? That’s what the Passport is for.</h2>
				<p class="section-lede">
					Five quick choices, three places, three roles — no signup and nothing to write. Or read how
					the tools are meant to work and why they are built carefully.
				</p>
			</div>
			<div class="closing-actions">
				<a class="btn btn-yellow" href="/passport">Take the Urth Passport</a>
				<a class="btn btn-dark" href="/how-it-works">How the tools work</a>
			</div>
		</div>
	</section>
</main>

<SiteFooter />

<style>
	.hero {
		position: relative;
		padding: 58px 0 52px;
		background:
			radial-gradient(900px 420px at 92% 8%, rgba(245, 228, 35, 0.24), transparent 65%),
			radial-gradient(700px 380px at 4% 90%, rgba(110, 167, 161, 0.18), transparent 70%),
			var(--paper);
		overflow: hidden;
	}

	@media (min-width: 900px) {
		.hero {
			padding: 88px 0 76px;
		}
	}

	.hero-grid {
		display: grid;
		gap: 36px;
		align-items: center;
	}

	@media (min-width: 980px) {
		.hero-grid {
			grid-template-columns: 1.15fr 0.85fr;
			gap: 56px;
		}
	}

	h1 {
		margin: 16px 0 18px;
		font-family: var(--font-display);
		font-size: clamp(58px, 15vw, 110px);
		font-weight: 900;
		line-height: 0.84;
		letter-spacing: -0.045em;
	}

	@media (min-width: 980px) {
		h1 {
			font-size: clamp(76px, 10vw, 116px);
		}
	}

	.hero-lede {
		max-width: 560px;
		color: var(--muted);
		font-size: 16px;
		line-height: 1.7;
	}

	@media (min-width: 900px) {
		.hero-lede {
			font-size: 17px;
		}
	}

	.hero-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin: 26px 0 16px;
	}

	.hero-note {
		font-size: 12.5px;
		color: var(--muted);
	}

	.hero-card {
		position: relative;
		padding: 24px;
		border-radius: var(--radius-xl);
		background: var(--ink);
		color: var(--paper);
		box-shadow: 0 26px 60px -32px rgba(40, 31, 36, 0.55);
		overflow: hidden;
	}

	.hero-card::after {
		content: '';
		position: absolute;
		right: -70px;
		bottom: -90px;
		width: 230px;
		height: 230px;
		border-radius: 50%;
		border: 30px solid rgba(245, 228, 35, 0.12);
		pointer-events: none;
	}

	.hero-card-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 22px;
	}

	.hero-card .badge-private {
		background: rgba(255, 255, 255, 0.12);
		color: var(--paper);
	}

	.hero-icon {
		width: 46px;
		height: 46px;
		border-radius: 50%;
		object-fit: cover;
		border: 2px solid rgba(255, 255, 255, 0.25);
	}

	.hero-card h2 {
		font-family: var(--font-display);
		font-size: clamp(28px, 5vw, 38px);
		font-weight: 900;
		line-height: 0.95;
		letter-spacing: -0.03em;
	}

	.hero-card p {
		margin: 12px 0 0;
		font-size: 13.5px;
		line-height: 1.65;
		color: rgba(242, 242, 240, 0.76);
	}

	.hero-card ul {
		display: grid;
		gap: 8px;
		margin: 18px 0 22px;
		padding: 0;
		list-style: none;
		font-size: 12.5px;
		line-height: 1.5;
		color: rgba(242, 242, 240, 0.78);
	}

	.hero-card li {
		position: relative;
		padding-left: 16px;
	}

	.hero-card li::before {
		content: '';
		position: absolute;
		left: 0;
		top: 0.55em;
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--yellow);
	}

	.hero-card li strong {
		color: var(--paper);
	}

	.hero-card-foot {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 18px;
		padding-top: 16px;
		border-top: 1px solid rgba(255, 255, 255, 0.14);
		font-size: 11.5px;
		color: rgba(242, 242, 240, 0.62);
	}

	.hero-card-foot strong {
		color: var(--yellow);
		font-family: var(--font-display);
		font-size: 19px;
		font-weight: 900;
		margin-right: 2px;
	}

	.section-title {
		margin: 10px 0 10px;
		font-family: var(--font-display);
		font-size: clamp(34px, 7vw, 54px);
		font-weight: 900;
		line-height: 0.94;
		letter-spacing: -0.035em;
	}

	.section-lede {
		max-width: 680px;
		color: var(--muted);
		font-size: 15px;
		line-height: 1.7;
	}

	.steps {
		display: grid;
		gap: 14px;
		margin-top: 30px;
	}

	@media (min-width: 860px) {
		.steps {
			grid-template-columns: repeat(3, 1fr);
		}
	}

	.step {
		display: flex;
		flex-direction: column;
		padding: 22px 20px 24px;
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		background: #fff;
	}

	.step-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		margin-bottom: 26px;
	}

	.step-num {
		font-family: var(--font-accent);
		font-size: 28px;
		line-height: 0.8;
		color: var(--green);
	}

	.step h3 {
		margin: 0 0 8px;
		font-family: var(--font-display);
		font-size: 25px;
		font-weight: 900;
		letter-spacing: -0.02em;
	}

	.step p {
		color: var(--muted);
		font-size: 13px;
		line-height: 1.65;
	}

	.step-link {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		margin-top: 14px;
		color: var(--green);
		font-size: 12px;
		font-weight: 800;
	}

	.step-link:hover {
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.toolkit {
		background: var(--soft);
	}

	.tool-grid {
		display: grid;
		gap: 14px;
		margin-top: 30px;
	}

	@media (min-width: 820px) {
		.tool-grid {
			grid-template-columns: repeat(2, 1fr);
		}

		.tool-card.featured {
			grid-column: span 2;
		}
	}

	.tool-card {
		display: flex;
		flex-direction: column;
		padding: 22px 22px 20px;
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		background: #fff;
	}

	.tool-card.featured {
		background:
			linear-gradient(115deg, rgba(245, 228, 35, 0.2), transparent 55%),
			var(--green);
		border-color: var(--green);
		color: var(--paper);
	}

	.tool-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 12px;
	}

	.tool-kicker {
		display: block;
		margin-bottom: 4px;
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--muted);
	}

	.tool-card.featured .tool-kicker {
		color: rgba(242, 242, 240, 0.68);
	}

	.tool-card h3 {
		margin: 0;
		font-family: var(--font-display);
		font-size: clamp(26px, 4vw, 34px);
		font-weight: 900;
		line-height: 0.95;
		letter-spacing: -0.03em;
	}

	.tool-summary {
		margin: 14px 0 8px;
		font-size: 14.5px;
		font-weight: 600;
		line-height: 1.45;
	}

	.tool-detail {
		flex: 1;
		color: var(--muted);
		font-size: 13px;
		line-height: 1.65;
	}

	.tool-card.featured .tool-detail {
		max-width: 700px;
		color: rgba(242, 242, 240, 0.78);
	}

	.tool-action {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		margin-top: 18px;
		font-size: 12.5px;
		font-weight: 800;
		letter-spacing: 0.01em;
		color: var(--green);
	}

	.tool-action:hover {
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.tool-card.featured .tool-action {
		color: var(--yellow);
	}

	.tool-action.muted {
		color: var(--muted);
		font-weight: 600;
	}

	.tool-card.featured .tool-action.muted {
		color: rgba(242, 242, 240, 0.72);
	}

	.trust {
		background: var(--ink);
		color: var(--paper);
	}

	.trust :global(.urth-kicker) {
		color: var(--yellow);
	}

	.trust .section-lede {
		color: rgba(242, 242, 240, 0.68);
	}

	.trust-grid {
		display: grid;
		gap: 30px;
	}

	@media (min-width: 900px) {
		.trust-grid {
			grid-template-columns: 0.9fr 1.1fr;
			gap: 56px;
			align-items: start;
		}
	}

	.trust-points {
		display: grid;
		gap: 20px;
	}

	.trust-point {
		display: flex;
		gap: 14px;
		padding-bottom: 18px;
		border-bottom: 1px solid rgba(255, 255, 255, 0.12);
	}

	.trust-point:last-child {
		border-bottom: 0;
		padding-bottom: 0;
	}

	.tp-icon {
		display: grid;
		place-items: center;
		flex: 0 0 auto;
		width: 32px;
		height: 32px;
		border-radius: 50%;
		background: rgba(245, 228, 35, 0.14);
		color: var(--yellow);
		font-family: var(--font-accent);
		font-size: 13px;
	}

	.trust-point h3 {
		margin: 0 0 4px;
		font-family: var(--font-body);
		font-size: 14px;
		font-weight: 700;
		letter-spacing: 0;
	}

	.trust-point p {
		margin: 0;
		color: rgba(242, 242, 240, 0.66);
		font-size: 12.5px;
		line-height: 1.65;
	}

	.closing {
		padding: 56px 0 64px;
		background:
			radial-gradient(650px 300px at 90% 50%, rgba(245, 228, 35, 0.28), transparent 70%),
			var(--green);
		color: var(--paper);
	}

	@media (min-width: 900px) {
		.closing {
			padding: 72px 0 80px;
		}
	}

	.closing :global(.urth-kicker) {
		color: var(--yellow);
	}

	.closing .section-lede {
		color: rgba(242, 242, 240, 0.8);
	}

	.closing-inner {
		display: flex;
		flex-direction: column;
		gap: 24px;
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
		gap: 10px;
		flex: 0 0 auto;
	}
</style>
