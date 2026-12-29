<script lang="ts">
	import SiteHeader from '../../../../packages/ui/src/components/SiteHeader.svelte';
	import SiteFooter from '../../../../packages/ui/src/components/SiteFooter.svelte';

	const links = [
		{ href: 'https://tep.one', label: 'TEP Hub' },
		{ href: 'https://theeastpacific.com', label: 'News' },
		{ href: 'https://forum.theeastpacific.com', label: 'Forum' },
		{ href: 'https://chat.tep.one', label: 'ChatTEP' }
	];

	const sites = [
		{
			title: 'TEP Hub',
			kicker: 'Community portal',
			href: 'https://tep.one',
			desc: 'Worlds, community links and the docs that help people find their way around TEP.',
			url: 'tep.one',
			tone: 'green'
		},
		{
			title: 'ChatTEP',
			kicker: 'Community assistant',
			href: 'https://chat.tep.one',
			desc: 'An AI assistant for TEP questions, guides and community knowledge.',
			url: 'chat.tep.one',
			tone: 'yellow'
		},
		{
			title: 'TEP Links',
			kicker: 'Shortlinks',
			href: 'https://tep.li',
			desc: 'Short, memorable links to the places people ask for most.',
			url: 'tep.li',
			tone: 'mint'
		}
	];
</script>

<svelte:head>
	<title>Tep Network - Nonprofit managing TEP infrastructure</title>
	<meta
		name="description"
		content="Tep Network is the nonprofit managing TEP infrastructure for The East Pacific community."
	/>
</svelte:head>

<SiteHeader
	name="Tep Network"
	label="Nonprofit"
	{links}
	active=""
	ctaHref="#donate"
	ctaLabel="Donate"
/>

