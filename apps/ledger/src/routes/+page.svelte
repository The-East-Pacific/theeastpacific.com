<script lang="ts">
	import { onMount } from 'svelte';
	import SiteHeader from '../../../../packages/ui/src/components/SiteHeader.svelte';
	import SiteFooter from '../../../../packages/ui/src/components/SiteFooter.svelte';

	const API = 'https://tep-archive-search.webmaster-748.workers.dev';
	const PER_PAGE = 10;

	interface StatsScope {
		messages: number;
		channels: number;
		earliest?: string;
		latest?: string;
	}

	interface StatsData extends StatsScope {
		byBranch: Record<string, StatsScope>;
		bySub: Record<string, StatsScope>;
		byBranchSub: Record<string, StatsScope>;
	}

	interface Attachment {
		name?: string;
		size?: number;
		url?: string;
	}

	interface Embed {
		title?: string;
		description?: string;
		url?: string;
		image?: string;
		provider?: string;
		video?: string;
	}

	interface Hit {
		id: string;
		content?: string;
		author?: string;
		channel?: string;
		branch?: string;
		sub?: string;
		timestamp?: string;
		attachments?: Attachment[];
		embeds?: Embed[];
	}

	interface SearchData {
		total: number;
		page: number;
		perPage: number;
		totalPages: number;
		hits: Hit[];
	}

	const links = [
		{ href: 'https://tep.one', label: 'TEP Hub', external: true },
		{ href: 'https://theeastpacific.com', label: 'News', external: true },
		{ href: 'https://forum.theeastpacific.com', label: 'Forum', external: true },
		{ href: 'https://chat.tep.one', label: 'ChatTEP', external: true }
	];

	let searchTerm = $state('');
	let branch = $state('');
	let sub = $state('');
	let from = $state('');
	let mentions = $state('');
	let inChannel = $state('');
	let after = $state('');
	let before = $state('');
	let has = $state('');
	let pinned = $state('');
	let page = $state(1);

	let stats = $state<StatsData | null>(null);
	let results = $state<SearchData | null>(null);
	let activeQuery = $state('');
	let searching = $state(false);
	let errorMessage = $state('');
	let advOpen = $state(false);

	let requestSeq = 0;
	let timer: ReturnType<typeof setTimeout> | undefined;

	const branchOptions = $derived(Object.keys(stats?.byBranch ?? {}).sort());
	const subOptions = $derived(Object.keys(stats?.bySub ?? {}).sort());

	const composedQuery = $derived.by(() => {
		const parts: string[] = [];
		const qf = (value: string) => (/\s/.test(value) ? `"${value}"` : value);
		const term = searchTerm.trim();
		const fromValue = from.trim();
		const mentionsValue = mentions.trim();
		const inValue = inChannel.trim();
		if (term) parts.push(term);
		if (fromValue) parts.push(`from:${qf(fromValue)}`);
		if (mentionsValue) parts.push(`mentions:${qf(mentionsValue)}`);
		if (inValue) parts.push(`in:${qf(inValue)}`);
		if (after) parts.push(`after:${after}`);
		if (before) parts.push(`before:${before}`);
		if (has) parts.push(`has:${has}`);
		if (pinned) parts.push(`pinned:${pinned}`);
		return parts.join(' ').trim();
	});

	const activeHighlight = $derived(plainTerms(activeQuery));

	const statScope = $derived.by(() => {
		if (!stats) return null;
		if (branch && sub) {
			return stats.byBranchSub?.[`${branch}|${sub}`] ?? { messages: 0, channels: 0 };
		}
		if (branch) return stats.byBranch?.[branch] ?? { messages: 0, channels: 0 };
		if (sub) return stats.bySub?.[sub] ?? { messages: 0, channels: 0 };
		return stats;
	});

	const statPrefix = $derived(
		[branch, sub].filter(Boolean).map((value) => pretty(value)).join(' / ')
	);

	const resultFrom = $derived(
		results && results.total > 0 ? (results.page - 1) * results.perPage + 1 : 0
	);
	const resultTo = $derived(
		results && results.total > 0 ? resultFrom + results.hits.length - 1 : 0
	);

	function pretty(value?: string) {
		return String(value ?? '')
			.replace(/[-_]/g, ' ')
			.replace(/\b\w/g, (c) => c.toUpperCase());
	}

	function year(value?: string) {
		return value ? String(value).slice(0, 4) : '';
	}

	function formatNumber(value?: number) {
		return (value ?? 0).toLocaleString();
	}

	function escapeHtml(value: string) {
		return value.replace(/[&<>"']/g, (c) => {
			const map: Record<string, string> = {
				'&': '&amp;',
				'<': '&lt;',
				'>': '&gt;',
				'"': '&quot;',
				"'": '&#39;'
			};
			return map[c];
		});
	}

	function plainTerms(query: string) {
		return query
			.replace(/\b(from|in|before|after|during|has):("[^"]*"|\S+)/gi, ' ')
			.replace(/\s+/g, ' ')
			.trim();
	}

	function highlight(text: string, query: string) {
		const safe = escapeHtml(text);
		if (!query) return safe;
		const rx = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
		return safe.replace(rx, '<mark>$1</mark>');
	}

	function snippet(text: string, query: string, max: number) {
		if (text.length <= max) return text;
		const idx = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1;
		if (idx < 0) return `${text.slice(0, max)}…`;
		const start = Math.max(0, idx - Math.floor(max / 3));
		const end = Math.min(text.length, start + max);
		return `${start > 0 ? '…' : ''}${text.slice(start, end)}${end < text.length ? '…' : ''}`;
	}

	function isImage(name?: string) {
		return /\.(png|jpe?g|gif|webp|avif|bmp)$/i.test(name ?? '');
	}

	function readUrl() {
		const url = new URL(location.href);
		searchTerm = url.searchParams.get('q') ?? '';
		branch = url.searchParams.get('branch') ?? '';
		sub = url.searchParams.get('sub') ?? '';
		from = url.searchParams.get('from') ?? '';
		mentions = url.searchParams.get('mentions') ?? '';
		inChannel = url.searchParams.get('in') ?? '';
		after = url.searchParams.get('after') ?? '';
		before = url.searchParams.get('before') ?? '';
		has = url.searchParams.get('has') ?? '';
		pinned = url.searchParams.get('pinned') ?? '';
		page = parseInt(url.searchParams.get('page') ?? '1', 10) || 1;
		if (from || mentions || inChannel || after || before || has || pinned) advOpen = true;
	}

	function writeUrl() {
		const url = new URL(location.href);
		const set = (key: string, value: string) => {
			if (value) url.searchParams.set(key, value);
			else url.searchParams.delete(key);
		};
		set('q', searchTerm.trim());
		set('branch', branch);
		set('sub', sub);
		set('from', from.trim());
		set('mentions', mentions.trim());
		set('in', inChannel.trim());
		set('after', after);
		set('before', before);
		set('has', has);
		set('pinned', pinned);
		if (page > 1) url.searchParams.set('page', String(page));
		else url.searchParams.delete('page');
		history.replaceState(null, '', url);
	}

	async function loadStats() {
		try {
			const res = await fetch(`${API}/public/stats`);
			if (res.ok) stats = (await res.json()) as StatsData;
		} catch {
			// Stats are optional; search still works without them.
		}
	}

	async function runSearch() {
		const query = composedQuery.trim();
		const seq = ++requestSeq;
		writeUrl();
		errorMessage = '';

		if (!query) {
			results = null;
			activeQuery = '';
			searching = false;
			if (!stats) await loadStats();
			return;
		}

		searching = true;
		results = null;

		try {
			const params = new URLSearchParams({
				q: query,
				page: String(page),
				perPage: String(PER_PAGE)
			});
			if (branch) params.set('branch', branch);
			if (sub) params.set('sub', sub);
			const res = await fetch(`${API}/public/search?${params.toString()}`);
			if (!res.ok) throw new Error(`HTTP ${res.status}`);
			const data = (await res.json()) as SearchData;
			if (seq !== requestSeq) return;
			results = data;
			activeQuery = query;
		} catch {
			if (seq !== requestSeq) return;
			results = null;
			errorMessage = 'Search is unavailable right now. Please try again shortly.';
		} finally {
			if (seq === requestSeq) searching = false;
		}
	}

	function restartSearch() {
		page = 1;
		runSearch();
	}

	function handleInput() {
		clearTimeout(timer);
		timer = setTimeout(restartSearch, 350);
	}

	function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		clearTimeout(timer);
		restartSearch();
	}

	function goPage(next: number) {
		page = next;
		runSearch();
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	function changePage(delta: number) {
		if (!results) return;
		goPage(results.page + delta);
	}

	onMount(() => {
		readUrl();
		loadStats();
		if (composedQuery.trim()) runSearch();
	});
</script>

<svelte:head>
	<title>TEP Ledger - Public Discord Archive</title>
	<meta
		name="description"
		content="Search archived public Discord messages from across The East Pacific community."
	/>
</svelte:head>

<SiteHeader name="TEP Ledger" label="Public Archive" {links} active="" />

<main>
	<section class="hero">
		<span class="hero-kicker"><span class="dot"></span>Public archive</span>
		<h1>Search the <span>Ledger.</span></h1>
		<p>Public Discord messages from across The East Pacific community, archived and searchable.</p>
	</section>

	<form class="searchcard" id="searchForm" onsubmit={handleSubmit}>
		<input
			id="q"
			type="search"
			placeholder="Type something to search the public archive"
			aria-label="Search the archive"
			autocomplete="off"
			bind:value={searchTerm}
			oninput={handleInput}
		/>
		<select id="branch" aria-label="Filter by branch" bind:value={branch} onchange={restartSearch}>
			<option value="">All branches</option>
			{#each branchOptions as option}
				<option value={option}>{pretty(option)}</option>
			{/each}
		</select>
		<select id="sub" aria-label="Filter by source" bind:value={sub} onchange={restartSearch}>
			<option value="">All sources</option>
			{#each subOptions as option}
				<option value={option}>{pretty(option)}</option>
			{/each}
		</select>
		<button type="submit">Search</button>
	</form>

	<details class="adv" id="adv" bind:open={advOpen}>
		<summary>Advanced filters</summary>
		<div class="adv-grid">
			<label>
				Author
				<input
					id="fFrom"
					type="text"
					placeholder="e.g. alice"
					autocomplete="off"
					bind:value={from}
					oninput={handleInput}
				/>
			</label>
			<label>
				Mentions
				<input
					id="fMentions"
					type="text"
					placeholder="e.g. bob"
					autocomplete="off"
					bind:value={mentions}
					oninput={handleInput}
				/>
			</label>
			<label>
				Channel
				<input
					id="fIn"
					type="text"
					placeholder="e.g. cabinet"
					autocomplete="off"
					bind:value={inChannel}
					oninput={handleInput}
				/>
			</label>
			<label>
				After
				<input id="fAfter" type="date" bind:value={after} onchange={restartSearch} />
			</label>
			<label>
				Before
				<input id="fBefore" type="date" bind:value={before} onchange={restartSearch} />
			</label>
			<label>
				Has
				<select id="fHas" bind:value={has} onchange={restartSearch}>
					<option value="">anything</option>
					<option value="image">image</option>
					<option value="file">file</option>
					<option value="link">link</option>
					<option value="embed">embed</option>
					<option value="video">video</option>
					<option value="sound">sound</option>
					<option value="sticker">sticker</option>
				</select>
			</label>
			<label>
				Pinned
				<select id="fPinned" bind:value={pinned} onchange={restartSearch}>
					<option value="">any</option>
					<option value="true">pinned</option>
					<option value="false">not pinned</option>
				</select>
			</label>
		</div>
	</details>

	<p class="hint">
		Operators also work in the box: <code>from:</code> <code>mentions:</code> <code>in:</code>
		<code>before:</code> <code>after:</code> <code>during:</code> <code>has:image</code>
		<code>has:video</code> <code>has:sound</code> <code>has:sticker</code> <code>has:file</code>
		<code>has:link</code> <code>has:embed</code> <code>pinned:true</code> - and negate with
		<code>-</code> (e.g. <code>-has:image</code>)
	</p>

	<div id="status" aria-live="polite">
		{#if searching}
			Searching…
		{:else if errorMessage}
			{errorMessage}
		{:else if results && activeQuery}
			{#if results.total > 0}
				<strong>{formatNumber(results.total)}</strong> result{results.total === 1 ? '' : 's'} for
				&ldquo;{activeQuery}&rdquo;<span class="dot">·</span>showing {resultFrom}-{resultTo}
			{:else}
				No results for &ldquo;{activeQuery}&rdquo;.
			{/if}
		{:else if stats && statScope}
			{#if statPrefix}<strong>{statPrefix}</strong><span class="dot">·</span>{/if}
			<strong>{formatNumber(statScope.messages)}</strong>
			message{statScope.messages === 1 ? '' : 's'}
			{#if statScope.channels}
				<span class="dot">·</span><strong>{statScope.channels}</strong>
				channel{statScope.channels === 1 ? '' : 's'}
			{/if}
			{#if statScope.earliest && statScope.latest}
				<span class="dot">·</span>{year(statScope.earliest)}-{year(statScope.latest)}
			{/if}
		{/if}
	</div>

	{#if results && results.hits.length}
		<div id="results">
			{#each results.hits as hit (hit.id)}
				<article class="hit">
					<div class="hit-top">
						<span class="badge">{pretty(hit.branch) || 'unknown'}</span>
						{#if hit.sub && hit.sub !== 'main'}
							<span class="badge src">{pretty(hit.sub)}</span>
						{/if}
						<span class="chan">#{hit.channel}</span>
						<span class="date">{(hit.timestamp ?? '').slice(0, 10)}</span>
					</div>

					{#if hit.content}
						<p class="content">
							{@html highlight(snippet(hit.content, activeHighlight, 340), activeHighlight)}
						</p>
					{/if}

					{#if hit.attachments?.length}
						<div class="atts">
							{#each hit.attachments as attachment}
								{#if isImage(attachment.name)}
									<a
										class="att img"
										href={attachment.url ?? '#'}
										target="_blank"
										rel="noopener"
									>
										<img
											src={attachment.url ?? ''}
											alt={attachment.name ?? 'attachment'}
											loading="lazy"
										/>
									</a>
								{:else}
									<a
										class="att"
										href={attachment.url ?? '#'}
										target="_blank"
										rel="noopener"
									>
										{attachment.name || 'file'}{#if attachment.size}
											({Math.round(attachment.size / 1024)} KB){/if}
									</a>
								{/if}
							{/each}
						</div>
					{/if}

					{#if hit.embeds?.length}
						<div class="embeds">
							{#each hit.embeds as embed}
								{#if embed.title || embed.description || embed.image}
									<a
										class="embed"
										href={embed.url || '#'}
										target="_blank"
										rel="noopener"
									>
										{#if embed.image}
											<img src={embed.image} alt="" loading="lazy" />
										{/if}
										<span class="embed-body">
											{#if embed.title}<strong>{embed.title}</strong>{/if}
											{#if embed.description}<span>{embed.description.slice(0, 160)}</span>{/if}
											{#if embed.provider}<span class="prov">{embed.provider}</span>{/if}
										</span>
									</a>
								{/if}
							{/each}
						</div>
					{/if}

					<div class="byline">by {hit.author || 'unknown'}</div>
				</article>
			{/each}
		</div>

		{#if results.totalPages > 1}
			<nav id="pager" aria-label="Search pages">
				<button disabled={results.page <= 1} onclick={() => changePage(-1)}>
					← Prev
				</button>
				<span>Page {results.page} of {results.totalPages}</span>
				<button disabled={results.page >= results.totalPages} onclick={() => changePage(1)}>
					Next →
				</button>
			</nav>
		{/if}
	{/if}
</main>

<SiteFooter />

<style>
	main {
		width: 100%;
		max-width: 980px;
		margin: 0 auto;
		padding: 0 var(--gutter) 64px;
	}

	.hero {
		padding: 48px 0 8px;
	}

	@media (min-width: 768px) {
		.hero {
			padding: 64px 0 8px;
		}
	}

	.hero-kicker {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 5px 12px;
		border: 1px solid var(--line);
		border-radius: 999px;
		background: #fff;
		font-size: 10px;
		font-weight: 700;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		line-height: 1;
	}

	.hero-kicker .dot,
	#status .dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--green);
		flex: none;
	}

	.hero h1 {
		margin-top: 16px;
		font-size: clamp(42px, 9vw, 68px);
		line-height: 0.84;
		letter-spacing: -0.045em;
	}

	.hero h1 span {
		color: var(--green);
	}

	.hero p {
		max-width: 590px;
		margin-top: 16px;
		color: var(--muted);
		font-size: 14.5px;
		line-height: 1.65;
	}

	.searchcard {
		margin: 26px 0 14px;
		padding: 14px;
		background: #fff;
		border: 1px solid var(--line);
		border-radius: 16px;
		display: flex;
		gap: 10px;
		flex-wrap: wrap;
		box-shadow: 0 16px 36px -30px rgba(40, 31, 36, 0.35);
	}

	.searchcard input {
		flex: 1 1 300px;
		min-width: 0;
		height: 48px;
		padding: 0 14px;
		font-size: 15px;
		border: 1px solid var(--line);
		border-radius: 10px;
		background: var(--paper);
		color: var(--ink);
		outline: none;
		transition:
			border-color 160ms ease,
			box-shadow 160ms ease;
	}

	.searchcard input::placeholder {
		color: #958c90;
	}

	.searchcard input:focus {
		border-color: var(--green);
		background: #fff;
		box-shadow: 0 0 0 3px rgba(26, 111, 52, 0.12);
	}

	.searchcard select {
		height: 48px;
		padding: 0 12px;
		font-size: 13.5px;
		border: 1px solid var(--line);
		border-radius: 10px;
		background: var(--paper);
		color: var(--ink);
	}

	.searchcard button {
		height: 48px;
		padding: 0 22px;
		font-size: 14px;
		font-weight: 600;
		border: 0;
		border-radius: 10px;
		background: var(--green);
		color: #f2f2f0;
		cursor: pointer;
		transition: background-color 160ms ease;
	}

	.searchcard button:hover {
		background: var(--green2);
	}

	.adv {
		margin: 0 0 12px;
	}

	.adv summary {
		cursor: pointer;
		color: var(--muted);
		font-size: 12.5px;
		font-weight: 600;
		padding: 6px 2px;
		user-select: none;
		width: max-content;
	}

	.adv summary:hover {
		color: var(--ink);
	}

	.adv-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		gap: 12px;
		margin-top: 8px;
		padding: 14px;
		background: #fff;
		border: 1px solid var(--line);
		border-radius: 12px;
	}

	.adv-grid label {
		display: flex;
		flex-direction: column;
		gap: 5px;
		font-size: 10px;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--muted);
	}

	.adv-grid input,
	.adv-grid select {
		height: 40px;
		padding: 0 10px;
		font-size: 13px;
		border: 1px solid var(--line);
		border-radius: 8px;
		background: var(--paper);
		color: var(--ink);
		text-transform: none;
		letter-spacing: normal;
		font-weight: 400;
	}

	.hint {
		color: var(--muted);
		font-size: 12px;
		line-height: 1.8;
		margin: 0 2px 12px;
	}

	.hint code {
		background: var(--soft);
		padding: 1px 5px;
		border-radius: 4px;
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
		font-size: 11.5px;
		color: var(--ink);
	}

	#status {
		color: var(--muted);
		margin: 2px 2px 14px;
		min-height: 1.3em;
		font-size: 13px;
	}

	#status strong {
		color: var(--ink);
		font-weight: 600;
	}

	#status .dot {
		display: inline-block;
		opacity: 0.45;
		margin: 0 6px;
		width: 4px;
		height: 4px;
	}

	.hit {
		background: #fff;
		border: 1px solid var(--line);
		border-radius: 14px;
		padding: 16px 18px;
		margin: 12px 0;
		box-shadow: 0 10px 26px -30px rgba(40, 31, 36, 0.35);
	}

	.hit-top {
		display: flex;
		align-items: center;
		gap: 8px;
		flex-wrap: wrap;
		font-size: 11.5px;
		color: var(--muted);
	}

	.badge {
		display: inline-flex;
		align-items: center;
		font-size: 10px;
		font-weight: 700;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		line-height: 1;
		padding: 4px 9px;
		border-radius: 999px;
		border: 1px solid #cfe2d4;
		background: var(--green-soft);
		color: var(--green2);
		white-space: nowrap;
	}

	.badge.src {
		border-color: #c2deda;
		background: var(--teal-soft);
		color: var(--green2);
	}

	.chan {
		font-weight: 600;
		color: var(--ink);
		font-size: 12.5px;
	}

	.date {
		margin-left: auto;
		font-size: 11px;
	}

	.content {
		margin: 10px 0 8px;
		white-space: pre-wrap;
		word-break: break-word;
		font-size: 14px;
		line-height: 1.65;
	}

	.content :global(mark) {
		background: var(--yellow);
		color: var(--ink);
		padding: 0 2px;
		border-radius: 3px;
	}

	.byline {
		font-size: 11.5px;
		color: var(--muted);
	}

	.atts {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 10px 0;
	}

	.att {
		font-size: 12.5px;
		color: var(--ink);
		text-decoration: none;
		border: 1px solid var(--line);
		border-radius: 8px;
		padding: 6px 10px;
		background: var(--paper);
	}

	.att:hover {
		border-color: var(--green);
		color: var(--green2);
	}

	.att.img {
		padding: 0;
		border: 0;
		background: transparent;
	}

	.att.img img {
		max-height: 150px;
		max-width: 100%;
		border-radius: 8px;
		border: 1px solid var(--line);
		display: block;
	}

	.embeds {
		display: flex;
		flex-direction: column;
		gap: 8px;
		margin: 10px 0;
	}

	.embed {
		display: flex;
		gap: 10px;
		text-decoration: none;
		color: inherit;
		border-left: 3px solid var(--green);
		background: var(--green-soft);
		border-radius: 8px;
		padding: 8px 10px;
		font-size: 12.5px;
	}

	.embed img {
		max-height: 80px;
		border-radius: 6px;
	}

	.embed-body {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
	}

	.embed-body strong {
		color: var(--ink);
	}

	.embed-body span {
		color: var(--muted);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.embed .prov {
		font-size: 10.5px;
		text-transform: uppercase;
		letter-spacing: 0.04em;
	}

	#pager {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 14px;
		margin-top: 22px;
		color: var(--muted);
		font-size: 13px;
	}

	#pager button {
		padding: 9px 16px;
		border: 1px solid var(--line);
		border-radius: 9px;
		background: #fff;
		color: var(--ink);
		cursor: pointer;
		font-size: 13px;
		font-weight: 500;
	}

	#pager button:hover:not(:disabled) {
		border-color: var(--ink);
	}

	#pager button:disabled {
		opacity: 0.45;
		cursor: default;
	}
</style>
