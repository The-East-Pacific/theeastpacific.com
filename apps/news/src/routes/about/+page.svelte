<script lang="ts">
	import SiteHeader from '../../../../../packages/ui/src/components/SiteHeader.svelte';
	import Seo from '../../../../../packages/ui/src/components/Seo.svelte';
	import SiteFooter from '../../../../../packages/ui/src/components/SiteFooter.svelte';

	const links = [
		{ href: 'https://tep.one', label: 'TEP Hub', external: true },
		{ href: '/', label: 'News' },
		{ href: 'https://forum.theeastpacific.com', label: 'Forum', external: true },
		{ href: 'https://chat.tep.one', label: 'ChatTEP', external: true }
	];
</script>

<Seo
	title="About - TheEastPacific.com"
	description="About TEP, an online gaming community founded in 2003: NationStates gameplay as The East Pacific, Urth forum roleplay and Valsora."
	url="https://theeastpacific.com/about"
	siteName="TheEastPacific.com"
	image="https://theeastpacific.com/logo.png"
/>

<SiteHeader label="TheEastPacific.com" {links} active="" />

<main>
	<section class="head">
		<div class="container">
			<h1 class="title">About</h1>
		</div>
	</section>

	<section class="section">
		<div class="container">
			<div class="card card-pad about-box">
				<p>
					We’re an online gaming community founded in 2003. We play NationStates gameplay
					as The East Pacific, Urth forum roleplay, Valsora TEP RMB roleplay, and more!
				</p>
			</div>
		</div>
	</section>
</main>

<SiteFooter />

<style>
	.head {
		padding: 56px 0 24px;
	}

	.title {
		font-size: clamp(44px, 12vw, 64px);
		line-height: 0.84;
		letter-spacing: -0.04em;
	}

	@media (min-width: 900px) {
		.title {
			font-size: clamp(64px, 7vw, 96px);
		}
	}

	.about-box {
		max-width: 760px;
	}

	.about-box p {
		font-size: 18px;
		line-height: 1.65;
	}

	@media (min-width: 900px) {
		.about-box p {
			font-size: 20px;
		}
	}
</style>
