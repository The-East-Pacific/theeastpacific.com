<script lang="ts">
	import { onMount } from 'svelte';
	import SiteHeader from '../../../../../packages/ui/src/components/SiteHeader.svelte';
	import Seo from '../../../../../packages/ui/src/components/Seo.svelte';
	import SiteFooter from '../../../../../packages/ui/src/components/SiteFooter.svelte';

	const ACTIVITY_URL =
		'https://raw.githubusercontent.com/The-East-Pacific/ledger/main/activity.json';

	const BRANCH_COLORS: Record<string, string> = {
		community: '#1a6f34',
		executive: '#6ea7a1',
		urth: '#134f25',
		legislative: '#f5e423',
		roleplay: '#281f24',
		'foreign-affairs': '#8a9a96'
	};
	const FALLBACK_COLORS = ['#6ea7a1', '#1a6f34', '#281f24', '#f5e423', '#134f25', '#8a9a96'];
	const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

	interface ActivityMonth {
		month: string;
		total: number;
		byBranch: Record<string, number>;
		bySub?: Record<string, number>;
		byBranchSub?: Record<string, number>;
	}

	interface ActivityData {
		branches: string[];
		subs?: string[];
		months: ActivityMonth[];
	}

	interface ActivityPoint {
		key: string;
		label: string;
		total: number;
		byBranch: Record<string, number>;
	}

	interface ChartSegment {
		branch: string;
		y: number;
		height: number;
		color: string;
	}

	interface ChartBar extends ActivityPoint {
		x: number;
		width: number;
		slotX: number;
		slotWidth: number;
		segments: ChartSegment[];
		displayLabel: string;
	}

	interface ChartData {
		width: number;
		height: number;
		top: number;
		left: number;
		bottom: number;
		plotH: number;
		yMax: number;
		ticks: number[];
		bars: ChartBar[];
		xTicks: ChartBar[];
	}

	const links = [
		{ href: 'https://tep.one', label: 'TEP Hub', external: true },
		{ href: 'https://theeastpacific.com', label: 'News', external: true },
		{ href: 'https://forum.theeastpacific.com', label: 'Forum', external: true },
		{ href: 'https://chat.tep.one', label: 'ChatTEP', external: true }
	];

	let activity = $state<ActivityData | null>(null);
	let activityState = $state<'loading' | 'ready' | 'error'>('loading');
	let graphMode = $state<'month' | 'year'>('month');
	let branchFilter = $state('all');
	let subFilter = $state('all');
	let hoveredBar = $state<string | null>(null);

	function pretty(value?: string) {
		return String(value ?? '')
			.replace(/[-_]/g, ' ')
			.replace(/\b\w/g, (c) => c.toUpperCase());
	}

	function formatNumber(value?: number) {
		return (value ?? 0).toLocaleString();
	}

	function branchColor(branch: string, index: number) {
		return BRANCH_COLORS[branch] ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length];
	}

	function formatCompact(value: number) {
		if (value >= 1_000_000) return `${Number((value / 1_000_000).toFixed(1))}m`;
		if (value >= 1_000) return `${Number((value / 1_000).toFixed(1))}k`;
		return String(value);
	}

	function formatMonthLabel(label: string) {
		const [year, month] = label.split('-');
		if (month === '01') return year;
		return `${MONTH_NAMES[Number(month) - 1]} '${year.slice(2)}`;
	}

	function monthCounts(
		data: ActivityData,
		bin: ActivityMonth | undefined,
		branchValue: string,
		subValue: string
	): { total: number; byBranch: Record<string, number> } {
		if (!bin) return { total: 0, byBranch: {} };

		if (branchValue !== 'all') {
			const count =
				subValue !== 'all'
					? (bin.byBranchSub?.[`${branchValue}|${subValue}`] ?? 0)
					: (bin.byBranch?.[branchValue] ?? 0);
			return { total: count, byBranch: count ? { [branchValue]: count } : {} };
		}

		if (subValue !== 'all') {
			const byBranch: Record<string, number> = {};
			let total = 0;
			for (const branch of data.branches) {
				const count = bin.byBranchSub?.[`${branch}|${subValue}`] ?? 0;
				if (count) {
					byBranch[branch] = count;
					total += count;
				}
			}
			return { total, byBranch };
		}

		return { total: bin.total, byBranch: bin.byBranch ?? {} };
	}

	function buildActivitySeries(
		data: ActivityData | null,
		mode: 'month' | 'year',
		branchValue: string,
		subValue: string
	): ActivityPoint[] {
		if (!data?.months?.length) return [];

		if (mode === 'year') {
			const totals = new Map<string, ActivityPoint>();
			for (const bin of data.months) {
				const year = bin.month.slice(0, 4);
				const counts = monthCounts(data, bin, branchValue, subValue);
				if (!counts.total) continue;
				let entry = totals.get(year);
				if (!entry) {
					entry = { key: year, label: year, total: 0, byBranch: {} };
					totals.set(year, entry);
				}
				entry.total += counts.total;
				for (const [branch, count] of Object.entries(counts.byBranch)) {
					entry.byBranch[branch] = (entry.byBranch[branch] ?? 0) + count;
				}
			}
			const firstYear = Number(data.months[0].month.slice(0, 4));
			const lastYear = Number(data.months[data.months.length - 1].month.slice(0, 4));
			const out: ActivityPoint[] = [];
			for (let year = firstYear; year <= lastYear; year++) {
				const key = String(year);
				out.push(totals.get(key) ?? { key, label: key, total: 0, byBranch: {} });
			}
			return out;
		}

		const byMonth = new Map(data.months.map((bin) => [bin.month, bin]));
		const first = data.months[0].month;
		const last = data.months[data.months.length - 1].month;
		let [year, month] = first.split('-').map(Number);
		const [lastYear, lastMonth] = last.split('-').map(Number);
		const out: ActivityPoint[] = [];

		while (year < lastYear || (year === lastYear && month <= lastMonth)) {
			const key = `${year}-${String(month).padStart(2, '0')}`;
			const counts = monthCounts(data, byMonth.get(key), branchValue, subValue);
			out.push({
				key,
				label: key,
				total: counts.total,
				byBranch: counts.byBranch
			});
			month++;
			if (month > 12) {
				month = 1;
				year++;
			}
		}
		return out;
	}

	const subOptions = $derived(activity?.subs ?? []);

	const activitySeries = $derived.by(() =>
		buildActivitySeries(activity, graphMode, branchFilter, subFilter)
	);

	const summary = $derived.by(() => {
		if (!activitySeries.length) return null;
		const total = activitySeries.reduce((sum, point) => sum + point.total, 0);
		const peak = activitySeries.reduce(
			(best, point) => (point.total > best.total ? point : best),
			activitySeries[0]
		);
		return {
			total,
			peak,
			average: Math.round(total / activitySeries.length),
			period: graphMode === 'month' ? 'month' : 'year'
		};
	});

	const chart = $derived.by(() => {
		const data = activity;
		if (!data || !activitySeries.length) return null;

		const width = 1160;
		const height = 420;
		const top = 18;
		const bottom = 36;
		const left = 54;
		const right = 12;
		const plotW = width - left - right;
		const plotH = height - top - bottom;
		const maxTotal = Math.max(...activitySeries.map((point) => point.total), 1);

		const rawStep = maxTotal / 4;
		const mag = 10 ** Math.floor(Math.log10(rawStep));
		const norm = rawStep / mag;
		const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10) * mag;
		const yMax = Math.ceil(maxTotal / step) * step;
		const ticks: number[] = [];
		for (let value = 0; value <= yMax + step * 0.001; value += step) ticks.push(value);

		const slotW = plotW / activitySeries.length;
		const barW = Math.max(1.6, Math.min(36, slotW * 0.74));

		const bars: ChartBar[] = activitySeries.map((point, index) => {
			const x = left + index * slotW + (slotW - barW) / 2;
			let yCursor = top + plotH;
			const segments: ChartSegment[] = [];

			data.branches.forEach((branch, branchIndex) => {
				const count = point.byBranch[branch] ?? 0;
				if (!count) return;
				const segmentHeight = (count / yMax) * plotH;
				yCursor -= segmentHeight;
				segments.push({
					branch,
					y: yCursor,
					height: Math.max(segmentHeight, 0.8),
					color: branchColor(branch, branchIndex)
				});
			});

			return {
				...point,
				x,
				width: barW,
				slotX: left + index * slotW,
				slotWidth: slotW,
				segments,
				displayLabel: graphMode === 'month' ? formatMonthLabel(point.label) : point.label
			};
		});

		const xTicks =
			graphMode === 'year'
				? bars
				: bars.filter(
						(bar, index) =>
							index === 0 || bar.label.endsWith('-01') || index === bars.length - 1
					);

		return { width, height, top, left, bottom, plotH, yMax, ticks, bars, xTicks } satisfies ChartData;
	});

	const activeActivityBar = $derived(
		chart && hoveredBar ? chart.bars.find((bar) => bar.label === hoveredBar) ?? null : null
	);

	async function loadActivity() {
		activityState = 'loading';
		try {
			const res = await fetch(`${ACTIVITY_URL}?t=${Date.now()}`, { cache: 'no-store' });
			if (!res.ok) throw new Error(`HTTP ${res.status}`);
			const data = await res.json();
			if (!data || !Array.isArray(data.branches) || !Array.isArray(data.months)) {
				throw new Error('Invalid activity data');
			}
			activity = data as ActivityData;
			activityState = 'ready';
		} catch {
			activity = null;
			activityState = 'error';
		}
	}

	function setGraphMode(mode: 'month' | 'year') {
		graphMode = mode;
		hoveredBar = null;
	}

	function setBranchFilter(value: string) {
		branchFilter = value;
		hoveredBar = null;
	}

	function setSubFilter(value: string) {
		subFilter = value;
		hoveredBar = null;
	}

	onMount(() => {
		loadActivity();
	});
