<script lang="ts">
	import SiteHeader from '../../../../../packages/ui/src/components/SiteHeader.svelte';
	import Seo from '../../../../../packages/ui/src/components/Seo.svelte';
	import SiteFooter from '../../../../../packages/ui/src/components/SiteFooter.svelte';
	import type { Doc } from '../content';

	let {
		doc,
		breadcrumb,
		nav,
		active
	}: {
		doc: Doc;
		breadcrumb: string;
		nav: Array<{ href: string; label: string }>;
		active: string;
	} = $props();

	const links = [
		{ href: '/', label: 'TEP Hub' },
		{ href: 'https://theeastpacific.com', label: 'News', external: true },
		{ href: 'https://forum.theeastpacific.com', label: 'Forum', external: true },
		{ href: 'https://chat.tep.one', label: 'ChatTEP', external: true }
	];
</script>

<Seo
	title={`${doc.title} - TEP Hub`}
	description={doc.description || `${doc.title} information for the TEP community.`}
	url={`https://tep.one${active}`}
	siteName="TEP Hub"
	image="https://tep.one/logo.png"
/>

<SiteHeader name="TEP Hub" label="Community Portal" {links} active="/" />

<main>
	<div class="container doc-head">
		<a class="back" href="/">&larr; Back to TEP Hub</a>
		<span class="eyebrow">{breadcrumb}</span>
		<h1>{doc.title}</h1>
		{#if doc.description}
			<p class="desc">{doc.description}</p>
		{/if}
		<div class="divider"></div>
	</div>

	<div class="container doc-body">
		<aside class="sidebar" aria-label="Pages">
			<span class="eyebrow">Pages</span>
			{#each nav as item}
				<a class:active={item.href === active} href={item.href}>{item.label}</a>
			{/each}
		</aside>

		<div class="prose">
			{@html doc.html}
		</div>
	</div>
</main>

<SiteFooter />

<style>
	.doc-head {
		padding: 40px 0 24px;
	}

	.back {
		display: inline-block;
		margin-bottom: 20px;
		font-size: 12px;
		font-weight: 600;
		color: var(--muted);
	}

	.back:hover {
		color: var(--ink);
	}

	h1 {
		margin-top: 10px;
		font-size: clamp(36px, 9vw, 58px);
		line-height: 0.9;
		letter-spacing: -0.04em;
	}

	.desc {
		max-width: 64ch;
		margin-top: 14px;
		color: var(--muted);
		font-size: 14.5px;
		line-height: 1.65;
	}

	.doc-body {
		display: grid;
		gap: 32px;
		padding-bottom: 64px;
	}

	@media (min-width: 900px) {
		.doc-body {
			grid-template-columns: 220px 1fr;
			gap: 48px;
		}
	}

	.sidebar {
		display: flex;
		flex-direction: column;
		gap: 2px;
		align-self: start;
		padding-top: 8px;
		border-top: 1px solid var(--line);
	}

	.sidebar a {
		padding: 9px 0;
		border-bottom: 1px solid var(--line);
		font-size: 13px;
		font-weight: 600;
		color: var(--muted);
	}

	.sidebar a:hover {
		color: var(--ink);
	}

	.sidebar a.active {
		color: var(--ink);
		box-shadow: inset 2px 0 0 var(--green);
		padding-left: 10px;
	}

	.prose {
		max-width: 720px;
	}

	.prose :global(h1) {
		margin-top: 2rem;
		font-size: 34px;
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
</style>
