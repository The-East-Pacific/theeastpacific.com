<script lang="ts">
	import SiteHeader from '../../../../packages/ui/src/components/SiteHeader.svelte';
	import Seo from '../../../../packages/ui/src/components/Seo.svelte';
	import SiteFooter from '../../../../packages/ui/src/components/SiteFooter.svelte';
	import SectionHeader from '../../../../packages/ui/src/components/SectionHeader.svelte';
	import { formatDate } from '../lib/format';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const posts = $derived(data.posts);
	const featured = $derived(data.featured);
	const rest = $derived(data.rest);
	const forumTopics = $derived(data.forumTopics);

	const links = [
		{ href: 'https://tep.one', label: 'TEP Hub', external: true },
		{ href: '/', label: 'News' },
		{ href: 'https://forum.theeastpacific.com', label: 'Forum', external: true },
		{ href: 'https://chat.tep.one', label: 'ChatTEP', external: true }
	];
</script>

<Seo
	title="TEP News - TheEastPacific.com"
	description="News and stories from The East Pacific, Urth and Valsora, plus the latest topics from the TEP forum."
	url="https://theeastpacific.com/"
	siteName="TheEastPacific.com"
	image="https://theeastpacific.com/logo.png"
/>

<SiteHeader label="TheEastPacific.com" {links} active="/" />

<main>
	<section class="hero">
		<div class="container">
			<h1 class="title">What's happening<br /><span>across TEP.</span></h1>
			<p class="desc">
				Community updates and stories from The East Pacific, Urth and Valsora. Every
				post links back to the forum discussion.
			</p>
		</div>
	</section>

	{#if featured}
		<section class="feature-wrap">
			<div class="container">
				<a class="feature" href={`/blog/${featured.slug}`}>
					<div class="feature-meta">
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
				description="Synced from the TEP forum."
			/>
			<div class="grid grid-2 posts">
				{#each rest as post}
					<a class="card card-pad post" href={`/blog/${post.slug}`}>
						<div class="post-meta">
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
			<a class="btn btn-light archive" href="/blog">Browse all news</a>
		</div>
	</section>

	<section class="section">
		<div class="container">
			<SectionHeader
				eyebrow="Forum"
				title="Latest from the forum."
				description="Recent topics from across TEP."
			/>
			{#if forumTopics.length}
				<div class="forum-list">
					{#each forumTopics as topic}
						<a
							class="forum-row"
							href={topic.url}
							target="_blank"
							rel="noopener"
						>
							<span class="forum-title">{topic.title}</span>
							<span class="forum-meta">
								{topic.author}{#if topic.date} &middot; {formatDate(topic.date)}{/if}
							</span>
						</a>
					{/each}
				</div>
			{:else}
				<p class="lede">Recent topics will appear here once the forum feed updates.</p>
			{/if}
			<a class="btn btn-light forum-btn" href="https://forum.theeastpacific.com">
				Visit the forum
			</a>
		</div>
	</section>

	<section class="section">
		<div class="container about-strip">
			<div>
				<span class="eyebrow">About</span>
				<h2 class="h2">Getting started.</h2>
				<p class="lede">
					Posts on this site are generated from forum posts, so the article and the
					discussion stay in sync. Read here, then reply on the forum.
				</p>
			</div>
			<div class="about-actions">
				<a class="btn btn-dark" href="https://forum.theeastpacific.com">Visit the forum</a>
				<a class="btn btn-yellow" href="https://tep.one">TEP Hub</a>
				<a class="btn btn-light" href="https://chat.tep.one">ChatTEP</a>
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

	.title {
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

	.forum-list {
		margin-top: 20px;
		border-top: 1px solid var(--line);
	}

	.forum-row {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 14px 0;
		border-bottom: 1px solid var(--line);
	}

	@media (min-width: 700px) {
		.forum-row {
			display: grid;
			grid-template-columns: 1fr auto;
			align-items: baseline;
			gap: 16px;
		}
	}

	.forum-title {
		font-size: 15px;
		font-weight: 600;
		line-height: 1.35;
		transition: color 0.15s ease;
	}

	.forum-row:hover .forum-title {
		color: var(--green);
	}

	.forum-meta {
		font-size: 11px;
		color: var(--muted);
		white-space: nowrap;
	}

	.forum-btn {
		margin-top: 20px;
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
