<script lang="ts">
	import Seo from '../../../../packages/ui/src/components/Seo.svelte';
	import { discordUrl, globalLinks } from '../../../../packages/ui/src/nav';

	let menuOpen = $state(false);

	const sites = [
		{
			name: 'TEP Forum',
			type: 'Discourse',
			href: 'https://forum.theeastpacific.com',
			desc: 'The home of TEP government, community discussion, and roleplay.'
		},
		{
			name: 'TEP Hub',
			type: 'Community Portal',
			href: 'https://tep.one',
			desc: 'The gateway to TEP community sites, roleplay worlds, and documentation.'
		},
		{
			name: 'TheEastPacific.com',
			type: 'News',
			href: 'https://theeastpacific.com',
			desc: 'News and updates from The East Pacific, Urth, and Valsora.'
		},
		{
			name: 'ChatTEP',
			type: 'Community Assistant',
			href: 'https://chat.tep.one',
			desc: 'An AI assistant for questions, guides, and community information.'
		},
		{
			name: 'TEPwiki Network',
			type: 'Encyclopedia',
			href: 'https://tep.wiki',
			desc: 'Community encyclopedia for Urth, Valsora, and TEP lore.'
		},
		{
			name: 'UrthMaps',
			type: 'Cartography',
			href: 'https://urthmaps.com',
			desc: 'The official Urth map, claims, downloads, and documentation.'
		},
		{
			name: 'TEP Links',
			type: 'Shortlinks',
			href: 'https://tep.li',
			desc: 'Short, memorable links to frequently requested community resources.'
		}
	];

	const nav = [
		{ href: '#focus', label: 'Our work' },
		{ href: '#sites', label: 'Supported sites' },
		{ href: '#donate', label: 'Donate' }
	];
</script>

<Seo
	title="Tep Network - Nonprofit Managing TEP Infrastructure"
	description="Tep Network is a nonprofit managing shared digital infrastructure for The East Pacific, Urth, and Valsora."
	url="https://tep.network/"
	siteName="Tep Network"
	image="https://tep.network/logo.png"
/>

