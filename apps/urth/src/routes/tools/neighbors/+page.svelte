<script lang="ts">
	import { onMount } from 'svelte';
	import Seo from '../../../../../../packages/ui/src/components/Seo.svelte';
	import { checkPage, type CheckFact, type PageCheckResult } from '../../../lib/checker';

	interface CheckApiResponse {
		ok: boolean;
		error?: string;
		message?: string;
		title?: string;
		pageid?: number;
		revid?: number;
		timestamp?: string;
		wikitext?: string;
		wikiUrl?: string;
		revisionUrl?: string;
	}

	type RowKey =
		| 'government'
		| 'capital'
		| 'population'
		| 'area'
		| 'density'
		| 'gdp'
		| 'gdpPerCapita'
		| 'currency'
		| 'iso';

	interface NeighborPage {
		title: string;
		kindLabel: string;
		revid: number;
		timestamp: string;
		wikiUrl: string;
		revisionUrl: string;
		values: Record<RowKey, string>;
	}

	interface BriefSlot {
		value: string;
		quote: string;
	}

	interface NeighborBrief {
		government: BriefSlot;
		geography: BriefSlot;
		populationEconomy: BriefSlot;
		context: BriefSlot;
	}

	interface BriefResult {
		ok: boolean;
		title: string;
		revid?: number;
		timestamp?: string;
		wikiUrl?: string;
		revisionUrl?: string;
		truncated?: boolean;
		dropped?: number;
		brief?: NeighborBrief;
		error?: string;
		message?: string;
	}

	interface BriefApiResponse {
		ok: boolean;
		error?: string;
		message?: string;
		recipe?: string;
		model?: string;
		results?: BriefResult[];
	}

	type BriefFieldKey = keyof NeighborBrief;

	const ROWS: Array<{ key: RowKey; label: string }> = [
		{ key: 'government', label: 'Government' },
		{ key: 'capital', label: 'Capital' },
		{ key: 'population', label: 'Population' },
		{ key: 'area', label: 'Area' },
		{ key: 'density', label: 'Density' },
		{ key: 'gdp', label: 'GDP (nominal)' },
		{ key: 'gdpPerCapita', label: 'GDP per capita' },
		{ key: 'currency', label: 'Currency' },
		{ key: 'iso', label: 'ISO code' }
	];

	const BRIEF_FIELDS: Array<{ key: BriefFieldKey; label: string }> = [
		{ key: 'government', label: 'Government' },
		{ key: 'geography', label: 'Geography and borders' },
		{ key: 'populationEconomy', label: 'Population and economy' },
		{ key: 'context', label: 'Context' }
	];

	const MAX_PAGES = 5;

	let input = $state('');
	let loading = $state(false);
	let error = $state('');
	let pages = $state<NeighborPage[]>([]);
	let copyStatus = $state('');

	let aiChecked = $state(false);
	let aiEnabled = $state(false);
	let briefLoading = $state(false);
	let briefError = $state('');
	let briefStatus = $state('');
	let briefResults = $state<Record<string, BriefResult>>({});

	onMount(() => {
		void loadAiStatus();
	});

	async function loadAiStatus() {
		try {
			const response = await fetch('/api/ai/status');
			const payload = (await response.json()) as { ok?: boolean; enabled?: boolean };
			aiEnabled = Boolean(payload.ok && payload.enabled);
		} catch {
			aiEnabled = false;
		} finally {
			aiChecked = true;
		}
	}

	function firstNumber(value: string | undefined): number | null {
		if (!value) return null;
		const match = value.replaceAll(',', '').match(/-?\d+(?:\.\d+)?/);
		if (!match) return null;
		const number = Number(match[0]);
		return Number.isFinite(number) ? number : null;
	}

	function populationYear(value: string): number {
		const match = value.match(/\((\d{4})/);
		return match ? Number(match[1]) : 0;
	}

	function latestPopulation(facts: CheckFact[]): string {
		const candidates = facts.filter((fact) =>
			['population_estimate', 'population_census', 'population_total'].includes(fact.key)
		);
		if (candidates.length === 0) return '';
		candidates.sort((a, b) => populationYear(b.value) - populationYear(a.value));
		return candidates[0].value;
	}

	function makeNeighborPage(payload: CheckApiResponse): NeighborPage {
		const title = payload.title ?? '';
		const wikitext = payload.wikitext ?? '';
		const checked: PageCheckResult = checkPage(title, wikitext);
		const byKey = new Map(checked.facts.map((fact) => [fact.key, fact.value]));
		const population = latestPopulation(checked.facts);
		const areaKm2 = byKey.get('area_km2') ?? '';
		const areaSqMi = byKey.get('area_sq_mi') ?? '';
		const populationNumber = firstNumber(population);
		const areaNumber = firstNumber(areaKm2);
		let density = byKey.get('population_density_km2') ?? '—';
		if (populationNumber && areaNumber && areaNumber > 0) {
			density = `${(populationNumber / areaNumber).toLocaleString('en-US', {
				minimumFractionDigits: 2,
				maximumFractionDigits: 2
			})} /km²`;
		} else if (!byKey.has('population_density_km2')) {
			density = '—';
		}

		const values: Record<RowKey, string> = {
			government: byKey.get('government_type') ?? '—',
			capital: byKey.get('capital') ?? byKey.get('administrative_center') ?? '—',
			population: population || '—',
			area: areaKm2 || areaSqMi || '—',
			density,
			gdp: byKey.get('gdp_nominal_total') ?? '—',
			gdpPerCapita: byKey.get('gdp_nominal_per_capita') ?? '—',
			currency: byKey.get('currency') ?? '—',
			iso: byKey.get('iso') ?? '—'
		};

		return {
			title,
			kindLabel: checked.kindLabel,
			revid: payload.revid ?? 0,
			timestamp: payload.timestamp ?? '',
			wikiUrl: payload.wikiUrl ?? `https://tep.wiki/wiki/${encodeURIComponent(title.replaceAll(' ', '_'))}`,
			revisionUrl: payload.revisionUrl ?? payload.wikiUrl ?? 'https://tep.wiki',
			values
		};
	}

	async function fetchNeighbor(target: string): Promise<NeighborPage> {
		let response: Response;
		try {
			response = await fetch(`/api/check?url=${encodeURIComponent(target)}`);
		} catch {
			throw new Error(`Could not reach the wiki service for “${target}”. Try again in a moment.`);
		}
		let payload: CheckApiResponse;
		try {
			payload = (await response.json()) as CheckApiResponse;
		} catch {
			throw new Error(`The wiki service returned an unreadable response for “${target}”.`);
		}
		if (!response.ok || !payload.ok || !payload.title || typeof payload.wikitext !== 'string') {
			throw new Error(payload.message || `Could not read “${target}” from TEPwiki.`);
		}
		return makeNeighborPage(payload);
	}

	async function loadNeighbors(event: SubmitEvent) {
		event.preventDefault();
		error = '';
		briefError = '';
		briefStatus = '';
		briefResults = {};
		copyStatus = '';

		const lines = input
			.split(/\r?\n/)
			.map((line) => line.trim())
			.filter(Boolean);
		const seen = new Set<string>();
		const targets: string[] = [];
		for (const line of lines) {
			const key = line.toLowerCase();
			if (seen.has(key)) continue;
			seen.add(key);
			targets.push(line);
		}
		if (targets.length === 0) {
			error = 'Paste at least one TEPwiki article link or page title.';
			pages = [];
			return;
		}
		if (targets.length > MAX_PAGES) {
			error = `Choose up to ${MAX_PAGES} neighbors at a time.`;
			pages = [];
			return;
		}

		loading = true;
		pages = [];
		try {
			const loaded = await Promise.all(targets.map((target) => fetchNeighbor(target)));
			pages = loaded;
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not read those TEPwiki pages. Try again in a moment.';
		} finally {
			loading = false;
		}
	}

	function hasBriefContent(result: BriefResult): boolean {
		if (!result.brief) return false;
		return BRIEF_FIELDS.some((field) => Boolean(result.brief![field.key]?.value));
	}

	async function makeBrief() {
		if (pages.length === 0 || briefLoading) return;
		briefError = '';
		briefStatus = '';
		briefResults = {};
		briefLoading = true;
		try {
			const response = await fetch('/api/ai/neighbors/brief', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ pages: pages.map((page) => page.title) })
			});
			let payload: BriefApiResponse;
			try {
				payload = (await response.json()) as BriefApiResponse;
			} catch {
				throw new Error('The AI service returned an unreadable response.');
			}
			if (!response.ok || !payload.ok || !Array.isArray(payload.results)) {
				throw new Error(payload.message || 'Could not create the neighbor brief.');
			}
			const next: Record<string, BriefResult> = {};
			for (const result of payload.results) {
				next[result.title.toLowerCase()] = result;
			}
			briefResults = next;
			briefStatus = 'Brief created from the current revisions. Check each quote before using anything.';
		} catch (err) {
			briefError = err instanceof Error ? err.message : 'Could not reach the AI service. Try again in a moment.';
		} finally {
			briefLoading = false;
		}
	}

	function escapeMarkdownCell(value: string): string {
		return value.replaceAll('|', '\\|').replace(/\s+/g, ' ').trim() || '—';
	}

	function buildMarkdown(): string {
		const lines: string[] = ['# Neighbors', ''];
		lines.push(`| Field | ${pages.map((page) => escapeMarkdownCell(page.title)).join(' | ')} |`);
		lines.push(`| --- | ${pages.map(() => '---').join(' | ')} |`);
		for (const row of ROWS) {
			lines.push(
				`| ${row.label} | ${pages.map((page) => escapeMarkdownCell(page.values[row.key])).join(' | ')} |`
			);
		}
		lines.push('', 'Sources:');
		for (const page of pages) {
			lines.push(
				`- ${page.title} — revision ${page.revid} (${page.revisionUrl}) · ${page.wikiUrl}`
			);
		}
		lines.push(
			'',
			'Values come from the current public TEPwiki infoboxes. Density is calculated from the latest listed population and km² area when both are present. Missing fields stay blank.'
		);
		return `${lines.join('\n')}\n`;
	}

	async function copyMarkdown() {
		copyStatus = '';
		try {
			await navigator.clipboard.writeText(buildMarkdown());
			copyStatus = 'Copied the comparison as Markdown.';
		} catch {
			copyStatus = 'Your browser blocked clipboard access. Use Download .md instead.';
		}
	}

	function downloadMarkdown() {
		const blob = new Blob([buildMarkdown()], { type: 'text/markdown;charset=utf-8' });
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = 'urth-neighbors.md';
		document.body.appendChild(link);
		link.click();
		link.remove();
		URL.revokeObjectURL(url);
		copyStatus = 'Downloaded urth-neighbors.md.';
	}
