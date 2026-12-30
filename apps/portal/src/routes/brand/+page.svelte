<script lang="ts">
	import SiteHeader from '../../../../../packages/ui/src/components/SiteHeader.svelte';
	import Seo from '../../../../../packages/ui/src/components/Seo.svelte';
	import SiteFooter from '../../../../../packages/ui/src/components/SiteFooter.svelte';

	const links = [
		{ href: '/', label: 'TEP Hub' },
		{ href: 'https://theeastpacific.com', label: 'News', external: true },
		{ href: 'https://forum.theeastpacific.com', label: 'Forum', external: true },
		{ href: 'https://chat.tep.one', label: 'ChatTEP', external: true }
	];

	const colors = [
		{
			name: 'Desert Storm',
			hex: '#F2F2F0',
			role: 'Light shades',
			desc: 'Use this color as the background for dark-on-light designs, or as the text color of an inverted design.',
			fg: '#281F24'
		},
		{
			name: 'Ripe Lemon',
			hex: '#F5E423',
			role: 'Light accent',
			desc: 'Accent colors can be used to bring attention to design elements by contrasting with the rest of the palette.',
			fg: '#281F24'
		},
		{
			name: 'Jewel',
			hex: '#1A6F34',
			role: 'Main brand color',
			desc: 'This color should be eye-catching but not harsh. Apply it liberally to the layout as the main identity.',
			fg: '#F2F2F0'
		},
		{
			name: 'Sea Nymph',
			hex: '#6EA7A1',
			role: 'Dark accent',
			desc: 'Another accent color to consider. Not all colors have to be used - sometimes a simple color scheme works best.',
			fg: '#281F24'
		},
		{
			name: 'Thunder',
			hex: '#281F24',
			role: 'Dark shades',
			desc: 'Use as the text color for dark-on-light designs, or as the background for inverted designs.',
			fg: '#F2F2F0'
		}
	];
</script>

<Seo
	title="TEP Brand Guide - Colors and Typography"
	description="Official TEP brand colors, typography and usage guidelines."
	url="https://tep.one/brand"
	siteName="TEP Hub"
	image="https://tep.one/logo.png"
/>

<SiteHeader name="TEP Hub" label="Brand Guide" {links} active="" />

