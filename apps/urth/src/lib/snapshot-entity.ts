import type { CheckFact, PageCheckResult } from './checker';
import type { CardEntity, CardFact } from './snapshot-card';

export interface SnapshotPageMeta {
	revid?: number;
	timestamp?: string;
	wikiUrl?: string;
	revisionUrl?: string;
}

const POPULATION_KEYS = ['population_estimate', 'population_census', 'population_total'];
const GDP_KEYS = ['gdp_nominal_total', 'gdp_nominal_per_capita', 'gdp_ppp_total', 'gdp_ppp_per_capita'];

function fieldToFactKey(field: string): string | null {
	if (field === 'geography.area.km2') return 'area_km2';
	if (field === 'geography.area.sq_mi') return 'area_sq_mi';
	const population = field.match(/^population\.(estimate|census|total)$/);
	if (population) return `population_${population[1]}`;
	const gdp = field.match(/^gdp\.(nominal|ppp)\.(total|per_capita)$/);
	if (gdp) return `gdp_${gdp[1]}_${gdp[2]}`;
	if (field === 'gini') return 'gini';
	if (field === 'hdi') return 'hdi';
	return null;
}

/**
 * High/medium Snapshot Check flags hide the affected card fields. Derived
 * density/area checks only hide the specific fields they implicate; GDP
 * scale checks hide all GDP figures so a bad unit cannot leak onto a card.
 */
function hiddenFactKeys(result: PageCheckResult): Set<string> {
	const hidden = new Set<string>();
	for (const issue of result.issues) {
		if (issue.severity !== 'high' && issue.severity !== 'medium') continue;
		switch (issue.code) {
			case 'AREA_CONVERSION_MISMATCH':
				hidden.add('area_km2');
				hidden.add('area_sq_mi');
				break;
			case 'DENSITY_MISMATCH':
				hidden.add('population_density_km2');
				hidden.add('population_density_sq_mi');
				break;
			case 'GDP_TOTAL_PER_CAPITA_MISMATCH':
			case 'IMPLAUSIBLE_IMPLIED_GDP_PER_CAPITA':
				for (const key of GDP_KEYS) hidden.add(key);
				break;
			case 'POPULATION_VALUE_LOOKS_LIKE_YEAR':
				for (const field of issue.fields ?? []) {
					const key = fieldToFactKey(field);
					if (key && POPULATION_KEYS.includes(key)) hidden.add(key);
				}
				break;
			case 'GINI_OUT_OF_RANGE':
				hidden.add('gini');
				break;
			case 'HDI_OUT_OF_RANGE':
				hidden.add('hdi');
				break;
			default:
				for (const field of issue.fields ?? []) {
					const key = fieldToFactKey(field);
					if (key) hidden.add(key);
				}
		}
	}
	return hidden;
}

function populationYear(fact: CheckFact): number {
	const match = fact.value.match(/\((\d{4})/);
	return match ? Number(match[1]) : 0;
}

function slugFromTitle(title: string): string {
	const slug = title
		.trim()
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '_')
		.replace(/^_+|_+$/g, '');
	return slug || 'page';
}

/**
 * Turn the current Snapshot Check result for any public TEPwiki page into the
 * card model used by drawSnapshotCard(). No stored card data is involved.
 */
