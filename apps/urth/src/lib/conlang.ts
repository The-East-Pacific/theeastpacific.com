/**
 * Conlang Forge — procedural Packilvanian name generation.
 *
 * The phoneme inventory, orthography, phonotactic constraints and place-name
 * endings are taken from the public TEPwiki "Packilvanian language" article
 * (revision 86085). Names are generated procedurally, not by a model and not
 * from an attested lexicon. They are suggestions, not canon.
 */

export const PACKILVANIAN_SOURCE = {
	title: 'Packilvanian language',
	url: 'https://tep.wiki/wiki/Packilvanian_language',
	revisionId: 86085
};

export const PLACE_ENDINGS: Array<{ value: string; label: string; example: string }> = [
	{ value: '', label: 'No ending', example: '—' },
	{ value: 'han', label: '-han', example: 'Askarahan' },
	{ value: 'esh', label: '-esh', example: 'Mekedesh' },
	{ value: 'iya', label: '-iya', example: 'Bakhilfaniya' },
	{ value: 'ar', label: '-ar', example: 'Fidakar' },
	{ value: 'yat', label: '-yat', example: 'Rigaryat' }
];

export interface LexiconEntry {
	word: string;
	gloss: string;
	note?: string;
}

export const LEXICON: LexiconEntry[] = [
	{ word: 'hamiy', gloss: 'blood', note: 'related to the Staynish haemo-' },
	{ word: 'praman', gloss: 'road' },
	{ word: 'khanon', gloss: 'canon; accepted body of law or knowledge' },
	{ word: 'khavnan', gloss: 'covenant; agreement and commitment' },
	{ word: 'slamiya', gloss: 'religion', note: 'distantly related to “psalm”' },
	{ word: 'yistubil', gloss: 'stable; barn' },
	{ word: 'ikonomiya', gloss: 'economy', note: 'from Staynish' },
	{ word: 'yumabaas', gloss: 'embassy', note: 'from Staynish' },
	{ word: 'khomishayin', gloss: 'commission', note: 'from Staynish' },
	{ word: 'kino', gloss: 'cinema', note: 'from Ethalrian' },
	{ word: 'baan', gloss: 'train station' },
	{ word: 'tsurkh', gloss: 'train' },
	{ word: 'lavees', gloss: 'foreign language', note: 'from Unonian' },
	{ word: 'yamal', gloss: 'action' },
	{ word: 'yamla', gloss: 'to act' },
	{ word: 'ikhtifiya', gloss: 'to make one; to unite' },
	{ word: 'mamlukumishme', gloss: 'royal', note: 'literally “that which is made to be like a king”' },
	{ word: 'Paxashme', gloss: 'Paxism', note: 'literally “which is like Pax”' }
];

export interface PhraseEntry {
	phrase: string;
	meaning: string;
	note?: string;
}

export const PHRASES: PhraseEntry[] = [
	{ phrase: 'Ashamiliya', meaning: 'Hello / goodbye', note: 'Used for both greeting and farewell.' },
	{ phrase: 'Shukraan', meaning: 'Thank you', note: 'Literally “grateful”; short for Mishukraan, “I am grateful”.' },
	{ phrase: 'Fadleeki [min]', meaning: 'Excuse me', note: 'Very polite; the particle min is optional.' },
	{ phrase: 'Gafiraki [min]', meaning: 'Forgive me', note: 'For something not serious, such as being late.' },
	{ phrase: 'Rahmaniyaki [min]', meaning: 'Have mercy on me', note: 'Used for something serious.' },
	{ phrase: 'Nelakhtamshalv', meaning: 'I am lost' },
	{ phrase: 'luBaan lulakhtamfi?', meaning: 'Where is the train station?', note: 'Informal; luBaan = the train station.' },
	{ phrase: 'Miqadmashalv', meaning: 'I judge myself; I admit guilt for a deliberate wrong' },
	{ phrase: 'Mirakhbas lu[ITEM]', meaning: 'I would like [to order] [item]', note: 'At the store; replace the placeholder with the thing you want.' },
	{ phrase: 'muSheikh', meaning: 'Mister (generic male honorific)' },
	{ phrase: 'muSheikha', meaning: 'Married woman (honorific)' },
	{ phrase: 'muYadhaar', meaning: 'Unmarried woman (honorific)' }
];

const ONSETS = [
	'b', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm', 'n', 'p', 'q', 'r', 's', 'sh', 't',
	'th', 'ts', 'v', 'w', 'y', 'z', 'dh', 'jh', 'ch'
];
const SHORT_VOWELS = ['a', 'e', 'i', 'o', 'u'];
const LONG_VOWELS = ['aa', 'ee', 'oo'];
// Non-final codas stay away from nasals so a nasal never precedes another consonant.
const NONFINAL_CODAS = ['l', 'r', 's'];
const FINAL_CODAS = [
	'b', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm', 'n', 'ng', 'p', 'q', 'r', 's', 'sh',
	't', 'th', 'ts', 'v', 'w', 'y', 'z', 'dh', 'jh', 'ch'
];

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

function generateBase(syllables: number, random: () => number): string {
	let base = '';
	for (let index = 0; index < syllables; index += 1) {
		const isFinal = index === syllables - 1;
		base += ONSETS[Math.floor(random() * ONSETS.length)];
		if (!isFinal && random() < 0.24) {
			base += LONG_VOWELS[Math.floor(random() * LONG_VOWELS.length)];
		} else {
			base += SHORT_VOWELS[Math.floor(random() * SHORT_VOWELS.length)];
		}
		if (isFinal) {
			if (random() < 0.32) base += FINAL_CODAS[Math.floor(random() * FINAL_CODAS.length)];
		} else if (random() < 0.22) {
			base += NONFINAL_CODAS[Math.floor(random() * NONFINAL_CODAS.length)];
		}
	}
	return base;
}

function withPlaceEnding(base: string, ending: string): string {
	if (!ending) return base;
	if (ending.startsWith('a') || ending.startsWith('e') || ending.startsWith('i') || ending.startsWith('o')) {
		const trimmed = base.replace(/[aeiou]$/, '');
		return trimmed + ending;
	}
	// A nasal may not sit before another consonant, including a consonant-initial suffix.
	const cleaned = base.replace(/(?:ng|m|n)$/, '');
	return cleaned + ending;
}

function capitalise(value: string): string {
	return value.charAt(0).toUpperCase() + value.slice(1);
}

export interface NameOptions {
	kind: 'place' | 'person';
	ending: string;
	syllables: number;
	seed: number;
}

export function generateNames(options: NameOptions, count = 8): string[] {
	const random = mulberry32(options.seed);
	const names: string[] = [];
	const seen = new Set<string>();
	let guard = 0;
	while (names.length < count && guard < count * 12) {
		guard += 1;
		const syllables = Math.max(2, Math.min(4, Math.round(options.syllables)));
		const base = generateBase(syllables, random);
		const raw = options.kind === 'place' ? withPlaceEnding(base, options.ending) : base;
		const name = capitalise(raw);
		if (seen.has(name)) continue;
		seen.add(name);
		names.push(name);
	}
	return names;
}

export function newSeed(): number {
	if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
		return crypto.getRandomValues(new Uint32Array(1))[0];
	}
	return Math.floor(Math.random() * 0xffffffff);
}
