<script lang="ts">
	import SiteHeader from '../../../../../../packages/ui/src/components/SiteHeader.svelte';
	import Seo from '../../../../../../packages/ui/src/components/Seo.svelte';
	import SiteFooter from '../../../../../../packages/ui/src/components/SiteFooter.svelte';
	import { formatDate } from '../../../lib/format';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const post = $derived(data.post);

	const articleSchema = $derived(
		JSON.stringify({
			'@context': 'https://schema.org',
			'@type': 'BlogPosting',
			headline: post.title,
			description: post.excerpt,
			datePublished: post.date,
			author: { '@type': 'Person', name: post.author },
			publisher: {
				'@type': 'Organization',
				name: 'The East Pacific',
				url: 'https://tep.one/',
				logo: 'https://tep.one/logo.png'
			},
			mainEntityOfPage: `https://theeastpacific.com/blog/${post.slug}`,
			url: `https://theeastpacific.com/blog/${post.slug}`
		}).replace(/</g, '\\u003c')
	);

	const links = [
		{ href: 'https://tep.one', label: 'TEP Hub', external: true },
		{ href: '/', label: 'News' },
		{ href: 'https://forum.theeastpacific.com', label: 'Forum', external: true },
		{ href: 'https://chat.tep.one', label: 'ChatTEP', external: true }
	];
</script>

<Seo
	title={`${post.title} - TheEastPacific.com`}
	description={post.excerpt || `News from The East Pacific: ${post.title}`}
	url={`https://theeastpacific.com/blog/${post.slug}`}
	type="article"
	siteName="TheEastPacific.com"
	image="https://theeastpacific.com/logo.png"
	publishedTime={post.date}
/>

{@html `<script type="application/ld+json">${articleSchema}</script>`}

<SiteHeader label="TheEastPacific.com" {links} active="/" />

<main>
	<article class="article">
		<div class="container article-inner">
			<a class="back" href="/blog">&larr; All news</a>
			<div class="meta">
				<span class="date">{formatDate(post.date)}</span>
				<span class="author">{post.author}</span>
			</div>
			<h1>{post.title}</h1>
			{#if post.excerpt}
				<p class="excerpt">{post.excerpt}</p>
			{/if}
			<div class="divider"></div>

			<div class="prose">
				{@html post.body}
			</div>

			<div class="article-actions">
				{#if post.discourseUrl}
					<a class="btn btn-dark" href={post.discourseUrl}>Discuss on the forum</a>
				{/if}
				<a class="btn btn-light" href="/blog">Back to news</a>
			</div>
		</div>
	</article>

	<section class="next">
		<div class="container next-inner">
			<div>
				<span class="eyebrow">Keep reading</span>
				<h2 class="h2">More from TEP.</h2>
			</div>
			<div class="next-actions">
				<a class="btn btn-light" href="/blog">All news</a>
				<a class="btn btn-light" href="https://tep.one">TEP Hub</a>
				<a class="btn btn-light" href="https://ledger.theeastpacific.com">Search the Ledger</a>
			</div>
		</div>
	</section>
</main>

<SiteFooter />

<style>
	.article {
		padding: 40px 0 0;
	}

	@media (min-width: 900px) {
		.article {
			padding: 64px 0 0;
		}
	}

	.article-inner {
		max-width: 760px;
	}

	.back {
		display: inline-block;
		margin-bottom: 28px;
		font-size: 12px;
		font-weight: 600;
		color: var(--muted);
	}

	.back:hover {
		color: var(--ink);
	}

	.meta {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 10px;
	}

	.date,
	.author {
		font-size: 11px;
		color: var(--muted);
	}

	h1 {
		margin-top: 16px;
		font-size: clamp(38px, 9vw, 60px);
		line-height: 0.88;
		letter-spacing: -0.04em;
	}

	.excerpt {
		margin-top: 18px;
		max-width: 60ch;
		color: var(--muted);
		font-size: 15px;
		line-height: 1.65;
	}

	.prose {
		margin-top: 32px;
	}

	.prose :global(h1) {
		margin-top: 2rem;
		font-size: 34px;
		line-height: 0.95;
	}

	.prose :global(h2) {
		margin-top: 2rem;
		font-size: 28px;
	}

	.prose :global(h3) {
		margin-top: 1.5rem;
		font-size: 21px;
	}

	.prose :global(p) {
		margin-top: 1rem;
		font-size: 15px;
		line-height: 1.75;
	}

	.prose :global(ul),
	.prose :global(ol) {
		margin-top: 1rem;
		padding-left: 1.2rem;
	}

	.prose :global(li) {
		margin-top: 0.45rem;
		line-height: 1.7;
	}

	.prose :global(a) {
		color: var(--green);
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.prose :global(blockquote) {
		margin: 1.5rem 0 0;
		padding-left: 1rem;
		border-left: 4px solid var(--yellow);
		color: var(--muted);
	}

	.prose :global(.anchor) {
		display: none;
	}

	.prose :global(s) {
		opacity: 0.6;
	}

	.article-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-top: 32px;
		padding-top: 28px;
		border-top: 1px solid var(--line);
	}

	.next {
		margin-top: 64px;
		padding: 48px 0;
		border-top: 1px solid var(--line);
	}

	.next-inner {
		display: grid;
		gap: 20px;
	}

	@media (min-width: 900px) {
		.next-inner {
			grid-template-columns: 1fr auto;
			align-items: end;
		}
	}

	.next-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
</style>
