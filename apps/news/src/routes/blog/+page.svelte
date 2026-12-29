<script lang="ts">
	import SiteHeader from '../../../../../packages/ui/src/components/SiteHeader.svelte';
	import SiteFooter from '../../../../../packages/ui/src/components/SiteFooter.svelte';
	import SectionHeader from '../../../../../packages/ui/src/components/SectionHeader.svelte';
	import { formatDate } from '../../lib/format';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const posts = $derived(data.posts);

	const links = [
		{ href: '/', label: 'Home' },
		{ href: '/blog', label: 'Blog' },
		{ href: '/about', label: 'About' },
		{ href: 'https://forum.theeastpacific.com', label: 'Forum', external: true }
	];
</script>

<svelte:head>
	<title>Blog - The East Pacific</title>
	<meta name="description" content="All news and announcements from The East Pacific." />
</svelte:head>

<SiteHeader label="News" {links} active="/blog" />

<main>
	<section class="head">
		<div class="container">
			<span class="pill">Archive</span>
			<h1 class="title">All posts</h1>
			<p class="desc">Everything synced from the forum's Administrative Announcements category.</p>
		</div>
	</section>

	<section class="section">
		<div class="container">
			<SectionHeader eyebrow="Blog" title="Latest first" />
			<div class="list">
				{#each posts as post}
					<a class="row" href={`/blog/${post.slug}`}>
						<span class="row-date">{formatDate(post.date)}</span>
						<span class="row-title">{post.title}</span>
						<span class="badge">{post.category}</span>
						<span class="row-arrow">-></span>
					</a>
				{:else}
					<p class="lede">No posts yet.</p>
				{/each}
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

	.desc {
		max-width: 560px;
		margin-top: 16px;
		color: var(--muted);
		font-size: 14.5px;
		line-height: 1.65;
	}

	.list {
		margin-top: 20px;
		border-top: 1px solid var(--line);
	}

	.row {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 16px 0;
		border-bottom: 1px solid var(--line);
	}

	.row-date {
		flex: none;
		width: 120px;
		font-size: 11px;
		color: var(--muted);
	}

	.row-title {
		flex: 1;
		font-size: 14px;
		font-weight: 600;
	}

	.row:hover .row-title {
		color: var(--green);
	}

	.row-arrow {
		color: var(--muted);
	}

	@media (max-width: 700px) {
		.row-date {
			display: none;
		}
		.row .badge {
			display: none;
		}
	}
</style>