</script>

<Seo
	title="Neighbors — Urth"
	description="Compare bordering nations side by side from their current public TEPwiki pages, with an optional quoted neighbor brief."
	url="https://urth.tep.one/tools/neighbors"
/>

<main class="neighbors-page">
	<div class="wrap">
		<header class="page-head">
			<span class="small-caps">Neighbors · Compare and brief</span>
			<h1 class="display-title">Neighbors</h1>
			<p class="lede">
				Compare the nations bordering a planned one using their current public TEPwiki pages. The
				table is built in your browser from their infoboxes; an optional neighbor brief adds short,
				quoted context from the same pages.
			</p>
		</header>

		<form class="neighbor-form" onsubmit={loadNeighbors}>
			<label for="neighbor-pages">Neighboring nations</label>
			<p class="form-hint">Paste one TEPwiki link or page title per line. Up to five.</p>
			<textarea
				id="neighbor-pages"
				rows="4"
				bind:value={input}
				disabled={loading}
				placeholder={'https://tep.wiki/wiki/Packilvania\nhttps://tep.wiki/wiki/South_Hills'}
				spellcheck="false"
			></textarea>
			<div class="form-actions">
				<button class="btn btn-yellow" type="submit" disabled={loading}>
					{loading ? 'Reading pages…' : 'Compare neighbors'}
				</button>
				<span class="form-hint">No account required. Nothing is stored.</span>
			</div>
		</form>

		{#if error}
			<div class="error-box" role="alert">{error}</div>
		{/if}
		{#if loading}
			<p class="loading-note" role="status">Reading the selected TEPwiki revisions…</p>
		{/if}

		{#if pages.length > 0}
			<section class="comparison" aria-labelledby="comparison-title">
				<div class="section-head">
					<div>
						<span class="small-caps">Side by side</span>
						<h2 id="comparison-title" class="section-title">Neighbor comparison</h2>
					</div>
					<div class="table-actions">
						<button class="btn btn-light btn-sm" type="button" onclick={copyMarkdown}>
							Copy Markdown
						</button>
						<button class="btn btn-light btn-sm" type="button" onclick={downloadMarkdown}>
							Download .md
						</button>
						<button
							class="btn btn-light btn-sm"
							type="button"
							onclick={() => window.print()}
						>
							Print
						</button>
					</div>
				</div>

				<div class="table-wrap">
					<table class="neighbor-table">
						<thead>
							<tr>
								<th scope="col">Field</th>
								{#each pages as page (page.title)}
									<th scope="col">
										<a href={page.wikiUrl} target="_blank" rel="noopener">{page.title} ↗</a>
										<span class="kind-label">{page.kindLabel}</span>
										<a
											class="revision-link"
											href={page.revisionUrl}
											target="_blank"
											rel="noopener"
										>
											revision {page.revid}{#if page.timestamp}{' '}· {page.timestamp.slice(0, 10)}{/if}{' '}↗
										</a>
									</th>
								{/each}
							</tr>
						</thead>
						<tbody>
							{#each ROWS as row (row.key)}
								<tr>
									<th scope="row">{row.label}</th>
									{#each pages as page (page.title)}
										<td>{page.values[row.key]}</td>
									{/each}
								</tr>
							{/each}
						</tbody>
					</table>
				</div>

				<p class="table-note">
					Values come from the current public infoboxes. Density is calculated from the latest listed
					population and km² area when both are present; missing fields stay blank. Links go to the
					exact revisions read.
				</p>
				{#if copyStatus}
					<p class="status-msg" role="status">{copyStatus}</p>
				{/if}
			</section>

			{#if aiChecked && aiEnabled}
				<section class="ai-panel" aria-labelledby="ai-title">
					<div class="ai-head">
						<span class="small-caps">Optional AI brief · self-hosted</span>
						<h2 id="ai-title" class="section-title">Neighbor brief</h2>
					</div>
					<p class="ai-note">
						Uses one fixed task to summarise each selected public page. Only the selected TEPwiki
						pages are sent to our self-hosted LFM3 model. No chat, no stored prompt history and no
						training. Every point must carry an exact quote; unsupported points are dropped.
					</p>
					<div class="ai-actions">
						<button
							class="btn btn-yellow"
							type="button"
							onclick={makeBrief}
							disabled={briefLoading || pages.length === 0}
						>
							{briefLoading ? 'Creating brief…' : 'Create neighbor brief'}
						</button>
						{#if briefLoading}
							<span class="form-hint" role="status">Asking the self-hosted model for one page at a time…</span>
						{/if}
					</div>
					{#if briefError}
						<div class="error-box" role="alert">{briefError}</div>
					{/if}
					{#if briefStatus}
						<p class="status-msg" role="status">{briefStatus}</p>
					{/if}

					{#each pages as page (page.title)}
						{@const result = briefResults[page.title.toLowerCase()]}
						{#if result}
							<article class="brief-card">
								<header class="brief-head">
									<h3>{page.title}</h3>
									<p class="brief-source">
										<a href={result.wikiUrl ?? page.wikiUrl} target="_blank" rel="noopener">
											TEPwiki ↗
										</a>
										<span>·</span>
										<a
											href={result.revisionUrl ?? page.revisionUrl}
											target="_blank"
											rel="noopener"
										>
											revision {result.revid ?? page.revid} ↗
										</a>
									</p>
								</header>
								{#if result.ok && result.brief}
									{#if hasBriefContent(result)}
										{#each BRIEF_FIELDS as field (field.key)}
											{@const slot = result.brief[field.key]}
											{#if slot?.value}
												<div class="brief-field">
													<span class="small-caps">{field.label}</span>
													<p class="brief-value">{slot.value}</p>
													<blockquote>{slot.quote}</blockquote>
												</div>
											{/if}
										{/each}
									{:else}
										<p class="muted">No brief fields were supported by the page text.</p>
									{/if}
									{#if result.truncated}
										<p class="brief-detail">
											Long page: the brief used the first 18,000 characters of the revision.
										</p>
									{/if}
									{#if result.dropped}
										<p class="brief-detail">
											{result.dropped} suggested {result.dropped === 1 ? 'field was' : 'fields were'} dropped
											because the quote was not found in the source.
										</p>
									{/if}
								{:else}
									<p class="error-inline">{result.message || 'Could not create a brief for this page.'}</p>
								{/if}
							</article>
						{/if}
					{/each}
				</section>
			{/if}
		{/if}

		<section class="about-neighbors">
			<h2 class="section-title">How this works</h2>
			<ul class="plain-list">
				<li>
					<strong>Current public revisions.</strong> Each neighbor is read through the public TEPwiki
					API. Nothing is stored by this site.
				</li>
				<li>
					<strong>Choose the neighbors.</strong> The tool does not draw borders or guess which nations
					are adjacent; you select the pages that matter to your plan.
				</li>
				<li>
					<strong>Optional AI brief.</strong> When switched on, one fixed task asks our self-hosted
					LFM3 model for short quoted points from each selected page. No chat, no writing help and no
					automatic changes. Unquoted suggestions are dropped.
				</li>
				<li>
					<strong>Related tools:</strong> <a class="text-link" href="/tools/founding-office">Founding Office</a>,
					<a class="text-link" href="/tools/snapshot/check">Snapshot Check</a> and
					<a class="text-link" href="/tools/how-it-works">how these tools work</a>.
				</li>
			</ul>
		</section>
	</div>
</main>

<style>
	.neighbors-page {
		padding: 32px 0 46px;
	}

	@media (min-width: 800px) {
		.neighbors-page {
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

	.neighbor-form {
		padding: 20px 0 18px;
		border-bottom: 1px solid var(--line);
	}

	.neighbor-form > label {
		display: block;
		margin-bottom: 2px;
		color: var(--muted);
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.form-hint {
		margin: 0;
		color: var(--muted);
		font-size: 11.5px;
		line-height: 1.5;
	}

	.neighbor-form textarea {
		display: block;
		width: 100%;
		min-height: 104px;
		margin: 8px 0 10px;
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

	.neighbor-form textarea:focus {
		outline: 2px solid var(--green);
		outline-offset: 1px;
	}

	.form-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 10px 14px;
		align-items: center;
	}

	.form-actions .btn:disabled,
	.ai-actions .btn:disabled {
		opacity: 0.55;
		cursor: wait;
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

	.comparison {
		padding: 22px 0 24px;
		border-bottom: 1px solid var(--line);
	}

	.section-head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 10px 18px;
		margin-bottom: 10px;
	}

	.section-head .section-title {
		margin: 3px 0 0;
	}

	.table-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.table-wrap {
		max-width: 100%;
		overflow-x: auto;
		border: 1px solid var(--line);
		background: #fff;
	}

	.neighbor-table {
		width: 100%;
		min-width: 600px;
		border-collapse: collapse;
		font-size: 12.5px;
		line-height: 1.55;
	}

	.neighbor-table th,
	.neighbor-table td {
		padding: 9px 11px;
		border-bottom: 1px solid var(--line);
		border-right: 1px solid var(--line);
		text-align: left;
		vertical-align: top;
	}

	.neighbor-table th:last-child,
	.neighbor-table td:last-child {
		border-right: 0;
	}

	.neighbor-table tbody tr:last-child th,
	.neighbor-table tbody tr:last-child td {
		border-bottom: 0;
	}

	.neighbor-table thead th {
		background: var(--paper);
		font-size: 11.5px;
		font-weight: 600;
	}

	.neighbor-table thead th a {
		display: block;
		color: var(--ink);
		font-family: var(--font-display);
		font-size: 17px;
		font-weight: 900;
		line-height: 1.1;
		text-decoration: underline;
		text-decoration-color: rgba(40, 31, 36, 0.3);
		text-underline-offset: 3px;
	}

	.neighbor-table thead th a:hover {
		color: var(--green);
	}

	.neighbor-table thead th .kind-label,
	.neighbor-table thead th .revision-link {
		display: block;
		margin-top: 3px;
		font-family: var(--font-body);
		font-size: 10px;
		font-weight: 400;
		line-height: 1.4;
	}

	.kind-label {
		color: var(--muted);
		text-transform: uppercase;
		letter-spacing: 0.06em;
	}

	.revision-link {
		color: var(--green);
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.neighbor-table tbody th {
		width: 128px;
		color: var(--muted);
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.neighbor-table tbody td {
		min-width: 150px;
		color: var(--ink);
		overflow-wrap: anywhere;
	}

	.table-note {
		margin: 8px 0 0;
		color: var(--muted);
		font-size: 11.5px;
		line-height: 1.55;
	}

	.status-msg {
		margin: 9px 0 0;
		padding: 7px 9px;
		border-left: 3px solid var(--green);
		background: #fff;
		color: var(--muted);
		font-size: 11.5px;
		line-height: 1.5;
		overflow-wrap: anywhere;
	}

	.ai-panel {
		margin-top: 24px;
		padding: 18px;
		border: 1px solid var(--line);
		border-top: 4px solid var(--green);
		background: #fff;
	}

	.ai-head .section-title {
		margin: 3px 0 0;
	}

	.ai-note {
		max-width: 720px;
		margin: 8px 0 12px;
		color: var(--muted);
		font-size: 12.5px;
		line-height: 1.65;
	}

	.ai-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 10px 14px;
		align-items: center;
	}

	.brief-card {
		margin-top: 16px;
		padding-top: 14px;
		border-top: 1px solid var(--line);
	}

	.brief-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 4px 14px;
	}

	.brief-head h3 {
		margin: 0;
		font-family: var(--font-display);
		font-size: 22px;
		font-weight: 900;
		line-height: 1.05;
		letter-spacing: -0.015em;
	}

	.brief-source {
		margin: 0;
		color: var(--muted);
		font-size: 11px;
		line-height: 1.5;
	}

	.brief-source a {
		color: var(--green);
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.brief-field {
		margin-top: 11px;
	}

	.brief-value {
		margin: 3px 0 4px;
		color: var(--ink);
		font-size: 13px;
		font-weight: 600;
		line-height: 1.55;
	}

	.brief-field blockquote {
		margin: 0;
		padding: 5px 9px;
		border-left: 2px solid var(--yellow);
		color: var(--muted);
		font-size: 12px;
		font-style: italic;
		line-height: 1.6;
	}

	.brief-detail,
	.muted,
	.error-inline {
		margin: 9px 0 0;
		color: var(--muted);
		font-size: 12px;
		line-height: 1.6;
	}

	.error-inline {
		color: var(--ink);
	}

	.about-neighbors {
		margin-top: 26px;
		padding-top: 20px;
		border-top: 1px solid var(--ink);
	}

	.about-neighbors .plain-list {
		margin-top: 10px;
	}

	@media print {
		:global(header.masthead),
		:global(.tools-subnav-row),
		:global(footer.footer),
		.neighbor-form,
		.table-actions,
		.ai-panel,
		.about-neighbors,
		.status-msg,
		.error-box {
			display: none !important;
		}

		.neighbors-page {
			padding: 0;
		}

		.table-wrap {
			overflow: visible;
			border: 0;
		}

		.neighbor-table {
			min-width: 0;
		}
	}
</style>