</script>

<Seo
	title="Activity - TEP Ledger"
	description="Message activity over time across the TEP Ledger public Discord archive, broken down by branch and source."
	url="https://ledger.theeastpacific.com/activity"
	siteName="TEP Ledger"
	image="https://ledger.theeastpacific.com/logo.png"
/>

<SiteHeader name="TEP Ledger" label="Public Archive" {links} active="" />

<main>
	<section class="hero">
		<a class="back-link" href="/">&larr; Search the Ledger</a>
		<span class="hero-kicker"><span class="dot"></span>Public archive</span>
		<h1>Message <span>activity.</span></h1>
		<p>Messages recorded over time across the public archive, stacked by branch.</p>
	</section>

	{#if activityState === 'error'}
		<div class="activity-message">
			<p>Activity data is unavailable right now.</p>
			<button type="button" class="inline-btn" onclick={loadActivity}>Retry</button>
		</div>
	{:else if activityState === 'loading' || !chart || !activity}
		<div class="activity-message">
			<p>Loading activity…</p>
		</div>
	{:else}
		<section class="activity" aria-label="Message activity chart">
			<div class="activity-head">
				<div>
					<h2>Archive activity.</h2>
					<p>
						Messages recorded per {graphMode === 'month' ? 'month' : 'year'} across the
						archive, stacked by branch.
					</p>
				</div>
				<div class="graph-toggle" role="group" aria-label="Activity grouping">
					<button
						type="button"
						class:active={graphMode === 'month'}
						onclick={() => setGraphMode('month')}
					>
						Monthly
					</button>
					<button
						type="button"
						class:active={graphMode === 'year'}
						onclick={() => setGraphMode('year')}
					>
						Yearly
					</button>
				</div>
			</div>

			<div class="filter-panel">
				<div class="filter-row">
					<span class="filter-label">Branch</span>
					<div class="filter-chips" role="group" aria-label="Filter activity by branch">
						<button
							type="button"
							class:active={branchFilter === 'all'}
							onclick={() => setBranchFilter('all')}
						>
							All branches
						</button>
						{#each activity.branches as branch, index (branch)}
							<button
								type="button"
								class:active={branchFilter === branch}
								onclick={() => setBranchFilter(branch)}
							>
								<i style={`background:${branchColor(branch, index)}`}></i>
								{pretty(branch)}
							</button>
						{/each}
					</div>
				</div>

				{#if subOptions.length}
					<div class="filter-row">
						<span class="filter-label">Source</span>
						<div class="filter-chips" role="group" aria-label="Filter activity by source">
							<button
								type="button"
								class:active={subFilter === 'all'}
								onclick={() => setSubFilter('all')}
							>
								All sources
							</button>
							{#each subOptions as option (option)}
								<button
									type="button"
									class:active={subFilter === option}
									onclick={() => setSubFilter(option)}
								>
									{pretty(option)}
								</button>
							{/each}
						</div>
					</div>
				{/if}
			</div>

			{#if summary}
				<div class="summary-grid">
					<div class="summary-card">
						<span>Messages in view</span>
						<strong>{formatNumber(summary.total)}</strong>
					</div>
					<div class="summary-card">
						<span>Peak {summary.period}</span>
						<strong>{formatNumber(summary.peak.total)}</strong>
						<small>
							{summary.peak.total > 0
								? graphMode === 'month'
									? formatMonthLabel(summary.peak.label)
									: summary.peak.label
								: 'No activity'}
						</small>
					</div>
					<div class="summary-card">
						<span>Average per {summary.period}</span>
						<strong>{formatNumber(summary.average)}</strong>
					</div>
				</div>
			{/if}

			{#if summary && summary.total > 0}
			<div class="activity-readout" aria-live="polite">
				{#if activeActivityBar}
					<strong>{activeActivityBar.displayLabel}</strong>
					<span class="readout-total">{formatNumber(activeActivityBar.total)} messages</span>
					<span class="readout-parts">
						{#each activity.branches as branch, index (branch)}
							{#if (activeActivityBar.byBranch[branch] ?? 0) > 0}
								<span class="readout-part">
									<i style={`background:${branchColor(branch, index)}`}></i>
									{pretty(branch)} {formatNumber(activeActivityBar.byBranch[branch])}
								</span>
							{/if}
						{/each}
					</span>
				{:else}
					Hover over a bar to see its branch breakdown.
				{/if}
			</div>

			<div class="chart-wrap">
				<svg
					class="activity-chart"
					viewBox={`0 0 ${chart.width} ${chart.height}`}
					role="img"
					aria-label="Message activity by branch"
				>
					{#each chart.ticks as tick (tick)}
						{@const y = chart.top + chart.plotH - (tick / chart.yMax) * chart.plotH}
						<line x1={chart.left} x2={chart.width - 8} y1={y} y2={y} class="grid-line" />
						<text x={chart.left - 8} y={y + 4} text-anchor="end" class="axis-label">
							{formatCompact(tick)}
						</text>
					{/each}

					{#each chart.xTicks as bar (bar.key)}
						{@const x = bar.x + bar.width / 2}
						<text x={x} y={chart.height - 6} text-anchor="middle" class="axis-label">
							{bar.displayLabel}
						</text>
					{/each}

					{#each chart.bars as bar (bar.key)}
						<g
							class="bar"
							class:active={hoveredBar === bar.key}
							role="img"
							aria-label={`${bar.displayLabel}: ${formatNumber(bar.total)} messages`}
							onmouseenter={() => (hoveredBar = bar.key)}
							onmouseleave={() => (hoveredBar = null)}
						>
							<title>{bar.displayLabel}: {formatNumber(bar.total)} messages</title>
							<rect
								class="bar-hit"
								x={bar.slotX}
								y={chart.top}
								width={bar.slotWidth}
								height={chart.plotH}
								fill="transparent"
							/>
							{#each bar.segments as segment (segment.branch)}
								<rect
									x={bar.x}
									y={segment.y}
									width={bar.width}
									height={segment.height}
									fill={segment.color}
								/>
							{/each}
						</g>
					{/each}
				</svg>
			</div>

			{#if branchFilter === 'all'}
				<div class="activity-legend" aria-label="Branches">
					{#each activity.branches as branch, index (branch)}
						<span class="legend-item">
							<i style={`background:${branchColor(branch, index)}`}></i>{pretty(branch)}
						</span>
					{/each}
				</div>
			{/if}
			{:else}
				<div class="no-activity">No messages for this branch and source selection.</div>
			{/if}
		</section>
	{/if}
</main>

<SiteFooter />

<style>
	main {
		width: 100%;
		max-width: 1180px;
		margin: 0 auto;
		padding: 0 var(--gutter) 64px;
	}

	.hero {
		padding: 40px 0 24px;
	}

	@media (min-width: 768px) {
		.hero {
			padding: 56px 0 28px;
		}
	}

	.back-link {
		display: inline-block;
		margin-bottom: 18px;
		color: var(--muted);
		font-size: 12.5px;
		font-weight: 600;
	}

	.back-link:hover {
		color: var(--ink);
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

	.hero-kicker .dot {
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

	.activity-message {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 20px;
		border: 1px solid var(--line);
		border-radius: 16px;
		background: #fff;
		color: var(--muted);
		font-size: 13px;
	}

	.inline-btn {
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--green);
		font-size: 13px;
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 2px;
		cursor: pointer;
	}

	.activity {
		padding: 22px;
		background: #fff;
		border: 1px solid var(--line);
		border-radius: 16px;
		box-shadow: 0 16px 36px -32px rgba(40, 31, 36, 0.35);
	}

	@media (min-width: 768px) {
		.activity {
			padding: 30px;
		}
	}

	.activity-head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: 16px;
	}

	.activity h2 {
		font-family: var(--font-display);
		font-size: clamp(24px, 3vw, 32px);
		font-weight: 900;
		line-height: 0.95;
		letter-spacing: -0.03em;
	}

	.activity-head p {
		max-width: 560px;
		margin-top: 8px;
		color: var(--muted);
		font-size: 12.5px;
		line-height: 1.6;
	}

	.filter-panel {
		display: grid;
		gap: 12px;
		margin-top: 20px;
		padding-top: 18px;
		border-top: 1px solid var(--line);
	}

	.filter-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 12px;
	}

	.filter-label {
		width: 58px;
		flex: none;
		color: var(--muted);
		font-size: 10px;
		font-weight: 700;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.filter-chips {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.filter-chips button {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 6px 11px;
		border: 1px solid var(--line);
		border-radius: 999px;
		background: var(--paper);
		color: var(--muted);
		font-size: 11.5px;
		font-weight: 600;
		cursor: pointer;
		transition:
			background-color 140ms ease,
			border-color 140ms ease,
			color 140ms ease;
	}

	.filter-chips button:hover {
		border-color: var(--ink);
		color: var(--ink);
	}

	.filter-chips button.active {
		border-color: var(--green);
		background: var(--green);
		color: #f2f2f0;
	}

	.filter-chips button i {
		display: inline-block;
		width: 8px;
		height: 8px;
		border-radius: 2px;
		flex: none;
	}

	.summary-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		gap: 10px;
		margin-top: 18px;
	}

	.summary-card {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 12px 14px;
		border: 1px solid var(--line);
		border-radius: 12px;
		background: var(--paper);
	}

	.summary-card span {
		color: var(--muted);
		font-size: 10px;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.summary-card strong {
		color: var(--ink);
		font-size: 22px;
		font-weight: 600;
		letter-spacing: -0.03em;
		line-height: 1.1;
	}

	.summary-card small {
		color: var(--muted);
		font-size: 11px;
	}

	.no-activity {
		margin-top: 18px;
		padding: 32px 18px;
		border: 1px dashed var(--line);
		border-radius: 12px;
		color: var(--muted);
		font-size: 13px;
		text-align: center;
	}

	.graph-toggle {
		display: inline-flex;
		padding: 3px;
		border: 1px solid var(--line);
		border-radius: 999px;
		background: var(--paper);
	}

	.graph-toggle button {
		padding: 6px 12px;
		border: 0;
		border-radius: 999px;
		background: transparent;
		color: var(--muted);
		font-size: 11.5px;
		font-weight: 600;
		cursor: pointer;
	}

	.graph-toggle button.active {
		background: var(--ink);
		color: var(--paper);
	}

	.graph-toggle button:hover:not(.active) {
		color: var(--ink);
	}

	.activity-readout {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 12px;
		min-height: 30px;
		margin-top: 16px;
		padding: 8px 10px;
		border-radius: 10px;
		background: var(--paper);
		color: var(--muted);
		font-size: 11.5px;
	}

	.activity-readout strong {
		color: var(--ink);
		font-size: 12px;
	}

	.readout-total {
		color: var(--ink);
		font-weight: 600;
	}

	.readout-parts {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 10px;
	}

	.readout-part,
	.legend-item {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		white-space: nowrap;
	}

	.readout-part i,
	.legend-item i {
		display: inline-block;
		flex: none;
		width: 8px;
		height: 8px;
		border-radius: 2px;
	}

	.chart-wrap {
		margin-top: 12px;
		overflow-x: auto;
		padding-bottom: 4px;
	}

	.activity-chart {
		display: block;
		width: 100%;
		min-width: 760px;
		height: auto;
		overflow: visible;
	}

	.grid-line {
		stroke: var(--line);
		stroke-width: 1;
	}

	.axis-label {
		fill: var(--muted);
		font-family: var(--font-body);
		font-size: 13px;
	}

	.bar {
		cursor: default;
		outline: none;
	}

	.bar rect {
		transition: opacity 140ms ease;
	}

	.bar:not(.active) rect:not(.bar-hit) {
		opacity: 0.86;
	}

	.bar:hover rect:not(.bar-hit),
	.bar.active rect:not(.bar-hit) {
		opacity: 1;
	}

	.activity-legend {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 14px;
		margin-top: 10px;
		color: var(--muted);
		font-size: 12px;
	}
</style>
