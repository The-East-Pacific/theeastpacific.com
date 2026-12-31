<script lang="ts">
	import { onMount } from 'svelte';
	import Seo from '../../../../../../packages/ui/src/components/Seo.svelte';
	import SiteFooter from '../../../../../../packages/ui/src/components/SiteFooter.svelte';
	import UrthHeader from '../../../lib/components/UrthHeader.svelte';
	import { checkPage, type PageCheckResult, type Severity } from '../../../lib/checker';

	interface CheckApiResponse {
		ok: boolean;
		error?: string;
		message?: string;
		title?: string;
		revid?: number;
		timestamp?: string;
		wikitext?: string;
		wikiUrl?: string;
		revisionUrl?: string;
	}

	interface ResultMeta {
		revid: number;
		timestamp: string;
		wikiUrl: string;
		revisionUrl: string;
	}

	interface AiFinding {
		field: string;
		note: string;
		quote: string;
		severity: Severity;
	}

	interface AiCheckResponse {
		ok: boolean;
		error?: string;
		message?: string;
		findings?: AiFinding[];
		dropped?: number;
		model_label?: string;
	}

	const samples = [
		{ label: 'Free Pax States', url: 'https://tep.wiki/wiki/Free_Pax_States' },
		{ label: 'Packilvania', url: 'https://tep.wiki/wiki/Packilvania' },
		{ label: 'Great Morstaybishlia', url: 'https://tep.wiki/wiki/Great_Morstaybishlia' },
		{ label: 'Kuter Kebir', url: 'https://tep.wiki/wiki/Kuter_Kebir' }
	];

	const SEVERITY_LABEL: Record<Severity, string> = {
		high: 'High',
		medium: 'Medium',
		low: 'Low',
		info: 'Info'
	};
	const SEVERITIES: Severity[] = ['high', 'medium', 'low', 'info'];

	let input = $state('');
	let loading = $state(false);
	let error = $state('');
	let result = $state<PageCheckResult | null>(null);
	let meta = $state<ResultMeta | null>(null);
	let issueFilter = $state<Severity | 'all'>('all');
	let aiLoading = $state(false);
	let aiError = $state('');
	let aiChecked = $state(false);
	let aiFindings = $state<AiFinding[] | null>(null);
	let aiDropped = $state(0);
	let aiModelLabel = $state('LFM3-1.7B');

	const filters = $derived(
		result
			? (
					[
						{ value: 'all' as const, label: 'All', count: result.issues.length },
						...SEVERITIES.map((severity) => ({
							value: severity,
							label: SEVERITY_LABEL[severity],
							count: result!.issues.filter((item) => item.severity === severity).length
						}))
					] as Array<{ value: Severity | 'all'; label: string; count: number }>
				).filter((item) => item.value === 'all' || item.count > 0)
			: []
	);

	const visibleIssues = $derived(
		result
			? issueFilter === 'all'
				? result.issues
				: result.issues.filter((item) => item.severity === issueFilter)
			: []
	);

	function resetAi() {
		aiLoading = false;
		aiError = '';
		aiChecked = false;
		aiFindings = null;
		aiDropped = 0;
	}

	async function runCheck(rawInput: string) {
		const value = rawInput.trim();
		error = '';
		resetAi();
		if (!value) {
			error = 'Paste a TEPwiki article link.';
			result = null;
			meta = null;
			return;
		}
		loading = true;
		result = null;
		meta = null;
		try {
			const response = await fetch(`/api/check?url=${encodeURIComponent(value)}`);
			let payload: CheckApiResponse;
			try {
				payload = (await response.json()) as CheckApiResponse;
			} catch {
				throw new Error('The check service returned an unreadable response.');
			}
			if (!response.ok || !payload.ok || !payload.title || typeof payload.wikitext !== 'string') {
				error = payload.message || 'Could not check that page.';
				return;
			}
			const checked = checkPage(payload.title, payload.wikitext);
			result = checked;
			meta = {
				revid: payload.revid ?? 0,
				timestamp: payload.timestamp ?? '',
				wikiUrl: payload.wikiUrl ?? `https://tep.wiki/wiki/${encodeURIComponent(payload.title.replaceAll(' ', '_'))}`,
				revisionUrl: payload.revisionUrl ?? payload.wikiUrl ?? 'https://tep.wiki'
			};
			issueFilter = 'all';
			resetAi();
			if (typeof window !== 'undefined') {
				const params = new URLSearchParams(window.location.search);
				params.set('url', meta.wikiUrl);
				window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
			}
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not reach the check service. Try again in a moment.';
		} finally {
			loading = false;
		}
	}

	async function runAiCheck() {
		if (!result || !meta || aiLoading) return;
		aiLoading = true;
		aiError = '';
		aiChecked = false;
		aiFindings = null;
		aiDropped = 0;
		try {
			const response = await fetch('/api/ai-check', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					url: meta.wikiUrl,
					existing_codes: result.issues.map((issue) => issue.code).join(',')
				})
			});
			let payload: AiCheckResponse;
			try {
				payload = (await response.json()) as AiCheckResponse;
			} catch {
				throw new Error('The AI service returned an unreadable response.');
			}
			if (!response.ok || !payload.ok) {
				aiError = payload.message || 'AI cross-check is not available right now.';
				return;
			}
			aiFindings = Array.isArray(payload.findings) ? payload.findings : [];
			aiDropped = payload.dropped ?? 0;
			aiModelLabel = payload.model_label || 'LFM3-1.7B';
			aiChecked = true;
		} catch (err) {
			aiError = err instanceof Error ? err.message : 'Could not reach the AI service.';
		} finally {
			aiLoading = false;
		}
	}

	function submit(event: SubmitEvent) {
		event.preventDefault();
		void runCheck(input);
	}

	function runSample(url: string) {
		input = url;
		void runCheck(url);
	}

	onMount(() => {
		const params = new URLSearchParams(window.location.search);
		const shared = params.get('url');
		if (shared) {
			input = shared;
			void runCheck(shared);
		}
	});
