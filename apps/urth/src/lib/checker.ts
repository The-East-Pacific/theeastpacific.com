/**
 * Snapshot Check — browser-side TEPwiki infobox reader and sanity checker.
 *
 * Deterministic only: wikitext parsing, unit conversion and arithmetic checks.
 * No AI model and no external library. The Worker supplies the current public
 * wikitext for a TEPwiki article; this module turns it into facts and flags.
 */

export type Severity = 'high' | 'medium' | 'low' | 'info';

export interface CheckFact {
	key: string;
	label: string;
	value: string;
	source?: string;
}

export interface CheckIssue {
	severity: Severity;
	code: string;
	message: string;
	suggestion?: string;
	fields?: string[];
}

export interface PageCheckResult {
	title: string;
	kind: string;
	kindLabel: string;
	template: string | null;
	facts: CheckFact[];
	issues: CheckIssue[];
	counts: {
		facts: number;
		issues: number;
		high: number;
		medium: number;
		low: number;
		info: number;
	};
}

interface Scalar {
	raw: string;
	value: string;
	field: string;
}

interface PopObs {
	qualifier: 'estimate' | 'census' | 'total';
	year: number | null;
	value: number | null;
	raw: string;
	cleaned: string;
	field: string;
	status: 'parsed' | 'needs_review';
	notes: string[];
}

interface AreaObs {
	value: number | null;
	raw: string;
	cleaned: string;
	field: string;
	status: 'parsed' | 'needs_review';
}

interface DensityObs {
	value: number | null;
	raw: string;
	cleaned: string;
	field: string;
	status: 'parsed' | 'needs_review';
}

interface GdpObs {
	measure: 'nominal' | 'ppp';
	stat: 'total' | 'per_capita';
	year: number | null;
	value: number | null;
	raw: string;
	cleaned: string;
	base: string;
	field: string;
	currencyMarker: string | null;
	status: 'parsed' | 'needs_review';
	notes: string[];
}

interface IndicatorObs {
	value: number | null;
	year: number | null;
	raw: string;
	cleaned: string;
	field: string;
}

const SQ_MI_PER_KM2 = 0.38610215854244584;
const SCALE_WORDS: Record<string, number> = {
	thousand: 1_000,
	million: 1_000_000,
	mn: 1_000_000,
	mln: 1_000_000,
	billion: 1_000_000_000,
	bn: 1_000_000_000,
	bln: 1_000_000_000,
	trillion: 1_000_000_000_000,
	tn: 1_000_000_000_000,
	trl: 1_000_000_000_000
};
const SCALE_PATTERN = Object.keys(SCALE_WORDS)
	.sort((a, b) => b.length - a.length)
	.join('|');
const QUANTITY_RE = new RegExp(`(\\d[\\d,]*(?:\\.\\d+)?)\\s*(${SCALE_PATTERN})?\\b`, 'i');
const FLAG_TEMPLATES = new Set([
	'increase',
	'decrease',
	'steady',
	'increase/decrease',
	'up',
	'down',
	'nochange',
	'same'
]);
const KIND_LABELS: Record<string, string> = {
	sovereign_state: 'Sovereign state',
	territory: 'Territory',
	contested_territory: 'Contested territory',
	unknown: 'Unresolved'
};

const COMMENT_RE = /<!--[\s\S]*?-->/g;
const REF_RE = /<ref\b[^>]*\/>|<ref\b[^>]*>[\s\S]*?<\/ref>/gi;