<div class="page">
	<header class="topbar">
		<div class="container topbar-inner">
			<a class="brand" href="/">
				<img class="brand-icon" src="/icon.png" alt="" width="34" height="34" />
				<span class="brand-name">Tep Network</span>
			</a>

			<nav class="nav" aria-label="TEP sites">
				{#each globalLinks as item}
					<a href={item.href} target="_blank" rel="noopener">{item.label}</a>
				{/each}
			</nav>

			<div class="header-actions">
				<a class="join-cta" href={discordUrl}>Join Discord</a>
				<a class="header-cta" href="#donate">Donate</a>
				<button
					class="menu-btn"
					type="button"
					aria-label="Menu"
					aria-expanded={menuOpen}
					onclick={() => (menuOpen = !menuOpen)}
				>
					{menuOpen ? 'Close' : 'Menu'}
				</button>
			</div>
		</div>

		<div class="subnav-row">
			<nav class="subnav" aria-label="Tep Network">
				{#each nav.slice(0, 2) as item}
					<a href={item.href}>{item.label}</a>
				{/each}
			</nav>
		</div>

		{#if menuOpen}
			<nav class="mobile-menu" aria-label="Site">
				<span class="mobile-heading">TEP sites</span>
				{#each globalLinks as item}
					<a href={item.href} target="_blank" rel="noopener" onclick={() => (menuOpen = false)}>{item.label}</a>
				{/each}
				<span class="mobile-heading">Tep Network</span>
				{#each nav.slice(0, 2) as item}
					<a href={item.href} onclick={() => (menuOpen = false)}>{item.label}</a>
				{/each}
				<a href="#donate" onclick={() => (menuOpen = false)}>Donate</a>
				<a href={discordUrl} onclick={() => (menuOpen = false)}>Join Discord</a>
			</nav>
		{/if}
	</header>

	<main>
		<section class="hero">
			<div class="container hero-grid">
				<div class="hero-copy">
					<span class="overline">Nonprofit organization</span>
					<h1>Shared infrastructure for <span>The East Pacific, Urth &amp; Valsora.</span></h1>
					<p class="hero-lead">
						Tep Network is a nonprofit that manages digital infrastructure for the TEP
						community. We keep essential sites, tools, and services available, secure, and
						built for the long run.
					</p>
					<div class="hero-actions">
						<a class="button button-primary" href="#donate">Support our work</a>
						<a class="button button-secondary" href="#focus">Learn more</a>
					</div>
				</div>

				<aside class="facts" aria-label="Organization overview">
					<span class="facts-title">At a glance</span>
					<dl>
						<div>
							<dt>Community</dt>
							<dd>The East Pacific, Urth &amp; Valsora</dd>
						</div>
						<div>
							<dt>Focus</dt>
							<dd>Shared digital infrastructure</dd>
						</div>
						<div>
							<dt>Funding</dt>
							<dd>Community donations</dd>
						</div>
						<div>
							<dt>Model</dt>
							<dd>Volunteer-led nonprofit</dd>
						</div>
					</dl>
				</aside>
			</div>
		</section>

		<section class="section focus" id="focus">
			<div class="container">
				<div class="section-head">
					<span class="overline">Our work</span>
					<h2>What Tep Network does.</h2>
					<p class="section-lead">
						We handle the behind-the-scenes work that keeps community services reliable and
						available.
					</p>
				</div>

				<div class="focus-grid">
					<article class="focus-item">
						<span class="focus-number">01</span>
						<h3>Hosting and domains</h3>
						<p>
							We manage the hosting, domain registration, and shared technical services
							that community sites depend on.
						</p>
					</article>
					<article class="focus-item">
						<span class="focus-number">02</span>
						<h3>Community tools</h3>
						<p>
							We support the platforms and utilities that help TEPers stay connected and
							find the information they need.
						</p>
					</article>
					<article class="focus-item">
						<span class="focus-number">03</span>
						<h3>Long-term stewardship</h3>
						<p>
							We plan and fund for the future so essential community services are not tied
							to a single volunteer or platform.
						</p>
					</article>
				</div>
			</div>
		</section>

		<section class="section sites-section" id="sites">
			<div class="container">
				<div class="section-head split">
					<div>
						<span class="overline">Supported sites</span>
						<h2>Services under our care.</h2>
					</div>
					<p class="section-lead">
						Shared projects supported by Tep Network for the TEP community.
					</p>
				</div>

				<div class="site-list">
					{#each sites as site}
						<a class="site-row" href={site.href} target="_blank" rel="noopener">
							<span class="site-name">{site.name}</span>
							<span class="site-type">{site.type}</span>
							<span class="site-desc">{site.desc}</span>
							<span class="site-arrow" aria-hidden="true">&#8599;</span>
						</a>
					{/each}
				</div>
			</div>
		</section>

		<section class="donate" id="donate">
			<div class="container donate-grid">
				<div class="donate-copy">
					<span class="overline light">Support</span>
					<h2>Help keep community infrastructure running.</h2>
					<p class="donate-lead">
						Tep Network is funded through donations from the community. Contributions go
						toward hosting, domains, and ongoing operating costs.
					</p>
					<ul class="donate-points">
						<li>Secure donations processed by BetterUnite</li>
						<li>Funds support shared TEP services</li>
						<li>Every contribution helps with recurring costs</li>
						<li>
							Recurring subscriptions can be set up on the
							<a href="https://forum.theeastpacific.com/s" target="_blank" rel="noopener">
								TEP forum</a
							>
						</li>
					</ul>
				</div>

				<div class="donate-panel">
					<span class="panel-label">Donate to Tep Network</span>
					<div id="bu-checkout"></div>
					<noscript>
						<a class="button button-primary" href="https://www.betterunite.com/tep/Donate">
							Donate via BetterUnite
						</a>
					</noscript>
					<p class="donate-fallback">
						Having trouble with the form?
						<a href="https://www.betterunite.com/tep/Donate" target="_blank" rel="noopener">
							Open the donation page directly.
						</a>
					</p>
				</div>
			</div>
		</section>
	</main>

	<footer class="footer">
		<div class="container footer-main">
			<div class="footer-about">
				<a class="brand footer-brand" href="/">
					<img class="brand-icon" src="/icon.png" alt="" width="34" height="34" />
					<span class="brand-name">Tep Network</span>
				</a>
				<p>Nonprofit managing shared infrastructure for The East Pacific, Urth, and Valsora.</p>
			</div>

			<div class="footer-col">
				<span class="footer-title">Organization</span>
				<a href="#focus">Our work</a>
				<a href="#sites">Supported sites</a>
				<a href="#donate">Donate</a>
			</div>

			<div class="footer-col">
				<span class="footer-title">Community</span>
				<a href="https://tep.one" target="_blank" rel="noopener">TEP Hub</a>
				<a href="https://theeastpacific.com" target="_blank" rel="noopener">News</a>
				<a href="https://forum.theeastpacific.com" target="_blank" rel="noopener">Forum</a>
				<a href="https://chat.tep.one" target="_blank" rel="noopener">ChatTEP</a>
			</div>
		</div>

		<div class="container footer-bottom">
			<span>© 2026 Tep Network</span>
			<span>Built for the TEP community</span>
		</div>
	</footer>
</div>

<style>
	.page {
		--max: 1120px;
		--font: 'Sora', system-ui, -apple-system, sans-serif;
		background: var(--paper);
		font-family: var(--font);
	}

	.container {
		max-width: var(--max);
	}

	h1,
	h2,
	h3 {
		font-family: var(--font);
	}

	.overline {
		display: block;
		color: var(--green);
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.16em;
		text-transform: uppercase;
	}

	.overline.light {
		color: rgba(242, 242, 240, 0.7);
	}

	.topbar {
		position: sticky;
		top: 0;
		z-index: 20;
		border-bottom: 1px solid var(--line);
		background: rgba(242, 242, 240, 0.94);
		backdrop-filter: blur(12px);
		-webkit-backdrop-filter: blur(12px);
	}

	.topbar-inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 24px;
		height: 68px;
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		flex: none;
	}

	.brand-icon {
		display: block;
		flex: none;
		width: 34px;
		height: 34px;
		border-radius: 8px;
	}

	.brand-name {
		font-size: 16px;
		font-weight: 600;
		letter-spacing: -0.015em;
	}

	.nav {
		display: none;
		align-items: center;
		gap: 18px;
		margin-left: auto;
	}

	@media (min-width: 820px) {
		.nav {
			display: flex;
		}
	}

	.nav a {
		color: var(--muted);
		font-size: 12.5px;
		font-weight: 600;
	}

	.nav a:hover {
		color: var(--ink);
	}

	.header-actions {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.join-cta {
		display: none;
		align-items: center;
		justify-content: center;
		min-height: 36px;
		padding: 0 14px;
		border-radius: 999px;
		background: var(--yellow);
		color: var(--ink);
		font-size: 12.5px;
		font-weight: 700;
	}

	.header-cta {
		display: none;
		align-items: center;
		justify-content: center;
		min-height: 36px;
		padding: 0 16px;
		border-radius: 8px;
		background: var(--green);
		color: #f2f2f0;
		font-size: 12.5px;
		font-weight: 600;
		transition: background-color 0.2s ease;
	}

	@media (min-width: 820px) {
		.join-cta,
		.header-cta {
			display: inline-flex;
		}
	}

	.header-cta:hover {
		background: var(--green2);
	}

	.menu-btn {
		display: grid;
		place-items: center;
		height: 36px;
		padding: 0 12px;
		border: 1px solid var(--line);
		border-radius: 999px;
		background: #fff;
		color: var(--ink);
		font-size: 12px;
		font-weight: 600;
		cursor: pointer;
	}

	@media (min-width: 820px) {
		.menu-btn {
			display: none;
		}
	}

	.subnav-row {
		display: none;
		border-top: 1px solid var(--line);
	}

	@media (min-width: 820px) {
		.subnav-row {
			display: block;
		}
	}

	.subnav {
		display: flex;
		align-items: center;
		gap: 20px;
		padding-top: 8px;
		padding-bottom: 8px;
	}

	.subnav a {
		color: var(--muted);
		font-size: 12px;
		font-weight: 600;
	}

	.subnav a:hover {
		color: var(--ink);
	}

	.mobile-menu {
		display: flex;
		flex-direction: column;
		border-top: 1px solid var(--line);
		background: var(--paper);
	}

	.mobile-heading {
		padding: 12px var(--gutter) 4px;
		color: var(--muted);
		font-size: 10px;
		font-weight: 700;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.mobile-menu a {
		padding: 11px var(--gutter);
		border-bottom: 1px solid var(--line);
		font-size: 13px;
		font-weight: 600;
	}

	.hero {
		padding: 64px 0 64px;
	}

	@media (min-width: 900px) {
		.hero {
			padding: 96px 0 88px;
		}
	}

	.hero-grid {
		display: grid;
		gap: 40px;
	}

	@media (min-width: 900px) {
		.hero-grid {
			grid-template-columns: minmax(0, 1.35fr) minmax(280px, 0.65fr);
			align-items: center;
			gap: 64px;
		}
	}

	.hero h1 {
		max-width: 720px;
		margin-top: 18px;
		font-size: clamp(38px, 6vw, 58px);
		font-weight: 600;
		line-height: 1.04;
		letter-spacing: -0.04em;
	}

	.hero h1 span {
		color: var(--green);
	}

	.hero-lead {
		max-width: 610px;
		margin-top: 24px;
		color: var(--muted);
		font-size: 16px;
		line-height: 1.75;
	}

	.hero-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-top: 32px;
	}

	.button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 46px;
		padding: 0 22px;
		border: 1px solid transparent;
		border-radius: 8px;
		font-size: 13.5px;
		font-weight: 600;
		line-height: 1.2;
		transition:
			background-color 0.2s ease,
			border-color 0.2s ease;
	}

	.button-primary {
		border-color: var(--green);
		background: var(--green);
		color: #f2f2f0;
	}

	.button-primary:hover {
		border-color: var(--green2);
		background: var(--green2);
	}

	.button-secondary {
		border-color: var(--line);
		background: white;
		color: var(--ink);
	}

	.button-secondary:hover {
		border-color: var(--ink);
	}

	.facts {
		padding: 28px;
		border: 1px solid var(--line);
		border-top: 3px solid var(--green);
		border-radius: 10px;
		background: white;
		box-shadow: 0 16px 40px -28px rgba(40, 31, 36, 0.28);
	}

	.facts-title {
		display: block;
		padding-bottom: 14px;
		border-bottom: 1px solid var(--line);
		color: var(--ink);
		font-size: 12px;
		font-weight: 600;
		letter-spacing: 0.12em;
		text-transform: uppercase;
	}

	.facts dl {
		margin: 0;
	}

	.facts dl > div {
		display: grid;
		gap: 4px;
		padding: 14px 0;
		border-bottom: 1px solid var(--line);
	}

	.facts dl > div:last-child {
		padding-bottom: 0;
		border-bottom: 0;
	}

	.facts dt {
		color: var(--muted);
		font-size: 10.5px;
		font-weight: 500;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.facts dd {
		margin: 0;
		font-size: 14px;
		font-weight: 500;
	}

	.section {
		padding: 64px 0;
		border-top: 1px solid var(--line);
	}

	@media (min-width: 900px) {
		.section {
			padding: 88px 0;
		}
	}

	.focus {
		background: white;
	}

	.section-head {
		max-width: 660px;
	}

	.section-head h2 {
		margin-top: 12px;
		font-size: clamp(30px, 4.5vw, 44px);
		font-weight: 600;
		line-height: 1.1;
		letter-spacing: -0.035em;
	}

	.section-lead {
		margin-top: 16px;
		color: var(--muted);
		font-size: 15px;
		line-height: 1.7;
	}

	.section-head.split {
		display: grid;
		gap: 16px;
		max-width: none;
	}

	@media (min-width: 900px) {
		.section-head.split {
			grid-template-columns: 1fr minmax(240px, 380px);
			align-items: end;
			gap: 48px;
		}

		.section-head.split .section-lead {
			margin-top: 0;
			padding-bottom: 4px;
		}
	}

	.focus-grid {
		display: grid;
		gap: 32px;
		margin-top: 44px;
	}

	@media (min-width: 800px) {
		.focus-grid {
			grid-template-columns: repeat(3, 1fr);
			gap: 40px;
		}
	}

	.focus-item {
		padding-top: 22px;
		border-top: 1px solid var(--line);
	}

	.focus-number {
		color: var(--teal);
		font-size: 12px;
		font-weight: 600;
		letter-spacing: 0.08em;
	}

	.focus-item h3 {
		margin-top: 14px;
		font-size: 20px;
		font-weight: 600;
		line-height: 1.2;
		letter-spacing: -0.02em;
	}

	.focus-item p {
		margin-top: 12px;
		color: var(--muted);
		font-size: 13.5px;
		line-height: 1.7;
	}

	.site-list {
		margin-top: 40px;
		border-top: 1px solid var(--line);
	}

	.site-row {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 8px 16px;
		align-items: center;
		padding: 22px 0;
		border-bottom: 1px solid var(--line);
	}

	@media (min-width: 800px) {
		.site-row {
			grid-template-columns: 210px 180px 1fr auto;
			gap: 24px;
		}
	}

	.site-name {
		font-size: 16px;
		font-weight: 600;
		letter-spacing: -0.015em;
		transition: color 0.15s ease;
	}

	.site-row:hover .site-name {
		color: var(--green);
	}

	.site-type {
		color: var(--muted);
		font-size: 10.5px;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.site-desc {
		grid-column: 1 / -1;
		color: var(--muted);
		font-size: 13px;
		line-height: 1.6;
	}

	@media (min-width: 800px) {
		.site-desc {
			grid-column: auto;
		}
	}

	.site-arrow {
		display: none;
		color: var(--green);
		font-size: 18px;
		line-height: 1;
	}

	@media (min-width: 800px) {
		.site-arrow {
			display: block;
		}
	}

	.donate {
		padding: 64px 0;
		background: var(--green);
		color: #f2f2f0;
	}

	@media (min-width: 900px) {
		.donate {
			padding: 88px 0;
		}
	}

	.donate-grid {
		display: grid;
		gap: 40px;
	}

	@media (min-width: 900px) {
		.donate-grid {
			grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
			align-items: start;
			gap: 64px;
		}
	}

	.donate-copy h2 {
		margin-top: 14px;
		font-size: clamp(30px, 4.5vw, 44px);
		font-weight: 600;
		line-height: 1.08;
		letter-spacing: -0.035em;
		color: #f2f2f0;
	}

	.donate-lead {
		max-width: 520px;
		margin-top: 20px;
		color: rgba(242, 242, 240, 0.78);
		font-size: 15px;
		line-height: 1.75;
	}

	.donate-points {
		display: grid;
		gap: 10px;
		margin: 24px 0 0;
		padding: 0;
		list-style: none;
	color: rgba(242, 242, 240, 0.8);
		font-size: 13px;
	}

	.donate-points li {
		display: flex;
		align-items: baseline;
		gap: 10px;
	}

	.donate-points li::before {
		content: '';
		flex: none;
		width: 5px;
		height: 5px;
		border-radius: 50%;
		background: var(--yellow);
	}

	.donate-points a {
		color: var(--yellow);
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.donate-panel {
		padding: 22px;
		border-top: 4px solid var(--yellow);
		border-radius: 10px;
		background: white;
		color: var(--ink);
		box-shadow: 0 24px 60px -32px rgba(0, 0, 0, 0.35);
	}

	.panel-label {
		display: block;
		margin-bottom: 12px;
		color: var(--ink);
		font-size: 12px;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.donate-panel #bu-checkout {
		min-height: 460px;
	}

	.donate-fallback {
		margin-top: 12px;
		color: var(--muted);
		font-size: 11.5px;
		line-height: 1.6;
	}

	.donate-fallback a {
		color: var(--green);
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.footer {
		border-top: 1px solid var(--line);
		background: var(--paper);
	}

	.footer-main {
		display: grid;
		gap: 32px;
		padding-top: 48px;
		padding-bottom: 40px;
	}

	@media (min-width: 800px) {
		.footer-main {
			grid-template-columns: 1.5fr 0.75fr 0.75fr;
			gap: 48px;
		}
	}

	.footer-about {
		max-width: 340px;
	}

	.footer-brand .brand-icon {
		width: 28px;
		height: 28px;
	}

	.footer-brand .brand-name {
		font-size: 15px;
	}

	.footer-about p {
		margin-top: 14px;
		color: var(--muted);
		font-size: 13px;
		line-height: 1.7;
	}

	.footer-col {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.footer-title {
		margin-bottom: 4px;
		color: var(--muted);
		font-size: 10.5px;
		font-weight: 600;
		letter-spacing: 0.12em;
		text-transform: uppercase;
	}

	.footer-col a {
		font-size: 13px;
		color: var(--ink);
	}

	.footer-col a:hover {
		color: var(--green);
	}

	.footer-bottom {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 10px;
		padding-top: 20px;
		padding-bottom: 28px;
		border-top: 1px solid var(--line);
		color: var(--muted);
		font-size: 11.5px;
	}
</style>
