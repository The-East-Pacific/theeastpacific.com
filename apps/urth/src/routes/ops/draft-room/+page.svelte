<script lang="ts">
	import { onMount } from 'svelte';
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

	interface UsageState {
		limit: number;
		used: number;
		remaining: number;
		resetsAt: number;
		resetsInSeconds: number;
	}

	interface AskModes {
		standard: boolean;
		creative: boolean;
	}

	interface AskCitation {
		id: string;
		category: string;
		question: string;
		shortAnswer: string;
	}

	interface AskAnswer {
		answer: string;
		citations: AskCitation[];
		aiUsed: boolean;
		mode: string;
		provider: string | null;
		notice: string;
	}

	interface MePayload {
		ok: boolean;
		user: { id: string; username: string; avatarUrl: string | null };
		usage: UsageState;
		ai: { configured: boolean; modes: AskModes };
	}

	const entries = faqData as FaqEntry[];
	const categories = ['All', ...Array.from(new Set(entries.map((entry) => entry.category)))];

	let query = $state('');
	let category = $state('All');

	let signedInUser = $state('');
	let usage = $state<UsageState | null>(null);
	let askModes = $state<AskModes>({ standard: false, creative: false });
	let meLoaded = $state(false);

	let askQuestion = $state('');
	let askMode = $state<'standard' | 'creative'>('standard');
	let asking = $state(false);
	let askError = $state('');
	let askAnswer = $state<AskAnswer | null>(null);
	let answerCopied = $state(false);

	const askAvailable = $derived(askModes.standard || askModes.creative);
	const outOfUsage = $derived(usage !== null && usage.remaining <= 0);
	const lowUsage = $derived(usage !== null && usage.remaining > 0 && usage.remaining <= 5);

	const filtered = $derived.by(() => {
		const needle = query.trim().toLowerCase();
		return entries.filter((entry) => {
			if (category !== 'All' && entry.category !== category) return false;
			if (!needle) return true;
			const haystack = [
				entry.id,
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

	function formatReset(seconds: number): string {
		if (!Number.isFinite(seconds) || seconds <= 0) return 'soon';
		const hours = Math.floor(seconds / 3600);
		const minutes = Math.ceil((seconds % 3600) / 60);
		if (hours > 0) return `${hours}h ${minutes}m`;
		return `${minutes}m`;
	}

	function updateUsageFromError(payload: {
		resetAt?: number;
		resetsInSeconds?: number;
	}): void {
		if (!usage || !payload.resetAt) return;
		usage = {
			...usage,
			used: usage.limit,
			remaining: 0,
			resetsAt: payload.resetAt,
			resetsInSeconds: payload.resetsInSeconds ?? usage.resetsInSeconds
		};
	}

	onMount(async () => {
		try {
			const response = await fetch('/api/draft-room/me', { credentials: 'same-origin' });
			if (!response.ok) return;
			const payload = (await response.json()) as MePayload;
			if (!payload?.ok) return;
			signedInUser = payload.user?.username ?? '';
			usage = payload.usage ?? null;
			askModes = payload.ai?.modes ?? { standard: false, creative: false };
			if (!askModes.standard && askModes.creative) askMode = 'creative';
		} catch {
			// Leave the FAQ usable if the account check fails.
		} finally {
			meLoaded = true;
		}
	});

	async function submitAsk(event: SubmitEvent) {
		event.preventDefault();
		const question = askQuestion.trim();
		if (!question || asking || outOfUsage) return;
		asking = true;
		askError = '';
		askAnswer = null;
		answerCopied = false;
		try {
			const response = await fetch('/api/draft-room/ask', {
				method: 'POST',
				credentials: 'same-origin',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ question, mode: askMode })
			});
			const payload = await response.json().catch(() => null);
			if (!response.ok || !payload?.ok) {
				askError = payload?.message || 'Could not get an answer. Try again shortly.';
				if (payload?.error === 'fair_use_limit') {
					updateUsageFromError(payload);
				}
				return;
			}
			askAnswer = {
				answer: payload.answer || '',
				citations: Array.isArray(payload.citations) ? payload.citations : [],
				aiUsed: payload.aiUsed !== false,
				mode: payload.mode || askMode,
				provider: payload.provider?.label ?? null,
				notice: payload.notice || 'AI draft. Not canon.'
			};
			if (payload.usage) usage = payload.usage;
		} catch {
			askError = 'Could not reach Draft Room. Try again shortly.';
		} finally {
			asking = false;
		}
	}

	function answerMarkdown(): string {
		if (!askAnswer) return '';
		const lines = [askAnswer.answer];
		if (askAnswer.citations.length) {
			lines.push('', 'FAQ sources:');
			for (const citation of askAnswer.citations) {
				lines.push(`- [${citation.id}] ${citation.question}`);
			}
		}
		return lines.join('\n');
	}

	async function copyAnswer() {
		if (!askAnswer) return;
		try {
			await navigator.clipboard.writeText(answerMarkdown());
			answerCopied = true;
			window.setTimeout(() => (answerCopied = false), 1800);
		} catch {
			askError = 'Could not copy the answer.';
		}
	}

	function downloadAnswer() {
		if (!askAnswer) return;
		const blob = new Blob([`${answerMarkdown()}\n`], { type: 'text/markdown;charset=utf-8' });
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = 'draft-room-answer.md';
		link.click();
		URL.revokeObjectURL(url);
	}
</script>

<Seo
	title="Draft Room - Urth"
	description="Urth worldbuilding FAQ and Ask for TEP members. Drafts are not canon."
	url="https://urth.tep.one/ops/draft-room"
	noindex={true}
/>

<main class="draft-page">
	<div class="wrap">
		<header class="draft-head">
			<span class="small-caps">Urth · Member workspace</span>
			<h1 class="display-title">Draft Room</h1>
			<p class="privacy-line">
				For TEP members. Drafts are not canon.{#if signedInUser} Signed in as {signedInUser}.{/if}
			</p>
		</header>

		<section class="ask-section" aria-labelledby="ask-title">
			<div class="section-head">
				<div>
					<span class="small-caps">Worldbuilding Ask</span>
					<h2 id="ask-title" class="section-title">Ask Draft Room</h2>
				</div>
				<span class="count">AI draft · not canon</span>
			</div>

			{#if !meLoaded}
				<p class="ask-note">Checking Draft Room access…</p>
			{:else if !askAvailable}
				<p class="ask-note">Ask is not configured yet. Browse the FAQ below.</p>
			{:else}
				<p class="ask-intro">Ask about the FAQ notes. Answers are drafts and are not canon.</p>
				<form class="ask-form" onsubmit={submitAsk}>
					<div class="ask-label-row">
						<label for="ask-question">Question</label>
						<span class="char-count">{askQuestion.length}/800</span>
					</div>
					<textarea
						id="ask-question"
						rows="3"
						maxlength="800"
						bind:value={askQuestion}
						placeholder="How does latitude shape a region’s climate?"
						disabled={asking || outOfUsage}
					></textarea>
					<div class="ask-controls">
						<div class="mode-row" role="group" aria-label="Answer mode">
							{#if askModes.standard}
								<button
									type="button"
									class="mode-button"
									class:active={askMode === 'standard'}
									aria-pressed={askMode === 'standard'}
									disabled={asking || outOfUsage}
									onclick={() => (askMode = 'standard')}
								>
									Standard
								</button>
							{/if}
							{#if askModes.creative}
								<button
									type="button"
									class="mode-button"
									class:active={askMode === 'creative'}
									aria-pressed={askMode === 'creative'}
									disabled={asking || outOfUsage}
									onclick={() => (askMode = 'creative')}
								>
									Creative
								</button>
							{/if}
						</div>
						<button
							class="ask-submit"
							type="submit"
							disabled={asking || outOfUsage || !askQuestion.trim()}
						>
							{asking ? 'Asking…' : 'Ask'}
						</button>
					</div>
				</form>

				{#if outOfUsage}
					<p class="ask-note ask-limit">
						Today’s AI fair-use limit is reached. Resets in {formatReset(usage?.resetsInSeconds ?? 0)}.
						The FAQ remains available below.
					</p>
				{:else if lowUsage}
					<p class="ask-note">Fair use: {usage?.remaining} AI answers left today.</p>
				{:else}
					<p class="ask-note">Free for TEP members. Shared AI capacity; fair-use limits apply.</p>
				{/if}

				{#if askError}
					<p class="ask-error" role="alert">{askError}</p>
				{/if}

				{#if askAnswer}
					<section class="answer-card" aria-live="polite">
						<div class="answer-head">
							<span class="small-caps">{askAnswer.aiUsed ? 'Draft answer' : 'FAQ note'}</span>
							<span class="count">
								{askAnswer.aiUsed ? askAnswer.mode : 'FAQ lookup'}{#if askAnswer.provider} · {askAnswer.provider}{/if}
							</span>
						</div>
						<p class="answer-notice">{askAnswer.notice}</p>
						<div class="answer-output">{askAnswer.answer}</div>
						{#if askAnswer.citations.length}
							<div class="citations">
								<span class="small-caps">FAQ sources</span>
								<ul>
									{#each askAnswer.citations as citation (citation.id)}
										<li>
											<a class="text-link" href={`#faq-${citation.id}`}>
												[{citation.id}] {citation.question}
											</a>
										</li>
									{/each}
								</ul>
							</div>
						{/if}
						<div class="answer-actions">
							<button type="button" class="text-button" onclick={copyAnswer}>
								{answerCopied ? 'Copied' : 'Copy answer'}
							</button>
							<button type="button" class="text-button" onclick={downloadAnswer}>
								Download .md
							</button>
						</div>
					</section>
				{/if}
			{/if}
		</section>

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
						<details class="faq-entry" id={`faq-${entry.id}`}>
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
			Draft Room notes are a starting point. Ask answers are drafts, not canon.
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

	.ask-section {
		padding-top: 22px;
		padding-bottom: 22px;
		border-bottom: 1px solid var(--line);
	}

	.ask-intro,
	.ask-note {
		margin: 8px 0 0;
		color: var(--muted);
		font-size: 12.5px;
		line-height: 1.6;
	}

	.ask-note.ask-limit {
		color: var(--ink);
	}

	.ask-form {
		margin-top: 12px;
	}

	.ask-label-row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 8px;
		margin-bottom: 5px;
	}

	.ask-form label {
		color: var(--muted);
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.char-count {
		color: var(--muted);
		font-size: 10.5px;
	}

	.ask-form textarea {
		width: 100%;
		min-height: 82px;
		padding: 9px 11px;
		border: 1px solid var(--line);
		border-radius: 2px;
		background: #fff;
		color: var(--ink);
		font: inherit;
		font-size: 13px;
		line-height: 1.55;
		resize: vertical;
	}

	.ask-form textarea:focus {
		outline: 2px solid var(--green);
		outline-offset: 1px;
	}

	.ask-controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 8px 12px;
		margin-top: 8px;
	}

	.mode-row {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.mode-button,
	.text-button {
		padding: 5px 10px;
		border: 1px solid var(--line);
		border-radius: 2px;
		background: #fff;
		color: var(--muted);
		font: inherit;
		font-size: 11px;
		font-weight: 600;
		cursor: pointer;
	}

	.mode-button:hover,
	.text-button:hover {
		color: var(--ink);
	}

	.mode-button.active {
		border-color: var(--green);
		color: var(--ink);
	}

	.mode-button:disabled,
	.text-button:disabled,
	.ask-submit:disabled {
		cursor: not-allowed;
		opacity: 0.55;
	}

	.ask-submit {
		padding: 7px 15px;
		border: 1px solid var(--green);
		border-radius: 2px;
		background: var(--green);
		color: #fff;
		font: inherit;
		font-size: 12px;
		font-weight: 700;
		cursor: pointer;
	}

	.ask-error {
		margin: 10px 0 0;
		color: #8a1f1f;
		font-size: 12.5px;
		line-height: 1.55;
	}

	.answer-card {
		margin-top: 14px;
		padding: 13px 15px 12px;
		border: 1px solid var(--line);
		border-top: 2px solid var(--ink);
		background: #fff;
	}

	.answer-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 4px 12px;
	}

	.answer-notice {
		margin: 3px 0 10px;
		color: var(--muted);
		font-size: 11px;
		line-height: 1.5;
	}

	.answer-output {
		color: var(--ink);
		font-size: 13.5px;
		line-height: 1.65;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.citations {
		margin-top: 12px;
		padding-top: 10px;
		border-top: 1px solid var(--line);
	}

	.citations ul {
		margin: 6px 0 0;
		padding-left: 1.1rem;
		color: var(--muted);
		font-size: 12px;
		line-height: 1.6;
	}

	.citations li + li {
		margin-top: 3px;
	}

	.answer-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin-top: 11px;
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
		.ask-section,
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