function findTemplate(text: string): string | null {
	const match = /\{\{\s*Infobox/i.exec(text);
	if (!match) return null;
	const start = match.index;
	let depth = 0;
	for (let i = start; i < text.length - 1; i += 1) {
		const pair = text.slice(i, i + 2);
		if (pair === '{{') {
			depth += 1;
			i += 1;
		} else if (pair === '}}') {
			depth -= 1;
			i += 1;
			if (depth === 0) return text.slice(start, i + 1);
		}
	}
	return null;
}

function splitTopLevel(body: string): string[] {
	const parts: string[] = [];
	let buffer = '';
	let braces = 0;
	let brackets = 0;
	for (let i = 0; i < body.length; i += 1) {
		const pair = body.slice(i, i + 2);
		if (pair === '{{') {
			braces += 1;
			buffer += pair;
			i += 1;
		} else if (pair === '}}') {
			braces = Math.max(0, braces - 1);
			buffer += pair;
			i += 1;
		} else if (pair === '[[') {
			brackets += 1;
			buffer += pair;
			i += 1;
		} else if (pair === ']]') {
			brackets = Math.max(0, brackets - 1);
			buffer += pair;
			i += 1;
		} else if (body[i] === '|' && braces === 0 && brackets === 0) {
			parts.push(buffer);
			buffer = '';
		} else {
			buffer += body[i];
		}
	}
	parts.push(buffer);
	return parts;
}

function parseInfobox(text: string): { templateName: string; params: Record<string, string> } | null {
	const raw = findTemplate(text);
	if (!raw) return null;
	const template = raw.replace(COMMENT_RE, '');
	const body = template.slice(2, -2);
	const parts = splitTopLevel(body);
	const templateName = (parts[0] ?? '').trim();
	const params: Record<string, string> = {};
	for (const part of parts.slice(1)) {
		const eq = part.indexOf('=');
		if (eq === -1) continue;
		const key = part
			.slice(0, eq)
			.trim()
			.toLowerCase()
			.replace(/\s+/g, '_');
		if (key) params[key] = part.slice(eq + 1).trim();
	}
	return { templateName, params };
}

function decodeEntities(value: string): string {
	if (typeof document !== 'undefined') {
		const area = document.createElement('textarea');
		area.innerHTML = value;
		return area.value;
	}
	return value
		.replaceAll('&nbsp;', ' ')
		.replaceAll('&amp;', '&')
		.replaceAll('&quot;', '"')
		.replaceAll('&#39;', "'")
		.replaceAll('&lt;', '<')
		.replaceAll('&gt;', '>');
}

function cleanWikiText(value: string | undefined | null): string {
	if (value === undefined || value === null) return '';
	let text = String(value);
	text = text.replace(COMMENT_RE, '');
	text = text.replace(REF_RE, '');
	text = text.replace(/<br\s*\/?>/gi, ' ');
	text = text.replace(/<hr\s*\/?>/gi, ' ');
	for (let pass = 0; pass < 4; pass += 1) {
		const next = text.replace(/\{\{([^{}]*)\}\}/g, (_match, inner: string) => {
			const content = inner.trim();
			if (FLAG_TEMPLATES.has(content.toLowerCase())) return '';
			if (content.includes('|')) {
				const segments = content
					.split('|')
					.map((segment) => segment.trim())
					.filter(Boolean);
				return segments[segments.length - 1] ?? '';
			}
			return '';
		});
		if (next === text) break;
		text = next;
	}
	text = text.replace(/\[\[([^\[\]]+?)\]\]/g, (_match, inner: string) => {
		const [targetRaw, ...rest] = inner.split('|');
		const target = targetRaw.trim();
		const lower = target.toLowerCase();
		if (lower.startsWith('file:') || lower.startsWith('image:') || lower.startsWith('category:')) {
			return '';
		}
		return rest.length ? rest.join('|').trim() : target;
	});
	text = text.replace(/\[https?:\/\/[^\s\]]+\s*([^\]]*)\]/g, (_match, label: string) => label.trim());
	text = text.replace(/''+/g, '');
	text = text.replace(/<[^>]+>/g, ' ');
	text = decodeEntities(text);
	text = text.replaceAll('\u00a0', ' ').replaceAll('\u200b', '');
	text = text.replace(/\s+/g, ' ').trim();
	return text.replace(/^\|+|\|+$/g, '');
}

function stripTrailingRank(text: string): string {
	return text.replace(/\s*\(\s*\d+\s*(?:st|nd|rd|th)\s*\)\s*$/i, '').trim();
}

function parsePlainNumber(text: string | null | undefined): number | null {
	if (text === null || text === undefined) return null;
	const value = stripTrailingRank(String(text)).trim().replaceAll(',', '').replaceAll(' ', '');
	if (!/^[+-]?\d+(?:\.\d+)?$/.test(value)) return null;
	return Number(value);
}

function parseQuantity(text: string | null | undefined) {
	if (text === null || text === undefined) return null;
	const value = stripTrailingRank(String(text).trim());
	const match = QUANTITY_RE.exec(value);
	if (!match) return null;
	const number = Number(match[1].replaceAll(',', ''));
	const scale = (match[2] ?? '').toLowerCase();
	const multiplier = scale ? (SCALE_WORDS[scale] ?? 1) : 1;
	const prefix = value.slice(0, match.index).trim();
	const suffix = value.slice(match.index + match[0].length).trim();
	return {
		value: number * multiplier,
		prefix: prefix || null,
		suffix: suffix || null,
		scale: scale || null
	};
}

function parseYear(text: string | undefined | null): number | null {
	if (!text) return null;
	const match = /\b(\d{4})\b/.exec(text);
	if (!match) return null;
	const year = Number(match[1]);
	return year >= 1000 && year <= 2200 ? year : null;
}

function normalizeDrivesOn(cleaned: string | null): string | null {
	if (!cleaned) return null;
	const low = cleaned.trim().toLowerCase().replace(/^the\s+/, '');
	if (low.startsWith('right')) return 'right';
	if (low.startsWith('left')) return 'left';
	return cleaned.trim();
}

