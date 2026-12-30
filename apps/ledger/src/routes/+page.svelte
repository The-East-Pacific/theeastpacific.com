<script lang="ts">
	import { onMount } from 'svelte';
	import SiteHeader from '../../../../packages/ui/src/components/SiteHeader.svelte';
	import SiteFooter from '../../../../packages/ui/src/components/SiteFooter.svelte';

	const API = 'https://tep-archive-search.webmaster-748.workers.dev';
	const CHANNELS_URL =
		'https://raw.githubusercontent.com/The-East-Pacific/ledger/main/channels.json';
	const ACTIVITY_URL =
		'https://raw.githubusercontent.com/The-East-Pacific/ledger/main/activity.json';
	const PER_PAGE = 10;
	const RECENT_KEY = 'tep-ledger-recent-searches';
	const EXAMPLES = ['ChatTEP', 'Urth Atlas', 'Magisterium', 'Community Renewal'];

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

	interface RecentSearch {
		q: string;
		branch: string;
		sub: string;
		from: string;
		mentions: string;
		in: string;
		after: string;
		before: string;
		during: string;
		has: string;
		pinned: string;
	}

	interface ChannelOption {
		channel: string;
		messages: number;
		branches?: string[];
		earliest?: string;
		latest?: string;
	}

	interface ActivityMonth {
		month: string;
		total: number;
		byBranch: Record<string, number>;
	}

	interface ActivityData {
		branches: string[];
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

	interface FilterChip {
		key: string;
		label: string;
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
	let during = $state('');
	let has = $state('');
	let pinned = $state('');
	let page = $state(1);

	let stats = $state<StatsData | null>(null);
	let results = $state<SearchData | null>(null);
	let activeQuery = $state('');
	let searching = $state(false);
	let errorMessage = $state('');
	let advOpen = $state(false);
	let recent = $state<RecentSearch[]>([]);
	let channelOptions = $state<ChannelOption[]>([]);
	let channelOpen = $state(false);
	let channelActiveIndex = $state(-1);
	let activity = $state<ActivityData | null>(null);
	let graphMode = $state<'month' | 'year'>('month');
	let hoveredBar = $state<string | null>(null);
	let copied = $state(false);

	let qInput: HTMLInputElement;
	let channelWrap: HTMLDivElement;
	let requestSeq = 0;
	let timer: ReturnType<typeof setTimeout> | undefined;
	let recentTimer: ReturnType<typeof setTimeout> | undefined;
	let copiedTimer: ReturnType<typeof setTimeout> | undefined;

	const branchOptions = $derived(Object.keys(stats?.byBranch ?? {}).sort());

	const subOptions = $derived.by(() => {
		if (!stats) return [];
		if (branch) {
			const prefix = `${branch}|`;
			return Object.keys(stats.byBranchSub ?? {})
				.filter((key) => key.startsWith(prefix))
				.map((key) => key.slice(prefix.length))
				.sort();
		}
		return Object.keys(stats.bySub ?? {}).sort();
	});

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
		if (during) parts.push(`during:${during}`);
		if (has) parts.push(`has:${has}`);
		if (pinned) parts.push(`pinned:${pinned}`);
		return parts.join(' ').trim();
	});

	const activeHighlight = $derived(plainTerms(activeQuery));

	const filteredChannels = $derived.by(() => {
		const term = inChannel.trim().toLowerCase();
		const matches = term
			? channelOptions.filter((option) => option.channel.toLowerCase().includes(term))
			: channelOptions;
		return matches.slice(0, 60);
	});

	const activitySeries = $derived.by(() => buildActivitySeries(activity, graphMode));

	const chart = $derived.by(() => {
		const data = activity;
		if (!data || !activitySeries.length) return null;

		const width = 900;
		const height = 232;
		const top = 14;
		const bottom = 28;
		const left = 42;
		const right = 8;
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
		const barW = Math.max(1.4, Math.min(28, slotW * 0.74));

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

	const activeFilters = $derived.by(() => {
		const chips: FilterChip[] = [];
		if (searchTerm.trim()) chips.push({ key: 'q', label: `“${searchTerm.trim()}”` });
		if (branch) chips.push({ key: 'branch', label: `Branch: ${pretty(branch)}` });
		if (sub) chips.push({ key: 'sub', label: `Source: ${pretty(sub)}` });
		if (from.trim()) chips.push({ key: 'from', label: `Author: ${from.trim()}` });
		if (mentions.trim()) chips.push({ key: 'mentions', label: `Mentions: ${mentions.trim()}` });
		if (inChannel.trim()) chips.push({ key: 'in', label: `Channel: ${inChannel.trim()}` });
		if (after) chips.push({ key: 'after', label: `After: ${after}` });
		if (before) chips.push({ key: 'before', label: `Before: ${before}` });
		if (during) chips.push({ key: 'during', label: `During: ${during}` });
		if (has) chips.push({ key: 'has', label: `Has: ${has}` });
		if (pinned) chips.push({ key: 'pinned', label: `Pinned: ${pinned}` });
		return chips;
	});

	const activeAdvancedCount = $derived(
		[from, mentions, after, before, during, has, pinned].filter((value) => value.trim()).length
	);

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

	function branchCount(option: string) {
		return stats?.byBranch?.[option]?.messages ?? 0;
	}

	function subCount(option: string) {
		if (branch) return stats?.byBranchSub?.[`${branch}|${option}`]?.messages ?? 0;
		return stats?.bySub?.[option]?.messages ?? 0;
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
			.replace(/\b(from|mentions|in|before|after|during|has):("[^"]*"|\S+)/gi, ' ')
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
		during = url.searchParams.get('during') ?? '';
		has = url.searchParams.get('has') ?? '';
		pinned = url.searchParams.get('pinned') ?? '';
		page = parseInt(url.searchParams.get('page') ?? '1', 10) || 1;
		if (from || mentions || inChannel || after || before || during || has || pinned) {
			advOpen = true;
		}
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
		set('during', during.trim());
		set('has', has);
		set('pinned', pinned);
		if (page > 1) url.searchParams.set('page', String(page));
		else url.searchParams.delete('page');
		history.replaceState(null, '', url);
	}

	function loadRecent() {
		try {
			const saved = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]');
			if (Array.isArray(saved)) recent = saved.slice(0, 6);
		} catch {
			recent = [];
		}
	}

	function saveRecent(query: string) {
		if (!query) return;
		const snapshot: RecentSearch = {
			q: query,
			branch,
			sub,
			from: from.trim(),
			mentions: mentions.trim(),
			in: inChannel.trim(),
			after,
			before,
			during: during.trim(),
			has,
			pinned
		};
		const next = [
			snapshot,
			...recent.filter(
				(item) =>
					!(
						item.q === snapshot.q &&
						item.branch === snapshot.branch &&
						item.sub === snapshot.sub &&
						item.from === snapshot.from &&
						item.mentions === snapshot.mentions &&
						item.in === snapshot.in &&
						item.after === snapshot.after &&
						item.before === snapshot.before &&
						item.during === snapshot.during &&
						item.has === snapshot.has &&
						item.pinned === snapshot.pinned
					)
			)
		].slice(0, 6);
		recent = next;
		try {
			localStorage.setItem(RECENT_KEY, JSON.stringify(next));
		} catch {
			// localStorage can be unavailable in private browsing.
		}
	}

	function recentLabel(item: RecentSearch) {
		const scope = [item.branch && pretty(item.branch), item.sub && pretty(item.sub)]
			.filter(Boolean)
			.join(' / ');
		return scope ? `${item.q} · ${scope}` : item.q;
	}

	function applyRecent(item: RecentSearch) {
		searchTerm = item.q;
		branch = item.branch;
		sub = item.sub;
		from = item.from;
		mentions = item.mentions;
		inChannel = item.in;
		after = item.after;
		before = item.before;
		during = item.during;
		has = item.has;
		pinned = item.pinned;
		page = 1;
		runSearch();
	}

	function clearRecent() {
		recent = [];
		try {
			localStorage.removeItem(RECENT_KEY);
		} catch {
			// ignore
		}
	}

	async function copyText(text: string) {
		try {
			if (navigator.clipboard && window.isSecureContext) {
				await navigator.clipboard.writeText(text);
				return true;
			}
		} catch {
			// fall through to execCommand
		}
		const area = document.createElement('textarea');
		area.value = text;
		area.setAttribute('readonly', '');
		area.style.position = 'fixed';
		area.style.left = '-9999px';
		document.body.appendChild(area);
		area.select();
		let ok = false;
		try {
			ok = document.execCommand('copy');
		} catch {
			ok = false;
		}
		document.body.removeChild(area);
		return ok;
	}

	async function copySearchLink() {
		writeUrl();
		if (await copyText(location.href)) {
			copied = true;
			clearTimeout(copiedTimer);
			copiedTimer = setTimeout(() => (copied = false), 1500);
		}
	}

	function removeFilter(key: string) {
		switch (key) {
			case 'q':
				searchTerm = '';
				break;
			case 'branch':
				branch = '';
				break;
			case 'sub':
				sub = '';
				break;
			case 'from':
				from = '';
				break;
			case 'mentions':
				mentions = '';
				break;
			case 'in':
				inChannel = '';
				break;
			case 'after':
				after = '';
				break;
			case 'before':
				before = '';
				break;
			case 'during':
				during = '';
				break;
			case 'has':
				has = '';
				break;
			case 'pinned':
				pinned = '';
				break;
		}
		restartSearch();
	}

	function clearAllFilters() {
		searchTerm = '';
		branch = '';
		sub = '';
		from = '';
		mentions = '';
		inChannel = '';
		after = '';
		before = '';
		during = '';
		has = '';
		pinned = '';
		page = 1;
		runSearch();
		qInput?.focus();
	}

	function clearQuery() {
		searchTerm = '';
		restartSearch();
		qInput?.focus();
	}

	function applyExample(example: string) {
		searchTerm = example;
		page = 1;
		runSearch();
	}

	function chooseChannel(channel: string) {
		inChannel = channel;
		channelOpen = false;
		channelActiveIndex = -1;
		page = 1;
		runSearch();
	}

	function applyChannel(channel: string) {
		chooseChannel(channel);
	}

	function handleChannelFocus() {
		channelOpen = true;
		channelActiveIndex = -1;
	}

	function handleChannelInput() {
		channelOpen = true;
		channelActiveIndex = -1;
		handleInput();
	}

	function handleChannelKeydown(event: KeyboardEvent) {
		const count = filteredChannels.length;
		if (event.key === 'ArrowDown') {
			event.preventDefault();
			channelOpen = true;
			if (count > 0) {
				channelActiveIndex = (channelActiveIndex + 1 + count) % count;
			}
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			channelOpen = true;
			if (count > 0) {
				channelActiveIndex = channelActiveIndex <= 0 ? count - 1 : channelActiveIndex - 1;
			}
		} else if (
			event.key === 'Enter' &&
			channelOpen &&
			channelActiveIndex >= 0 &&
			filteredChannels[channelActiveIndex]
		) {
			event.preventDefault();
			chooseChannel(filteredChannels[channelActiveIndex].channel);
		} else if (event.key === 'Escape') {
			channelOpen = false;
			channelActiveIndex = -1;
		}
	}

	function handleWindowPointerDown(event: PointerEvent) {
		if (channelWrap && !channelWrap.contains(event.target as Node)) {
			channelOpen = false;
			channelActiveIndex = -1;
		}
	}

	async function loadChannels() {
		try {
			const res = await fetch(CHANNELS_URL);
			if (!res.ok) return;
			const data = await res.json();
			if (Array.isArray(data)) {
				channelOptions = data
					.filter((item) => item && typeof item.channel === 'string')
					.sort(
						(a, b) =>
							(Number(b.messages) || 0) - (Number(a.messages) || 0) ||
							a.channel.localeCompare(b.channel)
					);
			}
		} catch {
			// Channel suggestions are optional; the channel filter still works manually.
		}
	}

	function setDatePreset(days: number | null) {
		const today = new Date();
		const end = today.toISOString().slice(0, 10);
		if (days === null) {
			after = `${today.getUTCFullYear()}-01-01`;
		} else {
			const start = new Date(today);
			start.setUTCDate(start.getUTCDate() - days);
			after = start.toISOString().slice(0, 10);
		}
		before = end;
		restartSearch();
	}

	function handleBranchChange() {
		if (sub && !subOptions.includes(sub)) sub = '';
		restartSearch();
	}

	function isTypingTarget(target: EventTarget | null) {
		const el = target as HTMLElement | null;
		if (!el) return false;
		return (
			el.tagName === 'INPUT' ||
			el.tagName === 'TEXTAREA' ||
			el.tagName === 'SELECT' ||
			el.isContentEditable
		);
	}

	function handleGlobalKeydown(event: KeyboardEvent) {
		if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
			event.preventDefault();
			qInput?.focus();
			qInput?.select();
			return;
		}
		if (event.key === '/' && !isTypingTarget(event.target)) {
			event.preventDefault();
			qInput?.focus();
			return;
		}
		if (event.key === 'Escape' && document.activeElement === qInput) {
			if (searchTerm) {
				searchTerm = '';
				restartSearch();
			}
			qInput?.blur();
		}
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

	function buildActivitySeries(data: ActivityData | null, mode: 'month' | 'year'): ActivityPoint[] {
		if (!data?.months?.length) return [];

		if (mode === 'year') {
			const totals = new Map<string, ActivityPoint>();
			for (const bin of data.months) {
				const year = bin.month.slice(0, 4);
				let entry = totals.get(year);
				if (!entry) {
					entry = { key: year, label: year, total: 0, byBranch: {} };
					totals.set(year, entry);
				}
				entry.total += bin.total;
				for (const [branch, count] of Object.entries(bin.byBranch)) {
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
			const bin = byMonth.get(key);
			out.push({
				key,
				label: key,
				total: bin?.total ?? 0,
				byBranch: bin?.byBranch ?? {}
			});
			month++;
			if (month > 12) {
				month = 1;
				year++;
			}
		}
		return out;
	}

	async function loadActivity() {
		try {
			const res = await fetch(ACTIVITY_URL);
			if (!res.ok) return;
			const data = await res.json();
			if (data && Array.isArray(data.branches) && Array.isArray(data.months)) {
				activity = data as ActivityData;
			}
		} catch {
			// Activity chart is optional.
		}
	}

	function setGraphMode(mode: 'month' | 'year') {
		graphMode = mode;
		hoveredBar = null;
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
		clearTimeout(timer);
		clearTimeout(recentTimer);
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
			recentTimer = setTimeout(() => {
				if (composedQuery.trim() === query) saveRecent(query);
			}, 1000);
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
		const query = composedQuery.trim();
		if (query) saveRecent(query);
		restartSearch();
	}

	function changePage(delta: number) {
		if (!results) return;
		page = results.page + delta;
		runSearch();
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	onMount(() => {
		readUrl();
		loadRecent();
		loadChannels();
		loadActivity();
		loadStats();
		window.addEventListener('keydown', handleGlobalKeydown);
		window.addEventListener('pointerdown', handleWindowPointerDown);
		if (composedQuery.trim()) runSearch();
		return () => {
			window.removeEventListener('keydown', handleGlobalKeydown);
			window.removeEventListener('pointerdown', handleWindowPointerDown);
			clearTimeout(timer);
			clearTimeout(recentTimer);
			clearTimeout(copiedTimer);
		};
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

	<form class="searchcard" id="searchForm" role="search" onsubmit={handleSubmit}>
		<div class="search-field">
			{#if searching}
				<span class="search-icon spinner" aria-hidden="true"></span>
			{:else}
				<span class="search-icon" aria-hidden="true">
					<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<circle cx="11" cy="11" r="6" />
						<path d="m21 21-4.3-4.3" />
					</svg>
				</span>
			{/if}
			<input
				id="q"
				type="search"
				placeholder="Search messages…"
				aria-label="Search the archive"
				autocomplete="off"
				spellcheck="false"
				bind:this={qInput}
				bind:value={searchTerm}
				oninput={handleInput}
			/>
			{#if searchTerm}
				<button
					type="button"
					class="search-clear"
					aria-label="Clear search"
					onclick={clearQuery}
				>
					<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<path d="M18 6 6 18" />
						<path d="m6 6 12 12" />
					</svg>
				</button>
			{:else}
				<kbd class="shortcut" aria-hidden="true">/</kbd>
			{/if}
		</div>

		<select
			id="branch"
			aria-label="Filter by branch"
			bind:value={branch}
			onchange={handleBranchChange}
		>
			<option value="">All branches</option>
			{#each branchOptions as option}
				<option value={option}>{pretty(option)} ({formatNumber(branchCount(option))})</option>
			{/each}
		</select>

		<select id="sub" aria-label="Filter by source" bind:value={sub} onchange={restartSearch}>
			<option value="">All sources</option>
			{#each subOptions as option}
				<option value={option}>{pretty(option)} ({formatNumber(subCount(option))})</option>
			{/each}
		</select>

		<div class="channel-combo" bind:this={channelWrap}>
			<input
				id="fIn"
				class="channel-input"
				type="text"
				placeholder="All channels"
				aria-label="Filter by channel"
				role="combobox"
				aria-autocomplete="list"
				aria-expanded={channelOpen}
				aria-controls="channel-menu"
				autocomplete="off"
				bind:value={inChannel}
				onfocus={handleChannelFocus}
				oninput={handleChannelInput}
				onkeydown={handleChannelKeydown}
			/>
			{#if channelOpen}
				<div class="channel-menu" id="channel-menu" role="listbox">
					<button
						type="button"
						class="channel-option channel-option-all"
						role="option"
						aria-selected={!inChannel}
						onmousedown={(event) => event.preventDefault()}
						onclick={() => chooseChannel('')}
					>
						<span>All channels</span>
					</button>
					{#each filteredChannels as option, index (option.channel)}
						<button
							type="button"
							class="channel-option"
							class:active={index === channelActiveIndex}
							role="option"
							aria-selected={inChannel === option.channel}
							onmousedown={(event) => event.preventDefault()}
							onclick={() => chooseChannel(option.channel)}
						>
							<span class="channel-option-name">{option.channel}</span>
							<span class="channel-option-count">{formatNumber(option.messages)}</span>
						</button>
					{:else}
						<div class="channel-no-match">
							{#if inChannel.trim()}
								No channels match &ldquo;{inChannel.trim()}&rdquo;
							{:else}
								Channel suggestions unavailable. Type a channel name to filter.
							{/if}
						</div>
					{/each}
				</div>
			{/if}
		</div>

		<button type="submit">Search</button>
	</form>

	{#if channelOptions.length && !activeFilters.length && !searching}
		<div class="recent-row">
			<span class="recent-label">Top channels</span>
			<div class="recent-chips">
				{#each channelOptions.slice(0, 6) as option}
					<button
						type="button"
						class="recent-chip"
						onclick={() => applyChannel(option.channel)}
					>
						{option.channel}
						<span class="chip-count">{formatNumber(option.messages)}</span>
					</button>
				{/each}
			</div>
		</div>
	{/if}

	{#if recent.length && !activeFilters.length && !searching}
		<div class="recent-row">
			<span class="recent-label">Recent</span>
			<div class="recent-chips">
				{#each recent as item}
					<button type="button" class="recent-chip" onclick={() => applyRecent(item)}>
						{recentLabel(item)}
					</button>
				{/each}
			</div>
			<button type="button" class="text-btn" onclick={clearRecent}>Clear</button>
		</div>
	{/if}

	{#if activeFilters.length}
		<div class="filters-bar">
			<div class="chips">
				{#each activeFilters as chip}
					<button
						type="button"
						class="chip"
						aria-label={`Remove filter ${chip.label}`}
						onclick={() => removeFilter(chip.key)}
					>
						{chip.label}<span aria-hidden="true">×</span>
					</button>
				{/each}
				<button type="button" class="clear-filters" onclick={clearAllFilters}>
					Clear all
				</button>
			</div>
			<button type="button" class="copy-link" onclick={copySearchLink}>
				{copied ? 'Copied' : 'Copy link'}
			</button>
		</div>
	{/if}

	<details class="adv" id="adv" bind:open={advOpen}>
		<summary>
			Advanced filters
			{#if activeAdvancedCount}
				<span class="count-badge">{activeAdvancedCount}</span>
			{/if}
		</summary>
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
				After
				<input id="fAfter" type="date" bind:value={after} onchange={restartSearch} />
			</label>
			<label>
				Before
				<input id="fBefore" type="date" bind:value={before} onchange={restartSearch} />
			</label>
			<label>
				During
				<input
					id="fDuring"
					type="text"
					placeholder="e.g. 2024 or 2024-05"
					autocomplete="off"
					bind:value={during}
					oninput={handleInput}
				/>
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
		<div class="date-presets">
			<span>Quick dates</span>
			<button type="button" onclick={() => setDatePreset(7)}>Last 7 days</button>
			<button type="button" onclick={() => setDatePreset(30)}>Last 30 days</button>
			<button type="button" onclick={() => setDatePreset(null)}>This year</button>
		</div>
	</details>

	<details class="tips">
		<summary>Search tips</summary>
		<div class="tips-body">
			<p>Use operators in the search box, or fill in the advanced filters above.</p>
			<ul>
				<li><code>from:alice</code> messages by an author</li>
				<li><code>mentions:bob</code> messages mentioning someone</li>
				<li><code>in:cabinet</code> messages from a channel</li>
				<li><code>after:2025-01-01</code> or <code>during:2024</code> by date</li>
				<li><code>has:image</code>, <code>has:file</code>, <code>pinned:true</code> by content</li>
			</ul>
			<p>Negate an operator with <code>-</code>, for example <code>-has:image</code>.</p>
		</div>
	</details>

	<div id="status" aria-live="polite" aria-busy={searching}>
		{#if searching}
			Searching…
		{:else if errorMessage}
			{errorMessage}
			<button type="button" class="inline-btn" onclick={restartSearch}>Retry</button>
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

	{#if chart && activity && !activeQuery && !searching}
		<section class="activity" aria-labelledby="activity-title">
			<div class="activity-head">
				<div>
					<span class="activity-kicker">Activity</span>
					<h2 id="activity-title">Message activity.</h2>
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

			<div class="activity-legend" aria-label="Branches">
				{#each activity.branches as branch, index (branch)}
					<span class="legend-item">
						<i style={`background:${branchColor(branch, index)}`}></i>{pretty(branch)}
					</span>
				{/each}
			</div>
		</section>
	{/if}

	{#if searching}
		<div class="skeleton-list" aria-hidden="true">
			{#each [0, 1, 2] as _, index (index)}
				<div class="hit skeleton">
					<div class="sk-line sk-short"></div>
					<div class="sk-line"></div>
					<div class="sk-line"></div>
					<div class="sk-line sk-short"></div>
				</div>
			{/each}
		</div>
	{:else if results && results.total === 0 && activeQuery}
		<div class="empty-state">
			<p>Try fewer words, a different spelling, or remove a filter.</p>
			<div class="example-row">
				<span>Try:</span>
				{#each EXAMPLES as example}
					<button type="button" class="example-chip" onclick={() => applyExample(example)}>
						{example}
					</button>
				{/each}
			</div>
		</div>
	{:else if results && results.hits.length}
		<div id="results" aria-busy={searching}>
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

	.searchcard {
		margin: 26px 0 12px;
		padding: 14px;
		background: #fff;
		border: 1px solid var(--line);
		border-radius: 16px;
		display: flex;
		gap: 10px;
		flex-wrap: wrap;
		box-shadow: 0 16px 36px -30px rgba(40, 31, 36, 0.35);
	}

	.search-field {
		position: relative;
		flex: 1 1 280px;
		min-width: 0;
		display: flex;
		align-items: center;
	}

	.search-icon {
		position: absolute;
		left: 14px;
		display: flex;
		align-items: center;
		justify-content: center;
		color: var(--muted);
		pointer-events: none;
	}

	.spinner {
		width: 16px;
		height: 16px;
		border: 2px solid var(--line);
		border-top-color: var(--green);
		border-radius: 50%;
		animation: spin 0.7s linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	.search-field input {
		width: 100%;
		min-width: 0;
		height: 48px;
		padding: 0 84px 0 42px;
		font-size: 16px;
		border: 1px solid var(--line);
		border-radius: 10px;
		background: var(--paper);
		color: var(--ink);
		outline: none;
		transition:
			border-color 160ms ease,
			box-shadow 160ms ease;
	}

	.search-field input::placeholder {
		color: #958c90;
	}

	.search-field input:focus {
		border-color: var(--green);
		background: #fff;
		box-shadow: 0 0 0 3px rgba(26, 111, 52, 0.12);
	}

	.search-field input::-webkit-search-cancel-button {
		display: none;
	}

	.search-clear {
		position: absolute;
		right: 9px;
		display: grid;
		place-items: center;
		width: 30px;
		height: 30px;
		border: 0;
		border-radius: 8px;
		background: var(--soft);
		color: var(--muted);
		cursor: pointer;
	}

	.search-clear:hover {
		color: var(--ink);
		background: #e0ded9;
	}

	.shortcut {
		position: absolute;
		right: 12px;
		padding: 2px 7px;
		border: 1px solid var(--line);
		border-radius: 5px;
		background: #fff;
		color: var(--muted);
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
		font-size: 11px;
		line-height: 1.4;
		pointer-events: none;
	}

	@media (max-width: 700px) {
		.shortcut {
			display: none;
		}
	}

	.searchcard select {
		flex: 1 1 150px;
		height: 48px;
		padding: 0 12px;
		font-size: 13.5px;
		border: 1px solid var(--line);
		border-radius: 10px;
		background: var(--paper);
		color: var(--ink);
		outline: none;
	}

	.channel-combo {
		position: relative;
		flex: 1 1 170px;
		min-width: 0;
	}

	.channel-combo .channel-input {
		width: 100%;
		height: 48px;
		padding: 0 12px;
		font-size: 13.5px;
		border: 1px solid var(--line);
		border-radius: 10px;
		background: var(--paper);
		color: var(--ink);
		outline: none;
		transition:
			border-color 160ms ease,
			box-shadow 160ms ease;
	}

	.channel-combo .channel-input::placeholder {
		color: #958c90;
	}

	.channel-combo .channel-input:focus {
		border-color: var(--green);
		background: #fff;
		box-shadow: 0 0 0 3px rgba(26, 111, 52, 0.12);
	}

	.channel-menu {
		position: absolute;
		top: calc(100% + 6px);
		left: 0;
		right: 0;
		z-index: 30;
		min-width: 260px;
		max-height: 320px;
		overflow-y: auto;
		padding: 5px;
		border: 1px solid var(--line);
		border-radius: 12px;
		background: #fff;
		box-shadow: 0 22px 50px -26px rgba(40, 31, 36, 0.45);
	}

	.channel-option {
		width: 100%;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 9px 10px;
		border: 0;
		border-radius: 8px;
		background: transparent;
		color: var(--ink);
		font-size: 13px;
		text-align: left;
		cursor: pointer;
	}

	.channel-option:hover,
	.channel-option.active {
		background: var(--soft);
	}

	.channel-option-all {
		margin-bottom: 3px;
		border-bottom: 1px solid var(--line);
		border-radius: 8px 8px 0 0;
		font-weight: 600;
	}

	.channel-option[aria-selected='true'] {
		color: var(--green2);
		font-weight: 600;
	}

	.channel-option-name {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.channel-option-count {
		flex: none;
		color: var(--muted);
		font-size: 10.5px;
	}

	.channel-no-match {
		padding: 12px 10px;
		color: var(--muted);
		font-size: 12px;
	}

	.searchcard button[type='submit'] {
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

	.searchcard button[type='submit']:hover {
		background: var(--green2);
	}

	@media (max-width: 600px) {
		.searchcard button[type='submit'] {
			flex: 1 1 100%;
		}
	}

	.recent-row {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 8px;
		margin: 0 2px 10px;
		font-size: 12px;
		color: var(--muted);
	}

	.recent-label {
		font-size: 10px;
		font-weight: 700;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.recent-chips {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.recent-chip {
		padding: 5px 10px;
		border: 1px solid var(--line);
		border-radius: 999px;
		background: #fff;
		color: var(--ink);
		font-size: 12px;
		cursor: pointer;
	}

	.recent-chip:hover {
		border-color: var(--green);
		color: var(--green2);
	}

	.chip-count {
		margin-left: 4px;
		color: var(--muted);
		font-size: 10.5px;
	}

	.text-btn {
		border: 0;
		background: transparent;
		color: var(--muted);
		font-size: 11.5px;
		text-decoration: underline;
		text-underline-offset: 2px;
		cursor: pointer;
	}

	.text-btn:hover {
		color: var(--ink);
	}

	.filters-bar {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 12px;
		margin: 0 0 12px;
	}

	.chips {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 6px;
	}

	.chip {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		max-width: 100%;
		padding: 5px 9px 5px 10px;
		border: 1px solid #cfe2d4;
		border-radius: 999px;
		background: var(--green-soft);
		color: var(--green2);
		font-size: 11.5px;
		font-weight: 500;
		cursor: pointer;
	}

	.chip span {
		font-size: 14px;
		line-height: 1;
		opacity: 0.6;
	}

	.chip:hover {
		border-color: var(--green);
		background: #d4e9da;
	}

	.clear-filters,
	.copy-link {
		padding: 5px 10px;
		border: 1px solid var(--line);
		border-radius: 999px;
		background: #fff;
		color: var(--muted);
		font-size: 11.5px;
		font-weight: 500;
		cursor: pointer;
		white-space: nowrap;
	}

	.clear-filters:hover,
	.copy-link:hover {
		border-color: var(--ink);
		color: var(--ink);
	}

	.copy-link {
		flex: none;
	}

	.adv {
		margin: 0 0 10px;
	}

	.adv summary,
	.tips summary {
		cursor: pointer;
		color: var(--muted);
		font-size: 12.5px;
		font-weight: 600;
		padding: 5px 2px;
		user-select: none;
		width: max-content;
	}

	.adv summary:hover,
	.tips summary:hover {
		color: var(--ink);
	}

	.count-badge {
		display: inline-grid;
		place-items: center;
		min-width: 17px;
		height: 17px;
		margin-left: 5px;
		padding: 0 5px;
		border-radius: 999px;
		background: var(--green);
		color: #f2f2f0;
		font-size: 10px;
		font-weight: 700;
		line-height: 1;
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

	.date-presets {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 6px;
		margin-top: 10px;
		font-size: 11px;
		color: var(--muted);
	}

	.date-presets span {
		margin-right: 2px;
		font-weight: 600;
	}

	.date-presets button {
		padding: 5px 10px;
		border: 1px solid var(--line);
		border-radius: 999px;
		background: #fff;
		color: var(--ink);
		font-size: 11.5px;
		cursor: pointer;
	}

	.date-presets button:hover {
		border-color: var(--green);
		color: var(--green2);
	}

	.tips {
		margin: 0 0 14px;
	}

	.tips-body {
		margin-top: 8px;
		padding: 14px;
		border: 1px solid var(--line);
		border-radius: 12px;
		background: #fff;
		color: var(--muted);
		font-size: 12px;
		line-height: 1.75;
	}

	.tips-body ul {
		margin: 8px 0;
		padding-left: 18px;
	}

	.tips-body code {
		background: var(--soft);
		padding: 1px 5px;
		border-radius: 4px;
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
		font-size: 11px;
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
		margin: 0 5px;
		color: var(--muted);
		opacity: 0.5;
	}

	.inline-btn {
		margin-left: 6px;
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

	.hit {
		background: #fff;
		border: 1px solid var(--line);
		border-radius: 14px;
		padding: 16px 18px;
		margin: 12px 0;
		box-shadow: 0 10px 26px -30px rgba(40, 31, 36, 0.35);
	}

	.activity {
		margin: 4px 0 18px;
		padding: 20px;
		background: #fff;
		border: 1px solid var(--line);
		border-radius: 16px;
		box-shadow: 0 16px 36px -32px rgba(40, 31, 36, 0.35);
	}

	@media (min-width: 768px) {
		.activity {
			padding: 24px;
		}
	}

	.activity-head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: 16px;
	}

	.activity-kicker {
		display: block;
		color: var(--green);
		font-size: 10px;
		font-weight: 700;
		letter-spacing: 0.12em;
		text-transform: uppercase;
	}

	.activity h2 {
		margin-top: 6px;
		font-size: clamp(24px, 3vw, 32px);
		line-height: 0.95;
	}

	.activity-head p {
		max-width: 560px;
		margin-top: 8px;
		color: var(--muted);
		font-size: 12.5px;
		line-height: 1.6;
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
		margin-top: 10px;
	}

	.activity-chart {
		display: block;
		width: 100%;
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
		font-size: 10px;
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
		margin-top: 8px;
		color: var(--muted);
		font-size: 11px;
	}

	.skeleton-list {
		margin-top: 4px;
	}

	.skeleton {
		pointer-events: none;
	}

	.sk-line {
		height: 11px;
		margin: 9px 0;
		border-radius: 999px;
		background: linear-gradient(90deg, var(--soft) 25%, #f5f4f1 50%, var(--soft) 75%);
		background-size: 200% 100%;
		animation: shimmer 1.2s ease-in-out infinite;
	}

	.sk-line:first-child {
		margin-top: 0;
	}

	.sk-short {
		width: 35%;
	}

	@keyframes shimmer {
		from {
			background-position: 200% 0;
		}
		to {
			background-position: -200% 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.sk-line,
		.spinner {
			animation: none;
		}
	}

	.empty-state {
		padding: 22px;
		border: 1px dashed var(--line);
		border-radius: 14px;
		background: #fff;
		color: var(--muted);
		font-size: 13px;
	}

	.empty-state p {
		margin: 0;
	}

	.example-row {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 6px;
		margin-top: 12px;
		font-size: 11px;
	}

	.example-chip {
		padding: 5px 10px;
		border: 1px solid var(--line);
		border-radius: 999px;
		background: var(--paper);
		color: var(--ink);
		font-size: 11.5px;
		font-weight: 500;
		cursor: pointer;
	}

	.example-chip:hover {
		border-color: var(--green);
		color: var(--green2);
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