export function buildSnapshotEntity(result: PageCheckResult, meta: SnapshotPageMeta = {}): CardEntity {
	const byKey = new Map(result.facts.map((fact) => [fact.key, fact]));
	const hidden = hiddenFactKeys(result);
	const facts: CardFact[] = [];
	const hiddenLabels: string[] = [];
	const wikiUrl =
		meta.wikiUrl ?? `https://tep.wiki/wiki/${encodeURIComponent(result.title.replaceAll(' ', '_'))}`;

	const note = (label: string) => {
		if (!hiddenLabels.includes(label)) hiddenLabels.push(label);
	};

	const summarizeHidden = (labels: string[]): string[] => {
		const result: string[] = [];
		const gdpLabels = labels.filter((label) => label.startsWith('GDP'));
		if (gdpLabels.length === 1) {
			result.push(`${gdpLabels[0]} was flagged by Snapshot Check and is hidden.`);
		} else if (gdpLabels.length > 1) {
			result.push('GDP figures were flagged by Snapshot Check and are hidden.');
		}
		for (const label of labels) {
			if (label.startsWith('GDP')) continue;
			result.push(`${label} was flagged by Snapshot Check and is hidden.`);
		}
		return result;
	};

	const plan: Array<{
		key: string;
		resolve: () => { fact: CheckFact; label: string } | null;
	}> = [
		{
			key: 'capital',
			resolve: () => {
				for (const [key, label] of [
					['capital', 'Capital'],
					['administrative_center', 'Administrative centre']
				] as const) {
					const fact = byKey.get(key);
					if (!fact) continue;
					if (hidden.has(key)) {
						note(label);
						continue;
					}
					return { fact, label };
				}
				return null;
			}
		},
		{
			key: 'population',
			resolve: () => {
				const populationFacts = POPULATION_KEYS.map((key) => byKey.get(key)).filter(
					(fact): fact is CheckFact => Boolean(fact)
				);
				populationFacts.sort((a, b) => populationYear(b) - populationYear(a));
				let sawHidden = false;
				for (const fact of populationFacts) {
					if (hidden.has(fact.key)) {
						sawHidden = true;
						continue;
					}
					return { fact, label: 'Population' };
				}
				if (sawHidden) note('Population');
				return null;
			}
		},
		{
			key: 'area',
			resolve: () => {
				for (const key of ['area_km2', 'area_sq_mi']) {
					const fact = byKey.get(key);
					if (!fact) continue;
					if (hidden.has(key)) {
						note('Area');
						continue;
					}
					return { fact, label: 'Area' };
				}
				return null;
			}
		},
		{
			key: 'gdp_nominal',
			resolve: () => {
				const fact = byKey.get('gdp_nominal_total');
				if (!fact) return null;
				if (hidden.has(fact.key)) {
					note('GDP (nominal)');
					return null;
				}
				return { fact, label: 'GDP (nominal)' };
			}
		},
		{ key: 'currency', resolve: () => pick('currency', 'Currency') },
		{ key: 'iso', resolve: () => pick('iso', 'ISO code') },
		{ key: 'government', resolve: () => pick('government_type', 'Government') },
		{ key: 'official_languages', resolve: () => pick('official_languages', 'Official languages') },
		{
			key: 'gdp_nominal_per_capita',
			resolve: () => pick('gdp_nominal_per_capita', 'GDP (nominal) per capita')
		},
		{ key: 'gdp_ppp', resolve: () => pick('gdp_ppp_total', 'GDP (PPP)') },
		{ key: 'demonym', resolve: () => pick('demonym', 'Demonym') },
		{ key: 'established', resolve: () => pick('established', 'Established') }
	];

	function pick(factKey: string, label: string): { fact: CheckFact; label: string } | null {
		const fact = byKey.get(factKey);
		if (!fact) return null;
		if (hidden.has(factKey)) {
			note(label);
			return null;
		}
		return { fact, label };
	}

	for (const item of plan) {
		if (facts.length >= 8) break;
		const resolved = item.resolve();
		if (!resolved) continue;
		facts.push({ key: item.key, label: resolved.label, value: resolved.fact.value });
	}

	const rawName = byKey.get('name')?.value?.trim();
	const name = rawName || result.title;
	return {
		id: slugFromTitle(result.title),
		name,
		kindLabel: result.kindLabel,
		status: 'current',
		facts,
		omittedNotes: summarizeHidden(hiddenLabels),
		available: facts.length > 0,
		wikiTitle: result.title,
		wikiUrl,
		revisionId: meta.revid ?? ''
	};
}