function formatNumber(value: number | null | undefined, decimals?: number): string {
	if (value === null || value === undefined || Number.isNaN(value)) return '—';
	if (decimals !== undefined) {
		return value.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
	}
	if (Number.isInteger(value)) return value.toLocaleString('en-US');
	return value.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function compactNumber(value: number): string {
	const abs = Math.abs(value);
	if (abs >= 1e12) return `${(value / 1e12).toLocaleString('en-US', { maximumFractionDigits: 3 })} trillion`;
	if (abs >= 1e9) return `${(value / 1e9).toLocaleString('en-US', { maximumFractionDigits: 3 })} billion`;
	if (abs >= 1e6) return `${(value / 1e6).toLocaleString('en-US', { maximumFractionDigits: 3 })} million`;
	if (abs >= 1000) return value.toLocaleString('en-US', { maximumFractionDigits: 0 });
	return value.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function scalar(params: Record<string, string>, key: string): Scalar | null {
	const raw = params[key];
	if (raw === undefined) return null;
	const trimmed = raw.trim();
	const value = cleanWikiText(raw);
	if (!value) return null;
	return { raw: trimmed, value, field: key };
}

function firstScalar(params: Record<string, string>, keys: string[]): Scalar | null {
	for (const key of keys) {
		const found = scalar(params, key);
		if (found) return found;
	}
	return null;
}

function popObs(
	params: Record<string, string>,
	key: string,
	qualifier: PopObs['qualifier'],
	yearKey: string
): PopObs | null {
	const raw = params[key];
	if (raw === undefined) return null;
	const cleaned = cleanWikiText(raw);
	if (!cleaned) return null;
	const value = parsePlainNumber(cleaned);
	const yearRaw = cleanWikiText(params[yearKey]);
	const year = yearRaw ? parseYear(yearRaw) : null;
	const notes: string[] = [];
	let status: PopObs['status'] = 'parsed';
	if (value === null) {
		status = 'needs_review';
		notes.push('Could not parse a numeric population value.');
	} else if (value < 1000) {
		status = 'needs_review';
		notes.push('Implausibly small for a population; may be a year entered in the population field.');
	}
	if (year === null && (qualifier === 'estimate' || qualifier === 'census')) {
		status = 'needs_review';
		notes.push('No year found for this population figure.');
	}
	return { qualifier, year, value, raw: raw.trim(), cleaned, field: key, status, notes };
}

function areaObs(params: Record<string, string>, key: string): AreaObs | null {
	const raw = params[key];
	if (raw === undefined) return null;
	const cleaned = cleanWikiText(raw);
	if (!cleaned) return null;
	const parsed = parseQuantity(cleaned);
	return {
		value: parsed ? parsed.value : null,
		raw: raw.trim(),
		cleaned,
		field: key,
		status: parsed ? 'parsed' : 'needs_review'
	};
}

function densityObs(params: Record<string, string>, key: string): DensityObs | null {
	const raw = params[key];
	if (raw === undefined) return null;
	const cleaned = cleanWikiText(raw);
	if (!cleaned) return null;
	const value = parsePlainNumber(cleaned);
	return {
		value,
		raw: raw.trim(),
		cleaned,
		field: key,
		status: value === null ? 'needs_review' : 'parsed'
	};
}

function gdpObs(
	params: Record<string, string>,
	key: string,
	measure: GdpObs['measure'],
	stat: GdpObs['stat'],
	yearKey: string
): GdpObs | null {
	const raw = params[key];
	if (raw === undefined) return null;
	const cleaned = cleanWikiText(raw);
	if (!cleaned) return null;
	const parsed = parseQuantity(cleaned);
	const yearRaw = cleanWikiText(params[yearKey]);
	const year = yearRaw ? parseYear(yearRaw) : null;
	const notes: string[] = [];
	let status: GdpObs['status'] = 'parsed';
	if (!parsed) {
		status = 'needs_review';
		notes.push('Could not parse a numeric GDP value.');
	}
	if (year === null) {
		status = 'needs_review';
		notes.push('No year found for this GDP figure.');
	}
	let currencyMarker: string | null = null;
	if (parsed) {
		if (parsed.prefix) currencyMarker = parsed.prefix;
		else if (parsed.suffix) currencyMarker = parsed.suffix.split(/\s+/)[0] ?? null;
	}
	return {
		measure,
		stat,
		year,
		value: parsed ? parsed.value : null,
		raw: raw.trim(),
		cleaned,
		base: stripTrailingRank(cleaned),
		field: key,
		currencyMarker,
		status,
		notes
	};
}

function indicatorObs(params: Record<string, string>, key: string, yearKey: string): IndicatorObs | null {
	const raw = params[key];
	if (raw === undefined) return null;
	const cleaned = cleanWikiText(raw);
	if (!cleaned) return null;
	const value = parsePlainNumber(cleaned);
	const year = parseYear(cleanWikiText(params[yearKey]));
	return { value, year, raw: raw.trim(), cleaned, field: key };
}

function issue(
	severity: Severity,
	code: string,
	message: string,
	suggestion?: string,
	fields?: string[]
): CheckIssue {
	return { severity, code, message, suggestion, fields };
}

export function checkPage(title: string, wikitext: string): PageCheckResult {
	const parsed = parseInfobox(wikitext);
	const facts: CheckFact[] = [];
	const issues: CheckIssue[] = [];

	if (!parsed) {
		return {
			title,
			kind: 'unknown',
			kindLabel: 'No infobox',
			template: null,
			facts: [],
			issues: [
				issue(
					'high',
					'NO_INFOBOX',
					'No Infobox template was found on this page. Snapshot Check only reads infobox fields.',
					'Check that this is a nation, territory or other page with an Infobox template.'
				)
			],
			counts: { facts: 0, issues: 1, high: 1, medium: 0, low: 0, info: 0 }
		};
	}

	const { templateName, params } = parsed;
	const hasAnyValue = Object.values(params).some((value) => cleanWikiText(value).length > 0);

	const common = firstScalar(params, ['common_name', 'name']);
	const official = scalar(params, 'conventional_long_name');
	const settlement = scalar(params, 'settlement_type');
	const sovereigntyType = scalar(params, 'sovereignty_type');
	const subdivisionName = scalar(params, 'subdivision_name');
	const templateLow = templateName.toLowerCase();
	const officialName = official?.value ?? '';
	const settlementValue = settlement?.value ?? '';
	const sovereigntyValue = sovereigntyType?.value ?? '';

	let kind = 'sovereign_state';
	if (!hasAnyValue) {
		kind = 'unknown';
	} else if (templateLow.includes('political division')) {
		kind = 'territory';
	} else if (
		officialName.toLowerCase().includes('special administrative region') ||
		settlementValue.toLowerCase().includes('special administrative region')
	) {
		kind = 'territory';
	} else if (sovereigntyValue.toLowerCase().includes('contested')) {
		kind = 'contested_territory';
	}
	const kindLabel = KIND_LABELS[kind] ?? kind;

	// ---------- facts ----------
	const addFact = (key: string, label: string, value: string | null | undefined, source?: string) => {
		if (value === null || value === undefined) return;
		const text = String(value).trim();
		if (!text || text === '—') return;
		facts.push({ key, label, value: text, source });
	};

	const name = common?.value ?? official?.value ?? title;
	addFact('name', 'Name', name, common?.field ?? official?.field);
	if (official && official.value !== name) addFact('official_name', 'Official name', official.value, official.field);

	const capital = scalar(params, 'capital');
	const adminCenter = firstScalar(params, ['admin_center', 'administrative_center', 'seat']);
	addFact('capital', 'Capital', capital?.value, capital?.field);
	addFact('administrative_center', 'Administrative centre', adminCenter?.value, adminCenter?.field);

	let largestCity = scalar(params, 'largest_city');
	if (largestCity && largestCity.value.trim().toLowerCase() === 'capital' && capital) {
		largestCity = { ...largestCity, value: capital.value };
	}
	addFact('largest_city', 'Largest city', largestCity?.value, largestCity?.field);
	const largestSettlement = scalar(params, 'largest_settlement');
	addFact('largest_settlement', 'Largest settlement', largestSettlement?.value, largestSettlement?.field);

	const government = scalar(params, 'government_type');
	addFact('government_type', 'Government', government?.value, government?.field);

	const leaderParts: string[] = [];
	for (let i = 1; i <= 8; i += 1) {
		const leaderTitle = scalar(params, `leader_title${i}`);
		const leaderName = scalar(params, `leader_name${i}`);
		if (!leaderTitle && !leaderName) continue;
		leaderParts.push(`${leaderTitle?.value ?? '?'}: ${leaderName?.value ?? '?'}`);
	}
	if (leaderParts.length) addFact('leaders', 'Leaders', leaderParts.join('; '), 'leader_title1/leader_name1');

	const legislature = scalar(params, 'legislature');
	addFact('legislature', 'Legislature', legislature?.value, legislature?.field);

	const languages = firstScalar(params, ['official_languages']);
	addFact('official_languages', 'Official languages', languages?.value, languages?.field);
	const regionalLanguages = firstScalar(params, ['regional_languages', 'recognized_languages']);
	addFact('regional_languages', 'Regional / recognised languages', regionalLanguages?.value, regionalLanguages?.field);

	const demonym = firstScalar(params, ['demonym', 'demonyms']);
	addFact('demonym', 'Demonym', demonym?.value, demonym?.field);
	const motto = firstScalar(params, ['national_motto', 'motto']);
	addFact('motto', 'Motto', motto?.value, motto?.field);
	const anthem = firstScalar(params, ['national_anthem', 'anthem']);
	addFact('anthem', 'Anthem', anthem?.value, anthem?.field);

	const areaKm2 = areaObs(params, 'area_km2');
	const areaSqMi = areaObs(params, 'area_sq_mi');
	if (areaKm2 && areaKm2.value !== null) {
		addFact('area_km2', 'Area (km²)', `${formatNumber(areaKm2.value)} km²`, areaKm2.field);
	}
	if (areaSqMi && areaSqMi.value !== null) {
		addFact('area_sq_mi', 'Area (sq mi)', `${formatNumber(areaSqMi.value)} sq mi`, areaSqMi.field);
	}

	const populations = [
		popObs(params, 'population_estimate', 'estimate', 'population_estimate_year'),
		popObs(params, 'population_census', 'census', 'population_census_year'),
		popObs(params, 'population_total', 'total', 'population_as_of')
	].filter((value): value is PopObs => Boolean(value));
	for (const pop of populations) {
		if (pop.value !== null) {
			const suffix = pop.year !== null ? ` (${pop.year} ${pop.qualifier})` : ` (${pop.qualifier})`;
			addFact(`population_${pop.qualifier}`, 'Population', `${formatNumber(pop.value)}${suffix}`, pop.field);
		}
	}

	const densityKm2 = densityObs(params, 'population_density_km2');
	const densitySqMi = densityObs(params, 'population_density_sq_mi');
	if (densityKm2 && densityKm2.value !== null) {
		addFact('population_density_km2', 'Population density', `${formatNumber(densityKm2.value)} /km²`, densityKm2.field);
	}
	if (densitySqMi && densitySqMi.value !== null) {
		addFact('population_density_sq_mi', 'Population density', `${formatNumber(densitySqMi.value)} /sq mi`, densitySqMi.field);
	}

	const gdps = [
		gdpObs(params, 'gdp_nominal', 'nominal', 'total', 'gdp_nominal_year'),
		gdpObs(params, 'gdp_nominal_per_capita', 'nominal', 'per_capita', 'gdp_nominal_year'),
		gdpObs(params, 'gdp_ppp', 'ppp', 'total', 'gdp_ppp_year'),
		gdpObs(params, 'gdp_ppp_per_capita', 'ppp', 'per_capita', 'gdp_ppp_year')
	].filter((value): value is GdpObs => Boolean(value));

	const currencyName = scalar(params, 'currency');
	const currencyCode = scalar(params, 'currency_code');
	addFact(
		'currency',
		'Currency',
		currencyName
			? `${currencyName.value}${currencyCode ? ` (${currencyCode.value})` : ''}`
			: currencyCode?.value,
		currencyName?.field ?? currencyCode?.field
	);

	for (const gdp of gdps) {
		if (gdp.value === null) continue;
		const label =
			gdp.measure === 'nominal'
				? gdp.stat === 'total'
					? 'GDP (nominal)'
					: 'GDP (nominal) per capita'
				: gdp.stat === 'total'
					? 'GDP (PPP)'
					: 'GDP (PPP) per capita';
		const year = gdp.year !== null ? ` (${gdp.year})` : '';
		addFact(`gdp_${gdp.measure}_${gdp.stat}`, label, `${gdp.cleaned}${year}`, gdp.field);
	}

	const gini = indicatorObs(params, 'gini', 'gini_year');
	const hdi = indicatorObs(params, 'hdi', 'hdi_year');
	if (gini && gini.value !== null) {
		addFact('gini', 'Gini', `${gini.cleaned}${gini.year ? ` (${gini.year})` : ''}`, gini.field);
	}
	if (hdi && hdi.value !== null) {
		addFact('hdi', 'HDI', `${hdi.cleaned}${hdi.year ? ` (${hdi.year})` : ''}`, hdi.field);
	}

	const iso = firstScalar(params, ['iso3166code', 'iso_code']);
	const callingCode = scalar(params, 'calling_code');
	const cctld = scalar(params, 'cctld');
	const drivesOn = firstScalar(params, ['drives_on']);
	const dateFormat = scalar(params, 'date_format');
	const timeZone = firstScalar(params, ['time_zone', 'timezone']);

	addFact('iso', 'ISO code', iso?.value, iso?.field);
	addFact('calling_code', 'Calling code', callingCode?.value, callingCode?.field);
	addFact('cctld', 'Internet TLD', cctld?.value, cctld?.field);
	addFact('drives_on', 'Drives on', normalizeDrivesOn(drivesOn?.value ?? null), drivesOn?.field);
	addFact('date_format', 'Date format', dateFormat?.value, dateFormat?.field);
	addFact('time_zone', 'Time zone', timeZone?.value, timeZone?.field);

	// Established events (compact).
	const established: string[] = [];
	for (let i = 1; i <= 8; i += 1) {
		const event = firstScalar(params, [`established_event${i}`, `established_title${i}`]);
		const date = scalar(params, `established_date${i}`);
		if (event || date) established.push(`${event?.value ?? '?'} (${date?.value ?? '?'})`);
	}
	if (established.length) addFact('established', 'Established', established.join('; '), 'established_event1/established_date1');

	// ---------- checks ----------
	if (!hasAnyValue) {
		issues.push(
			issue(
				'high',
				'EMPTY_INFOBOX',
				'The infobox contains no usable values (its fields are blank or only HTML comments).',
				'Check the TEPwiki page or use another source; no values were inferred.',
				['*']
			)
		);
	}

	const validPops = populations.filter(
		(pop): pop is PopObs & { value: number } =>
			pop.status === 'parsed' && pop.value !== null && pop.value >= 1000
	);
	const latestPop =
		validPops.length > 0
			? validPops.reduce((latest, pop) =>
					(pop.year ?? 0) > (latest.year ?? 0) ||
					((pop.year ?? 0) === (latest.year ?? 0) && pop.qualifier === 'census' && latest.qualifier !== 'census')
						? pop
						: latest
				)
			: null;

	// Area conversion.
	if (areaKm2?.value !== null && areaKm2?.value !== undefined && areaSqMi?.value !== null && areaSqMi?.value !== undefined) {
		const expected = areaKm2.value * SQ_MI_PER_KM2;
		const rel = Math.abs(areaSqMi.value - expected) / expected;
		if (rel > 0.005) {
			issues.push(
				issue(
					rel > 0.05 ? 'medium' : 'low',
					'AREA_CONVERSION_MISMATCH',
					`Listed area in sq mi (${formatNumber(areaSqMi.value)} sq mi) differs from the km²-to-sq-mi conversion of the listed km² (${formatNumber(expected)} sq mi) by ${(rel * 100).toFixed(2)}%.`,
					'Check which area figure is source-correct.',
					['geography.area.km2', 'geography.area.sq_mi']
				)
			);
		}
	}

	// Density.
	if (densityKm2?.value !== null && densityKm2?.value !== undefined && areaKm2?.value !== null && areaKm2?.value !== undefined && latestPop) {
		const computed = latestPop.value / areaKm2.value;
		const rel = Math.abs(densityKm2.value - computed) / computed;
		if (rel > 0.02) {
			issues.push(
				issue(
					rel > 0.05 ? 'medium' : 'low',
					'DENSITY_MISMATCH',
					`Listed population density (${formatNumber(densityKm2.value)}/km²) differs from latest population (${formatNumber(latestPop.value)}, ${latestPop.year ?? 'no year'}) ÷ area (${formatNumber(areaKm2.value)} km²) = ${formatNumber(computed, 2)}/km² by ${(rel * 100).toFixed(1)}%.`,
					'Check whether density uses a different population year or land-area definition.',
					['population_density_km2', 'population', 'geography.area.km2']
				)
			);
		}
	}

	// Population sanity.
	for (const pop of populations) {
		if (pop.status === 'needs_review') {
			if (pop.value !== null && pop.value >= 1000 && pop.value <= 2200) {
				issues.push(
					issue(
						'medium',
						'POPULATION_VALUE_LOOKS_LIKE_YEAR',
						`The ${pop.qualifier} population field contains ${pop.value}, which is implausibly small for a population and looks like a year placed in the population field.`,
						'Check whether this value is a year or a population; if it is a year, move it to the matching year field.',
						[`population.${pop.qualifier}`]
					)
				);
			} else {
				issues.push(
					issue(
						'low',
						'POPULATION_NEEDS_REVIEW',
						`The ${pop.qualifier} population value could not be accepted automatically: ${pop.notes.join(' ') || 'Value needs review.'}`,
						'Confirm the value and year from the source page.',
						[`population.${pop.qualifier}`]
					)
				);
			}
		} else if (pop.year === null) {
			issues.push(
				issue(
					'low',
					'POPULATION_YEAR_MISSING',
					`The ${pop.qualifier} population value has no year in the infobox.`,
					'Find the year on the source page or confirm it is unavailable.',
					[`population.${pop.qualifier}`]
				)
			);
		}
	}

	// GDP checks.
	const populationForYear = (year: number | null): { pop: (PopObs & { value: number }) | null; sameYear: boolean } => {
		if (year !== null) {
			const same = validPops.find((pop) => pop.year === year);
			if (same) return { pop: same, sameYear: true };
		}
		if (!latestPop) return { pop: null, sameYear: false };
		return { pop: latestPop, sameYear: latestPop.year !== null && latestPop.year === year };
	};

	for (const measure of ['nominal', 'ppp'] as const) {
		const measureLabel = measure === 'nominal' ? 'nominal' : 'PPP';
		const measureTitle = measure === 'nominal' ? 'Nominal' : 'PPP';
		const total = gdps.find((gdp) => gdp.measure === measure && gdp.stat === 'total');
		const perCapita = gdps.find((gdp) => gdp.measure === measure && gdp.stat === 'per_capita');

		for (const gdp of [total, perCapita]) {
			if (!gdp) continue;
			if (gdp.status === 'needs_review' && gdp.value === null) {
				issues.push(
					issue(
						'low',
						'GDP_NEEDS_REVIEW',
						`The ${measureLabel} GDP ${gdp.stat.replace('_', ' ')} value could not be fully parsed: ${gdp.notes.join(' ')}`,
						'Confirm the raw value and year.',
						[`gdp.${measure}.${gdp.stat}`]
					)
				);
			}
			if (gdp.value !== null && gdp.year === null) {
				issues.push(
					issue(
						'low',
						'GDP_YEAR_MISSING',
						`The ${measureLabel} GDP ${gdp.stat.replace('_', ' ')} value has no year in the infobox.`,
						'Find the year on the source page.',
						[`gdp.${measure}.${gdp.stat}`]
					)
				);
			}
		}

		if (total?.value !== null && total?.value !== undefined && perCapita?.value !== null && perCapita?.value !== undefined) {
			const { pop, sameYear } = populationForYear(total.year);
			if (pop) {
				const impliedTotal = perCapita.value * pop.value;
				const ratio = total.value / impliedTotal;
				const rel = Math.abs(ratio - 1);
				if (!sameYear && pop.year !== total.year) {
					issues.push(
						issue(
							'low',
							'GDP_POPULATION_YEAR_MISMATCH',
							`${measureTitle} GDP is for ${total.year ?? 'an unknown year'} but the closest population observation is for ${pop.year ?? 'an unknown year'}; per-capita comparison is approximate.`,
							'Check whether same-year population and GDP figures exist.',
							[`gdp.${measure}.total`, 'population']
						)
					);
				}
				if (rel > 0.02) {
					const severity: Severity =
						rel > 0.25 || ratio >= 100 || ratio <= 0.01 ? 'high' : rel > 0.05 ? 'medium' : 'low';
					let ratioNote = '';
					let differenceText = ` (${(rel * 100).toFixed(1)}% difference)`;
					if (ratio >= 10) {
						ratioNote = ` The reported total is about ${ratio.toLocaleString('en-US', { maximumFractionDigits: 0 })}× the implied total.`;
						differenceText = '';
					} else if (ratio <= 0.1) {
						ratioNote = ` The reported total is about ${(1 / ratio).toLocaleString('en-US', { maximumFractionDigits: 0 })}× smaller than the implied total.`;
						differenceText = '';
					}
					issues.push(
						issue(
							severity,
							'GDP_TOTAL_PER_CAPITA_MISMATCH',
							`Reported ${measureLabel} GDP total (${total.base}) differs from listed per-capita GDP (${perCapita.base}) × ${pop.year ?? 'no-year'} population (${formatNumber(pop.value)}): implied total is about ${compactNumber(impliedTotal)} in the same reported currency units${differenceText}.${ratioNote}`,
							"Check for a units/scale typo (for example 'trillion' vs 'billion'), or a year/definition mismatch. Do not auto-change the value.",
							[`gdp.${measure}.total`, `gdp.${measure}.per_capita`, 'population']
						)
					);
				}
			}
		} else if (total?.value !== null && total?.value !== undefined && !perCapita) {
			const { pop } = populationForYear(total.year);
			if (pop) {
				const impliedPc = total.value / pop.value;
				if (impliedPc > 500_000) {
					issues.push(
						issue(
							'high',
							'IMPLAUSIBLE_IMPLIED_GDP_PER_CAPITA',
							`${measureTitle} GDP total (${total.cleaned}) ÷ ${pop.year ?? 'no-year'} population (${formatNumber(pop.value)}) implies about ${compactNumber(impliedPc)} per person in the same reported currency units, which is implausibly high. A units/scale error in the total is likely, and there is no per-capita field in the infobox to cross-check it.`,
							"Check the total's scale (for example 'trillion' vs 'billion'); do not auto-change it.",
							[`gdp.${measure}.total`, 'population']
						)
					);
				}
			}
		}
	}

	// Gini and HDI.
	if (gini && gini.value !== null) {
		if (gini.value > 100 || gini.value < 0) {
			issues.push(
				issue('medium', 'GINI_OUT_OF_RANGE', `Gini value ${gini.cleaned} is outside the 0–100 range.`, 'Verify the value and scale.', ['gini'])
			);
		} else if (gini.value > 1) {
			issues.push(
				issue(
					'low',
					'GINI_SCALE_AMBIGUOUS',
					`Gini value ${gini.cleaned} appears to use a 0–100 scale.`,
					'Confirm the scale; display the convention explicitly rather than silently convert.',
					['gini']
				)
			);
		} else {
			issues.push(
				issue(
					'low',
					'GINI_SCALE_AMBIGUOUS',
					`Gini value ${gini.cleaned} appears to use a 0–1 scale.`,
					'Confirm the scale; display the convention explicitly rather than silently convert.',
					['gini']
				)
			);
		}
	}
	if (hdi && hdi.value !== null && (hdi.value > 1 || hdi.value < 0)) {
		issues.push(
			issue('medium', 'HDI_OUT_OF_RANGE', `HDI value ${hdi.cleaned} is outside the expected 0–1 range.`, 'Verify the value and scale.', ['hdi'])
		);
	}

	// Currency code format.
	if (currencyCode && currencyCode.value && !/^[A-Za-z]+$/.test(currencyCode.value)) {
		issues.push(
			issue(
				'low',
				'CURRENCY_CODE_FORMAT',
				`Currency code field reads '${currencyCode.value}', which includes symbols or separators rather than a plain code.`,
				'Confirm the canonical currency code to display; keep the raw field for reference.',
				['currency.code']
			)
		);
	}

	// Missing core fields for sovereign states.
	if (kind === 'sovereign_state') {
		const missing: string[] = [];
		if (!capital && !adminCenter) missing.push('capital');
		if (areaKm2?.value === null || areaKm2?.value === undefined) missing.push('area');
		if (validPops.length === 0) missing.push('population');
		if (!gdps.some((gdp) => gdp.value !== null)) missing.push('GDP');
		if (!currencyName && !currencyCode) missing.push('currency');
		if (!government && leaderParts.length === 0) missing.push('government');
		if (!iso) missing.push('ISO code');
		if (missing.length) {
			issues.push(
				issue(
					'medium',
					'MISSING_CORE_FIELD',
					`Core sovereign-state fields missing or unparsed: ${missing.join(', ')}.`,
					'Add or confirm from the source page; missing values stay blank rather than being inferred.',
					missing
				)
			);
		}
	}

	// Sparse territory pages.
	if (kind === 'territory' || kind === 'contested_territory') {
		const hasArea = areaKm2?.value !== null && areaKm2?.value !== undefined;
		const hasGdp = gdps.some((gdp) => gdp.value !== null);
		if (!hasArea && !hasGdp) {
			issues.push(
				issue(
					'low',
					'LIMITED_ECONOMIC_DATA',
					'No area or GDP fields were found in the infobox; Snapshot Check can only show the identity and population information that is present.',
					'Confirm this is expected for the page; no values are inferred.',
					['geography.area', 'economy.gdp']
				)
			);
		}
	}

	// Territory without a parent field.
	if (kind === 'territory' && !subdivisionName) {
		issues.push(
			issue(
				'low',
				'PARENT_NOT_IN_INFOBOX',
				'The page is classified as a territory, but the infobox contains no parent/sovereign field linking it to a parent state.',
				'Confirm the parent relationship and its source; do not infer it from the page title alone.',
				['relationships.parent_ids']
			)
		);
	}

	// Contested status.
	if (kind === 'contested_territory') {
		const note = scalar(params, 'sovereignty_note');
		issues.push(
			issue(
				'info',
				'CONTESTED_STATUS',
				`Classified as a contested territory because sovereignty_type is Contested.${note ? ` Infobox note: “${note.value}”.` : ''} No single parent is assigned.`,
				'Confirm whether the entity is a contested territory, a separate sovereign state, or both.',
				['kind', 'status']
			)
		);
	}

	const order: Record<Severity, number> = { high: 0, medium: 1, low: 2, info: 3 };
	issues.sort((a, b) => order[a.severity] - order[b.severity] || a.code.localeCompare(b.code));
	const counts = {
		facts: facts.length,
		issues: issues.length,
		high: issues.filter((item) => item.severity === 'high').length,
		medium: issues.filter((item) => item.severity === 'medium').length,
		low: issues.filter((item) => item.severity === 'low').length,
		info: issues.filter((item) => item.severity === 'info').length
	};

	return { title, kind, kindLabel, template: templateName, facts, issues, counts };
}
