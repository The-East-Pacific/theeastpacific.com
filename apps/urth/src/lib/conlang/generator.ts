import type { LanguageProject } from './model';

export interface NameOptions {
	kind: 'place' | 'person';
	ending: string;
	syllables: number;
	seed: number;
}

const NASAL_SOUND = /^(m|n|ng|ny|ŋ|ɲ|ɳ)$/iu;
const VOWEL_START = /^[aeiouɛɔɑɐæøœyɨʉɯəɪʊ]/iu;

function mulberry32(seed: number) {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function capitalise(value: string): string {
	return value.charAt(0).toUpperCase() + value.slice(1);
}

function pick<T>(list: T[], random: () => number): T {
	return list[Math.floor(random() * list.length)];
}

type GeneratorRules = Pick<
	LanguageProject,
	| 'onsets'
	| 'shortVowels'
	| 'longVowels'
	| 'codas'
	| 'noNasalBeforeConsonant'
	| 'longVowelsNotFinal'
>;

function generateBase(syllables: number, rules: GeneratorRules, random: () => number): string {
	const onsets = rules.onsets.filter(Boolean);
	const shortVowels = rules.shortVowels.filter(Boolean);
	const longVowels = rules.longVowels.filter(Boolean);
	const codas = rules.codas.filter(Boolean);
	const medialCodas = rules.noNasalBeforeConsonant ? codas.filter((sound) => !NASAL_SOUND.test(sound)) : codas;
	let base = '';
	for (let index = 0; index < syllables; index += 1) {
		const isFinal = index === syllables - 1;
		base += pick(onsets, random);
		const useLong = longVowels.length > 0 && random() < (isFinal ? 0.16 : 0.24);
		if (useLong && (!isFinal || !rules.longVowelsNotFinal)) {
			base += pick(longVowels, random);
		} else {
			base += pick(shortVowels, random);
		}
		if (isFinal) {
			if (codas.length && random() < 0.3) base += pick(codas, random);
		} else if (medialCodas.length && random() < 0.2) {
			base += pick(medialCodas, random);
		}
	}
	return base;
}

function withEnding(base: string, ending: string, rules: GeneratorRules): string {
	if (!ending) return base;
	let stem = base;
	if (VOWEL_START.test(ending)) {
		stem = stem.replace(/[aeiouɛɔɑɐæøœyɨʉɯəɪʊ]$/iu, '');
	} else if (rules.noNasalBeforeConsonant) {
		stem = stem.replace(/(?:ng|ny|m|n|ŋ|ɲ|ɳ)$/iu, '');
	}
	return stem + ending;
}

/**
 * Generate reproducible names from one language's documented sound rules.
 * The generator never invents meanings or writes to the dictionary by itself.
 */
export function generateNames(
	rules: GeneratorRules,
	options: NameOptions,
	count = 8
): { names: string[]; warning: string | null } {
	const onsets = rules.onsets.filter(Boolean);
	const shortVowels = rules.shortVowels.filter(Boolean);
	if (!onsets.length || !shortVowels.length) {
		return { names: [], warning: 'Add at least one onset and one short vowel under Sounds before forging names.' };
	}
	const random = mulberry32(options.seed);
	const names: string[] = [];
	const seen = new Set<string>();
	const syllableCount = Math.max(2, Math.min(5, Math.round(options.syllables)));
	let guard = 0;
	while (names.length < count && guard < count * 16) {
		guard += 1;
		const base = generateBase(syllableCount, rules, random);
		const raw = options.kind === 'place' ? withEnding(base, options.ending, rules) : base;
		const name = capitalise(raw);
		if (seen.has(name)) continue;
		seen.add(name);
		names.push(name);
	}
	return {
		names,
		warning: names.length < count ? 'The sound inventory is small, so fewer unique names were available.' : null
	};
}

export function newSeed(): number {
	if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
		return crypto.getRandomValues(new Uint32Array(1))[0];
	}
	return Math.floor(Math.random() * 0xffffffff);
}
