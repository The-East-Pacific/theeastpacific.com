<script lang="ts">
	import SiteHeader from '../../../../packages/ui/src/components/SiteHeader.svelte';
	import SiteFooter from '../../../../packages/ui/src/components/SiteFooter.svelte';
	import SectionHeader from '../../../../packages/ui/src/components/SectionHeader.svelte';
	import { formatDate } from '../lib/format';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const posts = $derived(data.posts);
	const categories = $derived(data.categories);
	const featured = $derived(data.featured);
	const rest = $derived(data.rest);

	const links = [
		{ href: '/', label: 'Home' },
		{ href: '/blog', label: 'Blog' },
		{ href: '/about', label: 'About' },
		{ href: 'https://forum.theeastpacific.com/c/community/administrative-announcements/34', label: 'Announcements', external: true }
	];

</script>

<svelte:head>
	<title>The East Pacific - News and announcements</title>
	<meta name="description" content="News, announcements and stories from The East Pacific, Urth and Valsora." />
</svelte:head>

<SiteHeader label="News" {links} active="/" />

<main>
	<section class="hero">
		<div class="container hero-grid">
			<div>
				<span class="pill">TEP News</span>
				<h1 class="title">What's happening<br /><span>across TEP.</span></h1>
				<p class="desc">
					Announcements, community updates and stories from The East Pacific, Urth and
					Valsora. Every post links back to the forum discussion.
				</p>
			</div>
			<div class="hero-rail">
				<span class="eyebrow">Categories</span>
				{#each categories as category}
					<a class="rail-item" href="/blog">{category}</a>
				{/each}
				<a class="rail-item" href="https://forum.theeastpacific.com/c/community/administrative-announcements/34">
					Forum announcements
				</a>
			</div>
		</div>
	</section>

	{#if featured}
		<section class="feature-wrap">
			<div class="container">
				<a class="feature" href={`/blog/${featured.slug}`}>
					<div class="feature-meta">
						<span class="badge">{featured.category}</span>
						<span class="date">{formatDate(featured.date)}</span>
					</div>
					<h2>{featured.title}</h2>
					<p>{featured.excerpt}</p>
					<span class="read">Read the story -></span>
				</a>
			</div>
		</section>
	{/if}

	<section class="section">
		<div class="container">
			<SectionHeader
				eyebrow="Latest"
				title="Recent posts"
				description="Synced from the forum's Administrative Announcements category."
			/>
			<div class="grid grid-2 posts">
				{#each rest as post}
					<a class="card card-pad post" href={`/blog/${post.slug}`}>
						<div class="post-meta">
							<span class="badge">{post.category}</span>
							<span class="date">{formatDate(post.date)}</span>
						</div>
						<h3>{post.title}</h3>
						<p>{post.excerpt}</p>
						<span class="read">Read -></span>
					</a>
				{:else}
					<p class="lede">More posts will appear here as they are published on the forum.</p>
				{/each}
			</div>
			<a class="btn btn-light archive" href="/blog">Browse the archive</a>
		</div>
	</section>

	<section class="section">
		<div class="container about-strip">
			<div>
				<span class="eyebrow">About</span>
				<h2 class="h2">News from the source.</h2>
				<p class="lede">
					Posts on this site are generated from forum announcements, so the article and
					the discussion stay in sync. Read here, then reply on the forum.
				</p>
			</div>
			<div class="about-actions">
				<a class="btn btn-dark" href="https://forum.theeastpacific.com">Visit the forum</a>
				<a class="btn btn-light" href="/about">About this site</a>
			</div>
		</div>
	</section>
</main>

<SiteFooter />

<style>
	.hero {
		padding: 56px 0 28px;
	}

	@media (min-width: 900px) {
		.hero {
			padding: 80px 0 40px;
		}
	}

	.hero-grid {
		display: grid;
		gap: 28px;
	}

	@media (min-width: 900px) {
		.hero-grid {
			grid-template-columns: 1fr 260px;
			align-items: end;
			gap: 48px;
		}
	}

	.title {
		margin-top: 18px;
		font-size: clamp(44px, 12vw, 64px);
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
		font-size: 14.5px;
		line-height: 1.65;
	}

	.hero-rail {
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding-top: 16px;
		border-top: 1px solid var(--line);
	}

	.rail-item {
		padding: 10px 0;
		border-bottom: 1px solid var(--line);
		font-size: 13px;
		font-weight: 600;
	}

	.rail-item:hover {
		color: var(--green);
	}

	.feature-wrap {
		padding: 12px 0 48px;
	}

	.feature {
		display: flex;
		flex-direction: column;
		padding: 24px;
		border-radius: var(--radius-xl);
		background: var(--ink);
		color: var(--paper);
	}

	@media (min-width: 900px) {
		.feature {
			padding: 40px;
		}
	}

	.feature-meta {
		display: flex;
		align-items: center;
		gap: 10px;
	}

	.feature .badge {
		background: var(--yellow);
		color: var(--ink);
	}

	.date {
		font-size: 11px;
		color: var(--muted);
	}

	.feature .date {
		color: rgba(255, 255, 255, 0.45);
	}

	.feature h2 {
		margin-top: 40px;
		max-width: 18ch;
		font-size: clamp(32px, 8vw, 56px);
		line-height: 0.9;
	}

	.feature p {
		margin-top: 16px;
		max-width: 58ch;
		color: rgba(255, 255, 255, 0.68);
		font-size: 14px;
		line-height: 1.65;
	}

	.read {
		margin-top: 20px;
		font-size: 12px;
		font-weight: 700;
		color: var(--green);
	}

	.feature .read {
		color: var(--yellow);
	}

	.posts {
		margin-top: 24px;
	}

	.post {
		display: flex;
		flex-direction: column;
		transition: border-color 0.2s ease;
	}

	.post:hover {
		border-color: var(--ink);
	}

	.post-meta {
		display: flex;
		justify-content: space-between;
		gap: 10px;
	}

	.post h3 {
		margin-top: 14px;
		font-size: 24px;
		line-height: 0.95;
	}

	.post p {
		flex: 1;
		margin-top: 10px;
		color: var(--muted);
		font-size: 13px;
	}

	.archive {
		margin-top: 24px;
	}

	.about-strip {
		display: grid;
		gap: 24px;
	}

	@media (min-width: 900px) {
		.about-strip {
			grid-template-columns: 1fr auto;
			align-items: end;
			gap: 48px;
		}
	}

	.about-strip .lede {
		max-width: 56ch;
		margin-top: 16px;
	}

	.about-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
</style>
