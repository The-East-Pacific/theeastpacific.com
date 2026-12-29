<script lang="ts">
	import SiteHeader from '../../../../../packages/ui/src/components/SiteHeader.svelte';
	import SiteFooter from '../../../../../packages/ui/src/components/SiteFooter.svelte';
	import SectionHeader from '../../../../../packages/ui/src/components/SectionHeader.svelte';

	const links = [
		{ href: '/', label: 'Home' },
		{ href: '/blog', label: 'Blog' },
		{ href: '/about', label: 'About' },
		{ href: 'https://forum.theeastpacific.com', label: 'Forum', external: true }
	];
</script>

<svelte:head>
	<title>About - The East Pacific News</title>
	<meta name="description" content="How the TEP news site works and where the content comes from." />
</svelte:head>

<SiteHeader label="News" {links} active="/about" />

<main>
	<section class="head">
		<div class="container">
			<span class="pill">About</span>
			<h1 class="title">News from<br /><span>the source.</span></h1>
			<p class="desc">
				This site collects announcements from The East Pacific forum into a readable
				archive. The forum thread remains the canonical version and the place to reply.
			</p>
		</div>
	</section>

	<section class="section">
		<div class="container grid grid-2 about-grid">
			<article class="card card-pad">
				<SectionHeader eyebrow="How it works" title="Synced, not rewritten." />
				<div class="prose">
					<p>
						A scheduled job reads the Administrative Announcements category on the TEP
						forum and commits each post to this site. New announcements appear here
						without anyone copying and pasting.
					</p>
					<p>
						Articles are rendered with the same text and links as the forum. The forum
						thread is always the authoritative version.
					</p>
				</div>
			</article>

			<article class="card card-pad">
				<SectionHeader eyebrow="Get involved" title="Talk back on the forum." />
				<div class="prose">
					<p>
						Every article links to its forum thread. Questions, corrections and
						discussion belong there, where the community can see them.
					</p>
					<p>
						For community spaces, guides and roleplay, start at the
						<a href="https://tep.one">TEP portal</a>.
					</p>
				</div>
				<div class="about-actions">
					<a class="btn btn-dark" href="https://forum.theeastpacific.com">Open the forum</a>
					<a class="btn btn-light" href="https://tep.one">TEP portal</a>
				</div>
			</article>
		</div>
	</section>
</main>

<SiteFooter />

<style>
	.head {
		padding: 56px 0 24px;
	}

	.title {
		margin-top: 18px;
		font-size: clamp(44px, 12vw, 64px);
		line-height: 0.84;
		letter-spacing: -0.04em;
	}

	@media (min-width: 900px) {
		.title {
			font-size: clamp(64px, 7vw, 96px);
		}
	}

	.title span {
		color: var(--green);
	}

	.desc {
		max-width: 600px;
		margin-top: 18px;
		color: var(--muted);
		font-size: 14.5px;
		line-height: 1.65;
	}

	.about-grid {
		margin-top: 12px;
	}

	.about-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 20px;
	}
</style>