<main>
	<section class="hero">
		<div class="container">
			<span class="pill">Brand guidelines</span>
			<h1>Colors and type<br /><span>for TEP.</span></h1>
			<p class="desc">
				The official palette and typography used across TEP websites and services, including
				TEP Hub, the news site and ChatTEP.
			</p>
		</div>
	</section>

	<section class="section">
		<div class="container">
			<span class="eyebrow">Palette</span>
			<h2>The five colors.</h2>
			<div class="grid">
				{#each colors as color}
					<article class="swatch-card">
						<div class="swatch" style={`background:${color.hex};color:${color.fg}`}>
							<span>{color.name}</span>
							<span>{color.hex}</span>
						</div>
						<h3>{color.name}</h3>
						<span class="role">{color.role}</span>
						<p>{color.desc}</p>
					</article>
				{/each}
			</div>
		</div>
	</section>

	<section class="section">
		<div class="container">
			<span class="eyebrow">Typography</span>
			<h2>Three typefaces.</h2>
			<div class="type-list">
				<div class="type-row">
					<span class="eyebrow">Display - Climate Crisis</span>
					<p class="display">TEP</p>
				</div>
				<div class="type-row">
					<span class="eyebrow">Headings - League Spartan 900</span>
					<p class="heading">One community. Three roleplays.</p>
				</div>
				<div class="type-row">
					<span class="eyebrow">Body - Sora</span>
					<p class="body">
						The East Pacific is a NationStates region and worldbuilding community founded in
						2003, with three worlds and one very long-running conversation.
					</p>
				</div>
			</div>
		</div>
	</section>

	<section class="section">
		<div class="container">
			<span class="eyebrow">In use</span>
			<h2>Tiles and controls.</h2>
			<div class="samples">
				<div class="sample-tile jewel">
					<span class="tile-kicker">Community - Discourse</span>
					<h3>TEP Forum</h3>
					<p>The East Pacific government and Urth nation roleplay</p>
				</div>
				<div class="sample-tile lemon">
					<span class="tile-kicker">News</span>
					<h3>TheEastPacific.com</h3>
					<p>Announcements and stories from TEP, Urth and Valsora.</p>
				</div>
				<div class="sample-tile nymph">
					<span class="tile-kicker">Encyclopedia</span>
					<h3>TEPwiki</h3>
					<p>Urth's Encyclopedia</p>
				</div>
				<div class="sample-tile thunder">
					<span class="tile-kicker">AI Assistant</span>
					<h3>ChatTEP</h3>
					<p>Community Assistant</p>
				</div>
			</div>

			<div class="controls">
				<a class="btn btn-dark" href="/">Dark button</a>
				<a class="btn btn-light" href="/">Light button</a>
				<a class="btn btn-yellow" href="/">Yellow button</a>
				<span class="pill">Pill label</span>
				<span class="badge">Badge</span>
			</div>
		</div>
	</section>
</main>

<SiteFooter />

<style>
	.hero {
		padding: 56px 0 40px;
	}

	@media (min-width: 900px) {
		.hero {
			padding: 80px 0 52px;
		}
	}

	.hero h1 {
		margin-top: 16px;
		font-size: clamp(44px, 12vw, 64px);
		line-height: 0.82;
		letter-spacing: -0.04em;
	}

	@media (min-width: 900px) {
		.hero h1 {
			font-size: clamp(64px, 7vw, 96px);
		}
	}

	.hero h1 span {
		color: var(--green);
	}

	.desc {
		max-width: 580px;
		margin-top: 18px;
		color: var(--muted);
		font-size: 14.5px;
		line-height: 1.65;
	}

	.section h2 {
		margin-top: 8px;
		font-size: clamp(30px, 6vw, 44px);
		line-height: 0.95;
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
		gap: 12px;
		margin-top: 24px;
	}

	.swatch-card {
		display: flex;
		flex-direction: column;
		padding: 12px;
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		background: white;
	}

	.swatch {
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		gap: 2px;
		height: 110px;
		padding: 12px;
		border-radius: var(--radius-sm);
		font-size: 11px;
		font-weight: 800;
		letter-spacing: 0.02em;
		border: 1px solid rgba(40, 31, 36, 0.12);
	}

	.swatch-card h3 {
		margin-top: 14px;
		font-size: 20px;
	}

	.role {
		margin-top: 3px;
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--green);
	}

	.swatch-card p {
		margin-top: 8px;
		color: var(--muted);
		font-size: 12px;
		line-height: 1.55;
	}

	.type-list {
		display: grid;
		gap: 20px;
		margin-top: 24px;
	}

	.type-row {
		padding-top: 16px;
		border-top: 1px solid var(--line);
	}

	.display {
		margin-top: 6px;
		font-family: var(--font-accent);
		font-size: clamp(56px, 16vw, 110px);
		line-height: 0.8;
	}

	.heading {
		margin-top: 6px;
		font-family: var(--font-display);
		font-size: clamp(30px, 8vw, 54px);
		font-weight: 900;
		line-height: 0.9;
		letter-spacing: -0.03em;
	}

	.body {
		max-width: 62ch;
		margin-top: 8px;
		color: var(--muted);
		font-size: 15px;
		line-height: 1.7;
	}

	.samples {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 12px;
		margin-top: 24px;
	}

	.sample-tile {
		display: flex;
		flex-direction: column;
		min-height: 190px;
		padding: 20px;
		border-radius: var(--radius-xl);
		border: 1px solid var(--line);
	}

	.sample-tile h3 {
		margin-top: auto;
		font-size: 28px;
		line-height: 0.95;
	}

	.sample-tile p {
		margin-top: 8px;
		font-size: 12.5px;
		line-height: 1.5;
	}

	.tile-kicker {
		font-size: 10px;
		letter-spacing: 0.15em;
		text-transform: uppercase;
		font-weight: 800;
		opacity: 0.7;
	}

	.jewel {
		background: #1a6f34;
		border-color: #1a6f34;
		color: #f2f2f0;
	}

	.lemon {
		background: #f5e423;
		border-color: #f5e423;
		color: #281f24;
	}

	.nymph {
		background: #6ea7a1;
		border-color: #6ea7a1;
		color: #281f24;
	}

	.thunder {
		background: #281f24;
		border-color: #281f24;
		color: #f2f2f0;
	}

	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
		margin-top: 28px;
	}
</style>