<main>
	<section class="hero">
		<div class="container hero-grid">
			<div>
				<span class="pill">Tep Network</span>
				<h1 class="title">Keeping TEP<br /><span>online.</span></h1>
				<p class="desc">
					Tep Network is the nonprofit managing TEP's infrastructure. We keep the shared
					sites, tools and services behind The East Pacific running for the community.
				</p>
				<div class="actions">
					<a class="btn btn-yellow" href="#donate">Donate</a>
					<a class="btn btn-light" href="https://tep.one">Visit TEP Hub</a>
				</div>
			</div>

			<aside class="dark-card status">
				<span class="eyebrow">How we're funded</span>
				<div class="status-list">
					<div>
						<strong>Community donations</strong>
						<span>Every contribution goes toward hosting, domains and shared tools.</span>
					</div>
					<div>
						<strong>Volunteer run</strong>
						<span>Maintained by TEPers who give their time to the community.</span>
					</div>
					<div>
						<strong>Built for the long run</strong>
						<span>Supporting the spaces TEP uses every day.</span>
					</div>
				</div>
			</aside>
		</div>
	</section>

	<section class="section">
		<div class="container">
			<span class="eyebrow">What we support</span>
			<h2 class="h2">Shared infrastructure for TEP.</h2>
			<div class="sites">
				{#each sites as site}
					<a class="site {site.tone}" href={site.href} target="_blank" rel="noopener">
						<span class="site-kicker">{site.kicker}</span>
						<div>
							<h3>{site.title}</h3>
							<p>{site.desc}</p>
							<span class="site-url">{site.url}</span>
						</div>
					</a>
				{/each}
			</div>
		</div>
	</section>

	<section class="section donate-section" id="donate">
		<div class="container donate-grid">
			<div>
				<span class="eyebrow">Support</span>
				<h2 class="h2">Fund the infrastructure.</h2>
				<p class="lede">
					Tep Network is funded by donations from the community. Contributions go toward
					hosting, domains and the shared tools that keep TEP online.
				</p>
				<p class="fine">
					Donations are processed securely by BetterUnite. If the form does not load,
					<a href="https://www.betterunite.com/tep/Donate" target="_blank" rel="noopener">
						open the donation page directly</a
					>.
				</p>
			</div>

			<div class="card donate-box">
				<div id="bu-checkout"></div>
				<noscript>
					<a class="btn btn-yellow" href="https://www.betterunite.com/tep/Donate">
						Donate via BetterUnite
					</a>
				</noscript>
			</div>
		</div>
	</section>
</main>

<SiteFooter />

<style>
	.hero {
		padding: 56px 0 48px;
	}

	@media (min-width: 900px) {
		.hero {
			padding: 80px 0 64px;
		}
	}

	.hero-grid {
		display: grid;
		gap: 32px;
	}

	@media (min-width: 900px) {
		.hero-grid {
			grid-template-columns: 1fr 340px;
			align-items: end;
			gap: 56px;
		}
	}

	.title {
		margin-top: 18px;
		font-size: clamp(48px, 13vw, 68px);
		line-height: 0.82;
		letter-spacing: -0.04em;
	}

	@media (min-width: 900px) {
		.title {
			font-size: clamp(72px, 8vw, 104px);
			letter-spacing: -0.05em;
		}
	}

	.title span {
		color: var(--green);
	}

	.desc {
		max-width: 560px;
		margin-top: 20px;
		color: var(--muted);
		font-size: 15px;
		line-height: 1.65;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-top: 24px;
	}

	.status {
		border-radius: var(--radius-xl);
		padding: 24px;
	}

	.status-list {
		display: grid;
		gap: 18px;
		margin-top: 20px;
	}

	.status-list strong {
		display: block;
		font-size: 14px;
		font-weight: 600;
	}

	.status-list span {
		display: block;
		margin-top: 4px;
		font-size: 12.5px;
		line-height: 1.55;
		opacity: 0.65;
	}

	.sites {
		display: grid;
		gap: 12px;
		margin-top: 24px;
	}

	@media (min-width: 800px) {
		.sites {
			grid-template-columns: repeat(3, 1fr);
		}
	}

	.site {
		display: flex;
		flex-direction: column;
		min-height: 220px;
		padding: 22px;
		border: 1px solid var(--line);
		border-radius: var(--radius-xl);
		transition: transform 0.15s ease;
	}

	.site:hover {
		transform: translateY(-2px);
	}

	.site-kicker {
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.15em;
		text-transform: uppercase;
		opacity: 0.65;
	}

	.site > div {
		margin-top: auto;
	}

	.site h3 {
		font-size: 30px;
		line-height: 0.95;
	}

	.site p {
		margin-top: 8px;
		font-size: 13px;
		line-height: 1.55;
		opacity: 0.78;
	}

	.site-url {
		display: inline-block;
		margin-top: 14px;
		font-size: 11px;
		font-weight: 700;
	}

	.green {
		background: var(--green);
		border-color: var(--green);
		color: #f2f2f0;
	}

	.green .site-url {
		color: var(--yellow);
	}

	.yellow {
		background: var(--yellow);
		border-color: var(--yellow);
		color: var(--ink);
	}

	.yellow .site-url {
		color: var(--green2);
	}

	.mint {
		background: var(--teal);
		border-color: var(--teal);
		color: var(--ink);
	}

	.mint .site-url {
		color: var(--ink);
	}

	.donate-section {
		background: var(--soft);
	}

	.donate-grid {
		display: grid;
		gap: 32px;
	}

	@media (min-width: 900px) {
		.donate-grid {
			grid-template-columns: 0.85fr 1.15fr;
			align-items: start;
			gap: 56px;
		}
	}

	.donate-grid .lede {
		max-width: 52ch;
		margin-top: 16px;
	}

	.fine {
		max-width: 52ch;
		margin-top: 16px;
		color: var(--muted);
		font-size: 12.5px;
		line-height: 1.6;
	}

	.fine a {
		color: var(--green);
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.donate-box {
		min-height: 520px;
		padding: 12px;
		overflow: hidden;
	}

	.donate-box #bu-checkout {
		min-height: 480px;
	}
</style>
