<script lang="ts">
	import Seo from '../../../../../../packages/ui/src/components/Seo.svelte';
	import faqData from '../../../lib/data/worldbuilding-faq.json';

	interface FaqEntry {
		id: string;
		category: string;
		question: string;
		shortAnswer: string;
		details: string;
		examples: string[];
		sources: string[];
		updated: string;
		reviewed: string;
	}

	const entries = faqData as FaqEntry[];
	const categories = ['All', ...Array.from(new Set(entries.map((entry) => entry.category)))];

	let query = $state('');
	let category = $state('All');

	const filtered = $derived.by(() => {
		const needle = query.trim().toLowerCase();
		return entries.filter((entry) => {
			if (category !== 'All' && entry.category !== category) return false;
			if (!needle) return true;
			const haystack = [
				entry.question,
				entry.shortAnswer,
				entry.details,
				entry.category,
				...entry.examples
			]
				.join(' ')
				.toLowerCase();
			return haystack.includes(needle);
		});
	});

	function openFirst(event: SubmitEvent) {
		event.preventDefault();
	}
</script>

<Seo
	title="Draft Room — Urth"
	description="Private maintainer workspace for Urth worldbuilding notes."
	url="https://urth.tep.one/ops/draft-room"
	noindex={true}
/>

<main class="draft-page">
	<div class="wrap">
		<header class="draft-head">
			<span class="small-caps">Urth · Maintainer workspace</span>
			<h1 class="display-title">Draft Room</h1>
			<p class="privacy-line">Private working area. Drafts are not canon.</p>
		</header>

		<section class="faq-section" aria-labelledby="faq-title">
			<div class="section-head">
				<div>
					<span class="small-caps">Worldbuilding FAQ</span>
					<h2 id="faq-title" class="section-title">Foundation notes</h2>
				</div>
				<span class="count">{filtered.length} of {entries.length} entries</span>
			</div>

			<form class="search-form" onsubmit={openFirst} role="search">
				<label for="faq-search">Search FAQ</label>
				<input
					id="faq-search"
					type="search"
					bind:value={query}
					placeholder="Climate, rivers, cities, economy…"
					autocomplete="off"
				/>
			</form>

			<div class="category-row" role="group" aria-label="Filter by category">
				{#each categories as item (item)}
					<button
						type="button"
						class="category-button"
						class:active={category === item}
						aria-pressed={category === item}
						onclick={() => (category = item)}
					>
						{item}
					</button>
				{/each}
			</div>

			{#if filtered.length === 0}
				<p class="empty-note">No FAQ entries match that search.</p>
			{:else}
				<div class="faq-list">
					{#each filtered as entry (entry.id)}
						<details class="faq-entry">
							<summary>
								<span class="entry-category">{entry.category}</span>
								<span class="entry-question">{entry.question}</span>
							</summary>
							<div class="entry-body">
								<p class="short-answer">{entry.shortAnswer}</p>
								<p>{entry.details}</p>
								{#if entry.examples.length}
									<ul class="examples">
										{#each entry.examples as example}
											<li>{example}</li>
										{/each}
									</ul>
								{/if}
								{#if entry.sources.length}
									<p class="entry-meta">
										Sources:
										{#each entry.sources as source, index}
											<a class="text-link" href={source} target="_blank" rel="noopener">source {index + 1} ↗</a>{#if index < entry.sources.length - 1}{' '}·{' '}{/if}
										{/each}
									</p>
								{/if}
								<p class="entry-meta">Updated {entry.updated} · {entry.reviewed}</p>
							</div>
						</details>
					{/each}
				</div>
			{/if}
		</section>

		<p class="draft-foot">
			Seed notes for the hidden Draft Room. Ask and climate modes will build on this FAQ.
		</p>
	</div>
</main>

<style>
	.draft-page {
		min-height: 100vh;
		padding: 32px 0 46px;
		background: var(--paper);
	}

	.draft-head {
		padding-bottom: 18px;
		border-bottom: 1px solid var(--line);
	}

	.draft-head .display-title {
		margin: 8px 0 8px;
	}

	.privacy-line {
		margin: 0;
		color: var(--muted);
		font-size: 12.5px;
		line-height: 1.6;
	}

	.faq-section {
		padding-top: 22px;
	}

	.section-head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 8px 16px;
		margin-bottom: 12px;
	}

	.section-head .section-title {
		margin: 4px 0 0;
	}

	.count {
		color: var(--muted);
		font-size: 11.5px;
	}

	.search-form {
		margin-bottom: 10px;
	}

	.search-form label {
		display: block;
		margin-bottom: 5px;
		color: var(--muted);
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.search-form input {
		width: 100%;
		min-height: 38px;
		padding: 0 11px;
		border: 1px solid var(--line);
		border-radius: 2px;
		background: #fff;
		color: var(--ink);
		font: inherit;
		font-size: 13px;
	}

	.search-form input:focus {
		outline: 2px solid var(--green);
		outline-offset: 1px;
	}

	.category-row {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin: 10px 0 16px;
	}

	.category-button {
		padding: 4px 9px;
		border: 1px solid var(--line);
		border-radius: 2px;
		background: #fff;
		color: var(--muted);
		font: inherit;
		font-size: 11px;
		font-weight: 600;
		cursor: pointer;
	}

	.category-button:hover {
		color: var(--ink);
	}

	.category-button.active {
		border-color: var(--green);
		color: var(--ink);
	}

	.faq-list {
		border-top: 1px solid var(--ink);
	}

	.faq-entry {
		border-bottom: 1px solid var(--line);
		background: #fff;
	}

	.faq-entry summary {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 5px 12px;
		padding: 11px 12px;
		cursor: pointer;
		list-style-position: inside;
	}

	.faq-entry summary::marker {
		color: var(--green);
	}

	.entry-category {
		color: var(--muted);
		font-size: 9.5px;
		font-weight: 800;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		white-space: nowrap;
	}

	.entry-question {
		color: var(--ink);
		font-family: var(--font-display);
		font-size: 18px;
		font-weight: 900;
		line-height: 1.15;
	}

	.entry-body {
		padding: 0 14px 14px 28px;
		color: var(--muted);
		font-size: 13px;
		line-height: 1.68;
	}

	.entry-body p {
		margin: 0 0 8px;
	}

	.short-answer {
		color: var(--ink);
		font-weight: 600;
	}

	.examples {
		margin: 0 0 8px;
		padding-left: 1.15rem;
		line-height: 1.6;
	}

	.examples li + li {
		margin-top: 3px;
	}

	.entry-meta {
		margin: 0 !important;
		color: var(--muted);
		font-size: 11px;
	}

	.empty-note {
		padding: 16px 0;
		color: var(--muted);
		font-size: 13px;
	}

	.draft-foot {
		margin: 20px 0 0;
		color: var(--muted);
		font-size: 11.5px;
		line-height: 1.6;
	}

	@media print {
		.search-form,
		.category-row,
		.draft-foot {
			display: none;
		}

		.faq-entry {
			break-inside: avoid;
		}
	}
</style>