</script>

<Seo
	title="Snapshot Check — read a TEPwiki infobox"
	description="Paste a TEPwiki article link to pull its infobox facts and run basic sanity checks on the numbers."
	url="https://urth.tep.one/snapshot/check"
/>

<UrthHeader active="/snapshot/check" />

<main class="check-page">
	<div class="wrap">
		<header class="page-head">
			<span class="small-caps">Snapshot Check</span>
			<h1 class="display-title">Check a TEPwiki page.</h1>
			<p class="lede">
				Paste a TEPwiki article link to pull the page’s infobox facts and run basic sanity checks on
				the numbers. Every result links back to the revision it came from.
			</p>
		</header>

		<form class="check-form" onsubmit={submit}>
			<label for="wiki-url">TEPwiki link or page title</label>
			<div class="input-row">
				<input
					id="wiki-url"
					type="text"
					bind:value={input}
					placeholder="https://tep.wiki/wiki/Free_Pax_States"
					autocomplete="off"
					spellcheck="false"
				/>
				<button class="btn btn-yellow" type="submit" disabled={loading}>
					{loading ? 'Checking…' : 'Check page'}
				</button>
			</div>
			<p class="samples">
				<span>Try:</span>
				{#each samples as sample, index (sample.url)}
					<button type="button" class="sample-link" onclick={() => runSample(sample.url)}>{sample.label}</button>
					{#if index < samples.length - 1}<span class="dot">·</span>{/if}
				{/each}
			</p>
		</form>

		{#if error}
			<div class="error-box" role="alert">{error}</div>
		{/if}
		{#if loading}
			<p class="loading-note" role="status">Reading the current TEPwiki revision…</p>
		{/if}

		{#if result && meta}
			<article class="result">
				<header class="result-head">
					<div>
						<span class="small-caps">Result · {result.kindLabel}</span>
						<h2>{result.title}</h2>
					</div>
					<p class="source-line">
						<a href={meta.wikiUrl} target="_blank" rel="noopener">TEPwiki ↗</a>
						<span>·</span>
						<a href={meta.revisionUrl} target="_blank" rel="noopener">revision {meta.revid}</a>
						{#if meta.timestamp}<span>· {meta.timestamp.slice(0, 10)}</span>{/if}
					</p>
				</header>

				<p class="summary-line">
					{result.facts.length} facts read · {result.issues.length === 0
						? 'no checks flagged'
						: `${result.issues.length} ${result.issues.length === 1 ? 'check' : 'checks'} flagged (${result.counts.high} high, ${result.counts.medium} medium, ${result.counts.low} low, ${result.counts.info} info)`}
				</p>

				<section class="result-section">
					<h2 class="section-title">Checks</h2>
					{#if result.issues.length === 0}
						<p class="muted">
							No arithmetic or format checks were raised. This does not certify the page; it means
							nothing tripped in this pass.
						</p>
					{:else}
						<div class="filters" role="group" aria-label="Filter checks by severity">
							{#each filters as item (item.value)}
								<button
									type="button"
									class="filter-link"
									class:active={issueFilter === item.value}
									aria-pressed={issueFilter === item.value}
									onclick={() => (issueFilter = item.value)}
								>
									{item.label} ({item.count})
								</button>
							{/each}
						</div>
						<div class="issue-list">
							{#each visibleIssues as issue (issue.code + issue.message)}
								<article
									class="issue-item"
									class:high={issue.severity === 'high'}
									class:medium={issue.severity === 'medium'}
									class:low={issue.severity === 'low'}
									class:info={issue.severity === 'info'}
								>
									<p class="issue-meta">
										<span class="issue-severity">{SEVERITY_LABEL[issue.severity]}</span>
										<span class="issue-code">{issue.code}</span>
									</p>
									<p class="issue-message">{issue.message}</p>
									{#if issue.suggestion}
										<p class="issue-action"><strong>What to check:</strong> {issue.suggestion}</p>
									{/if}
								</article>
							{/each}
						</div>
					{/if}
				</section>

				<section class="result-section ai-section">
					<div class="ai-head">
						<h2 class="section-title">AI cross-check</h2>
						<span class="small-caps">{aiModelLabel} · self-hosted · optional</span>
					</div>
					<p class="ai-copy">
						Ask a small model running on our own Modal deployment to look for factual mismatches inside
						this page that the rules above do not catch. It reads only this public TEPwiki page,
						returns short notes with exact quotes, and never changes the data. The Worker drops any
						finding whose quote cannot be matched to the page. Findings can still be wrong.
					</p>
					<button class="btn btn-light btn-sm" type="button" onclick={runAiCheck} disabled={aiLoading}>
						{aiLoading
							? 'Reading the page…'
							: aiChecked
								? 'Run cross-check again'
								: 'Run AI cross-check'}
					</button>
					{#if aiError}
						<p class="ai-message error" role="alert">{aiError}</p>
					{/if}
					{#if aiChecked}
						{#if aiFindings && aiFindings.length === 0}
							<p class="muted ai-result-note">
								The model returned no additional findings with verified quotes.
							</p>
						{:else if aiFindings}
							<div class="ai-findings">
								{#each aiFindings as finding}
									<article
										class="ai-finding"
										class:high={finding.severity === 'high'}
										class:medium={finding.severity === 'medium'}
										class:low={finding.severity === 'low'}
										class:info={finding.severity === 'info'}
									>
										<p class="issue-meta">
											<span class="issue-severity">{SEVERITY_LABEL[finding.severity] ?? finding.severity}</span>
											<span class="issue-code">{finding.field}</span>
										</p>
										<p class="ai-note">{finding.note}</p>
										<blockquote class="ai-quote">“{finding.quote}”</blockquote>
									</article>
								{/each}
							</div>
						{/if}
						{#if aiDropped > 0}
							<p class="ai-message">
								Dropped {aiDropped} {aiDropped === 1 ? 'suggestion' : 'suggestions'} whose quote could not be
								matched to the page.
							</p>
						{/if}
					{/if}
				</section>

				<section class="result-section">
					<h2 class="section-title">Infobox facts</h2>
					{#if result.facts.length === 0}
						<p class="muted">No infobox fields were found on this page.</p>
					{:else}
						<div class="table-wrap">
							<table>
								<thead>
									<tr>
										<th scope="col">Field</th>
										<th scope="col">Value</th>
										<th scope="col">Infobox parameter</th>
									</tr>
								</thead>
								<tbody>
									{#each result.facts as fact (fact.key)}
										<tr>
											<td>{fact.label}</td>
											<td>{fact.value}</td>
											<td><code>{fact.source ?? '—'}</code></td>
										</tr>
									{/each}
								</tbody>
							</table>
						</div>
					{/if}
				</section>

				<p class="result-note">
					Snapshot Check reads the current public TEPwiki infobox and runs deterministic arithmetic
					and format checks. Values are shown as written; nothing is auto-corrected. No AI model is
					used.
				</p>
			</article>
		{/if}

		<section class="about-check">
			<h2 class="section-title">How this check works</h2>
			<ul class="plain-list">
				<li>
					<strong>Reads one current revision.</strong> The link is resolved through the public
					TEPwiki API; nothing is stored by this site.
				</li>
				<li>
					<strong>Checks the numbers.</strong> Area conversions, population density, GDP total
					versus per-capita × population, population fields that look like years, Gini and HDI
					ranges, currency code format and missing core infobox fields.
				</li>
				<li>
					<strong>Flags are questions, not verdicts.</strong> Missing fields stay blank and nothing
					is rewritten. A clean pass means only that no rule tripped.
				</li>
				<li>
					<strong>Related tools:</strong> <a class="text-link" href="/snapshot">Urth Snapshot</a>
					cards, and <a class="text-link" href="/how-it-works">how these tools work</a>.
				</li>
			</ul>
		</section>
	</div>
</main>

<SiteFooter />

<style>
	.check-page {
		padding: 32px 0 46px;
	}

	@media (min-width: 800px) {
		.check-page {
			padding: 42px 0 56px;
		}
	}

	.page-head {
		padding-bottom: 18px;
		border-bottom: 1px solid var(--line);
	}

	.page-head .display-title {
		margin-top: 8px;
	}

	.check-form {
		padding: 20px 0 18px;
		border-bottom: 1px solid var(--line);
	}

	.check-form label {
		display: block;
		margin-bottom: 6px;
		color: var(--muted);
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.input-row {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.input-row input {
		flex: 1 1 360px;
		min-width: 0;
		min-height: 40px;
		padding: 0 11px;
		border: 1px solid var(--line);
		border-radius: 2px;
		background: #fff;
		color: var(--ink);
		font: inherit;
		font-size: 13.5px;
	}

	.input-row input:focus {
		outline: 2px solid var(--green);
		outline-offset: 1px;
	}

	.input-row .btn:disabled {
		opacity: 0.55;
		cursor: wait;
	}

	.samples {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 6px;
		align-items: baseline;
		margin: 10px 0 0;
		color: var(--muted);
		font-size: 11.5px;
	}

	.sample-link {
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--green);
		font: inherit;
		font-size: 11.5px;
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 2px;
		cursor: pointer;
	}

	.sample-link:hover {
		color: var(--ink);
	}

	.dot {
		color: var(--line);
	}

	.error-box {
		margin-top: 16px;
		padding: 10px 12px;
		border-left: 3px solid var(--yellow);
		background: #fff;
		color: var(--ink);
		font-size: 12.5px;
		line-height: 1.6;
	}

	.loading-note {
		margin: 16px 0 0;
		color: var(--muted);
		font-size: 12.5px;
	}

	.result {
		padding-top: 22px;
	}

	.result-head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 8px 20px;
	}

	.result-head h2 {
		margin: 5px 0 0;
		font-family: var(--font-display);
		font-size: clamp(28px, 4.5vw, 38px);
		font-weight: 900;
		line-height: 1;
		letter-spacing: -0.025em;
	}

	.source-line {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin: 0;
		color: var(--muted);
		font-size: 11.5px;
	}

	.source-line a {
		color: var(--green);
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.summary-line {
		margin: 10px 0 0;
		padding: 8px 0 9px;
		border-top: 1px solid var(--line);
		border-bottom: 1px solid var(--line);
		color: var(--muted);
		font-size: 12px;
	}

	.result-section {
		padding: 22px 0 4px;
	}

	.muted {
		max-width: 680px;
		margin: 0;
		color: var(--muted);
		font-size: 12.5px;
		line-height: 1.65;
	}

	.filters {
		display: flex;
		flex-wrap: wrap;
		gap: 14px;
		margin: 12px 0 4px;
		padding-bottom: 8px;
		border-bottom: 1px solid var(--line);
	}

	.filter-link {
		padding: 0 0 2px;
		border: 0;
		border-bottom: 2px solid transparent;
		background: transparent;
		color: var(--muted);
		font-size: 12px;
		font-weight: 600;
		cursor: pointer;
	}

	.filter-link:hover {
		color: var(--ink);
	}

	.filter-link.active {
		border-bottom-color: var(--green);
		color: var(--ink);
		font-weight: 700;
	}

	.issue-item {
		padding: 12px 0 13px 12px;
		border-top: 1px solid var(--line);
		border-left: 3px solid var(--line);
	}

	.issue-item:first-child {
		border-top: 0;
	}

	.issue-item.high {
		border-left-color: var(--ink);
	}

	.issue-item.medium {
		border-left-color: var(--yellow);
	}

	.issue-item.low {
		border-left-color: var(--teal);
	}

	.issue-meta {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 0 0 4px;
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.issue-severity {
		color: var(--ink);
	}

	.issue-code {
		color: var(--muted);
		font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
		font-size: 9.5px;
		font-weight: 500;
		letter-spacing: 0.02em;
	}

	.issue-message {
		max-width: 840px;
		margin: 0 0 4px;
		font-size: 13px;
		line-height: 1.62;
	}

	.issue-action {
		max-width: 840px;
		margin: 0;
		color: var(--muted);
		font-size: 12px;
		line-height: 1.6;
	}

	.issue-action strong {
		color: var(--ink);
	}

	.ai-section {
		padding-bottom: 20px;
		border-bottom: 1px solid var(--line);
	}

	.ai-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 4px 14px;
	}

	.ai-head .small-caps {
		color: var(--muted);
	}

	.ai-copy {
		max-width: 760px;
		margin: 0 0 12px;
		color: var(--muted);
		font-size: 12.5px;
		line-height: 1.68;
	}

	.ai-section .btn:disabled {
		opacity: 0.55;
		cursor: wait;
	}

	.ai-message {
		margin: 11px 0 0;
		padding: 8px 10px;
		border-left: 3px solid var(--line);
		background: #fff;
		color: var(--muted);
		font-size: 12px;
		line-height: 1.6;
	}

	.ai-message.error {
		border-left-color: var(--yellow);
		color: var(--ink);
	}

	.ai-result-note {
		margin-top: 12px;
	}

	.ai-findings {
		margin-top: 12px;
	}

	.ai-finding {
		padding: 10px 0 11px 12px;
		border-top: 1px solid var(--line);
		border-left: 3px solid var(--line);
	}

	.ai-finding.high {
		border-left-color: var(--ink);
	}

	.ai-finding.medium {
		border-left-color: var(--yellow);
	}

	.ai-finding.low {
		border-left-color: var(--teal);
	}

	.ai-finding.info {
		border-left-color: var(--line);
	}

	.ai-note {
		max-width: 780px;
		margin: 0 0 5px;
		font-size: 13px;
		line-height: 1.62;
	}

	.ai-quote {
		max-width: 780px;
		margin: 0;
		padding-left: 10px;
		border-left: 2px solid var(--line);
		color: var(--muted);
		font-size: 12px;
		font-style: italic;
		line-height: 1.6;
		overflow-wrap: anywhere;
	}

	.table-wrap {
		margin-top: 10px;
		overflow-x: auto;
		border-top: 1px solid var(--line);
	}

	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 12px;
		line-height: 1.55;
	}

	th,
	td {
		padding: 7px 12px 7px 0;
		border-bottom: 1px solid var(--line);
		text-align: left;
		vertical-align: top;
		overflow-wrap: anywhere;
	}

	th {
		color: var(--muted);
		font-size: 9.5px;
		font-weight: 800;
		letter-spacing: 0.09em;
		text-transform: uppercase;
	}

	td:first-child {
		width: 28%;
		font-weight: 600;
	}

	td:nth-child(2) {
		width: 46%;
	}

	td code {
		color: var(--muted);
		font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
		font-size: 10px;
	}

	.result-note {
		margin: 20px 0 0;
		padding-top: 12px;
		border-top: 1px solid var(--line);
		color: var(--muted);
		font-size: 11.5px;
		line-height: 1.65;
	}

	.about-check {
		margin-top: 24px;
		padding-top: 22px;
		border-top: 1px solid var(--ink);
	}

	.about-check .plain-list {
		margin-top: 10px;
	}

	@media (max-width: 600px) {
		td:first-child {
			width: 34%;
		}

		td:nth-child(2) {
			width: 42%;
		}
	}
</style>
