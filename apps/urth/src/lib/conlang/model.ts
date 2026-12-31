/**
 * Conlang Forge — language project, lexicon and storage model.
 *
 * Everything here is deterministic, browser-local code. No model runs in the
 * public workbench. The same project + lexicon shape is the blueprint used by
 * the backstage extraction recipe (conlang.extract_lexicon) and by serialized
 * imports/exports.
 */

export const CONLANG_STORAGE_KEY = 'urth.conlang.workbench.v1';
export const CONLANG_SCHEMA_VERSION = 1;

export const ENTRY_KINDS = ['word', 'phrase', 'affix', 'name'] as const;
export type EntryKind = (typeof ENTRY_KINDS)[number];

export const ENTRY_STATUSES = ['draft', 'source-backed', 'reviewed'] as const;
export type EntryStatus = (typeof ENTRY_STATUSES)[number];

export const PARTS_OF_SPEECH = [
	'noun',
	'verb',
	'adjective',
	'adverb',
	'pronoun',
	'preposition',
	'conjunction',
	'particle',
	'interjection',
	'affix',
	'honorific',
	'phrase',
	'proper noun',
	'other'
] as const;

export const WORD_ORDERS = ['SVO', 'SOV', 'VSO', 'VOS', 'OVS', 'OSV', 'free'] as const;

export const ENTRY_STATUS_HELP: Record<EntryStatus, string> = {
	draft: 'Your working word or meaning; not checked against a source.',
	'source-backed': 'The form or meaning comes from a cited public page and revision.',
	reviewed: 'A conlanger has checked this entry; it is still a local note, not automatic canon.'
};

export const ENTRY_KIND_HELP: Record<EntryKind, string> = {
	word: 'A single word or lexeme.',
	phrase: 'A multi-word expression, greeting or fixed saying.',
	affix: 'A prefix, suffix or other bound morpheme.',
	name: 'A place, person, house or ship name kept as vocabulary.'
};

export const DICTIONARY_BLUEPRINT = [
	{ field: 'headword', required: true, note: 'The word, phrase, affix or name as written in the language.' },
	{ field: 'gloss / meanings', required: true, note: 'Short English meanings. Separate several senses with semicolons.' },
	{ field: 'kind', required: true, note: 'word, phrase, affix or name.' },
	{ field: 'part of speech', required: false, note: 'Noun, verb, particle, honorific, etc.' },
	{ field: 'romanization / IPA', required: false, note: 'Pronunciation notes when the spelling is not obvious.' },
	{ field: 'usage & etymology', required: false, note: 'Where it comes from, register, dialect, or a usage warning.' },
	{ field: 'example', required: false, note: 'A short sentence or line showing the entry in use, with a translation.' },
	{ field: 'status', required: true, note: 'draft → source-backed → reviewed. Status describes evidence, not canon.' },
	{ field: 'source', required: false, note: 'Page label, URL and revision when the entry is drawn from TEPwiki or another public source.' }
] as const;

export interface LexiconEntry {
	id: string;
	headword: string;
	romanization: string;
	ipa: string;
	kind: EntryKind;
	partOfSpeech: string;
	gloss: string;
	notes: string;
	example: string;
	exampleTranslation: string;
	status: EntryStatus;
	sourceLabel: string;
	sourceUrl: string;
	sourceRevision: string;
	updatedAt: number;
}

export interface LanguageProject {
	id: string;
	name: string;
	nativeName: string;
	description: string;
	sourceLabel: string;
	sourceUrl: string;
	sourceRevision: string;
	onsets: string[];
	shortVowels: string[];
	longVowels: string[];
	codas: string[];
	nameEndings: string[];
	noNasalBeforeConsonant: boolean;
	longVowelsNotFinal: boolean;
	stress: string;
	wordOrder: string;
	phonologyNotes: string;
	orthographyNotes: string;
	grammarNotes: string;
	lexicon: LexiconEntry[];
	createdAt: number;
	updatedAt: number;
}

export interface ConlangStore {
	version: number;
	projects: LanguageProject[];
	activeId: string;
}

export function newId(prefix: string): string {
	if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
		return `${prefix}-${crypto.randomUUID()}`;
	}
	return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

/** Split a comma or whitespace separated sound list into unique tokens. */
export function parseSoundList(value: string): string[] {
	const seen = new Set<string>();
	const result: string[] = [];
	for (const token of value.split(/[\s,;]+/u)) {
		const sound = token.trim();
		if (!sound) continue;
		const key = sound.toLowerCase();
		if (seen.has(key)) continue;
		seen.add(key);
		result.push(sound);
	}
	return result;
}

export function parseEndingList(value: string): string[] {
	return parseSoundList(value)
		.map((item) => item.replace(/^[-–—]+/u, ''))
		.filter(Boolean);
}

export function listToText(list: string[]): string {
	return list.join(', ');
}

export function createLexiconEntry(patch: Partial<LexiconEntry> = {}): LexiconEntry {
	return {
		id: patch.id ?? newId('entry'),
		headword: patch.headword ?? '',
		romanization: patch.romanization ?? '',
		ipa: patch.ipa ?? '',
		kind: patch.kind && ENTRY_KINDS.includes(patch.kind) ? patch.kind : 'word',
		partOfSpeech: patch.partOfSpeech ?? '',
		gloss: patch.gloss ?? '',
		notes: patch.notes ?? '',
		example: patch.example ?? '',
		exampleTranslation: patch.exampleTranslation ?? '',
		status: patch.status && ENTRY_STATUSES.includes(patch.status) ? patch.status : 'draft',
		sourceLabel: patch.sourceLabel ?? '',
		sourceUrl: patch.sourceUrl ?? '',
		sourceRevision: patch.sourceRevision ?? '',
		updatedAt: patch.updatedAt ?? Date.now()
	};
}

export function createBlankProject(now = Date.now(), name = 'Untitled language'): LanguageProject {
	return {
		id: newId('lang'),
		name,
		nativeName: '',
		description: '',
		sourceLabel: 'Original language project',
		sourceUrl: '',
		sourceRevision: '',
		onsets: ['p', 't', 'k', 'b', 'd', 'g', 'm', 'n', 's', 'l', 'r', 'w', 'j', 'h'],
		shortVowels: ['a', 'e', 'i', 'o', 'u'],
		longVowels: [],
		codas: ['m', 'n', 's', 'l', 'r', 'k', 't'],
		nameEndings: [],
		noNasalBeforeConsonant: true,
		longVowelsNotFinal: true,
		stress: 'Penultimate syllable (default)',
		wordOrder: 'SVO',
		phonologyNotes: '',
		orthographyNotes: '',
		grammarNotes: '',
		lexicon: [],
		createdAt: now,
		updatedAt: now
	};
}

export function duplicateProject(project: LanguageProject): LanguageProject {
	const now = Date.now();
	return {
		...project,
		id: newId('lang'),
		name: `${project.name} (copy)`,
		onsets: [...project.onsets],
		shortVowels: [...project.shortVowels],
		longVowels: [...project.longVowels],
		codas: [...project.codas],
		nameEndings: [...project.nameEndings],
		lexicon: project.lexicon.map((entry) => createLexiconEntry({ ...entry, id: newId('entry') })),
		createdAt: now,
		updatedAt: now
	};
}

export function projectWordCounts(project: LanguageProject) {
	const counts: Record<EntryStatus, number> & { total: number } = {
		total: project.lexicon.length,
		draft: 0,
		'source-backed': 0,
		reviewed: 0
	};
	for (const entry of project.lexicon) counts[entry.status] += 1;
	return counts;
}

export function sortedLexicon(project: LanguageProject): LexiconEntry[] {
	return [...project.lexicon].sort((a, b) => {
		const byWord = a.headword.localeCompare(b.headword, undefined, { sensitivity: 'base' });
		if (byWord !== 0) return byWord;
		return a.id.localeCompare(b.id);
	});
}

export function dictionaryMarkdown(project: LanguageProject): string {
	const lines: string[] = [];
	lines.push(`# ${project.name || 'Untitled language'} — dictionary`);
	lines.push('');
	if (project.nativeName) lines.push(`_${project.nativeName}_`);
	if (project.description) {
		lines.push('');
		lines.push(project.description);
	}
	lines.push('');
	lines.push('## At a glance');
	lines.push(`- Stress: ${project.stress || 'not set'}`);
	lines.push(`- Word order: ${project.wordOrder || 'not set'}`);
	lines.push(`- Onsets: ${project.onsets.join(', ') || 'none set'}`);
	lines.push(`- Vowels: ${project.shortVowels.join(', ') || 'none set'}`);
	if (project.longVowels.length) lines.push(`- Long vowels: ${project.longVowels.join(', ')}`);
	lines.push(`- Codas: ${project.codas.join(', ') || 'none set'}`);
	if (project.nameEndings.length) lines.push(`- Name endings: ${project.nameEndings.map((e) => `-${e}`).join(', ')}`);
	if (project.sourceLabel) {
		const source = [project.sourceLabel, project.sourceRevision ? `revision ${project.sourceRevision}` : '', project.sourceUrl]
			.filter(Boolean)
			.join(' · ');
		lines.push(`- Language source: ${source}`);
	}
	lines.push('');
	lines.push('## Dictionary');
	if (!project.lexicon.length) {
		lines.push('');
		lines.push('_No entries yet._');
		return lines.join('\n');
	}
	const kinds = [...ENTRY_KINDS];
	for (const kind of kinds) {
		const rows = sortedLexicon(project).filter((entry) => entry.kind === kind);
		if (!rows.length) continue;
		lines.push('');
		lines.push(`### ${kind.charAt(0).toUpperCase()}${kind.slice(1)}${rows.length === 1 ? '' : 's'}`);
		lines.push('');
		for (const entry of rows) {
			const bits: string[] = [];
			if (entry.partOfSpeech) bits.push(entry.partOfSpeech);
			bits.push(entry.gloss || '(no meaning yet)');
			let line = `- **${entry.headword || '(no headword)'}** — ${bits.join(' · ')}`;
			if (entry.romanization || entry.ipa) {
				line += ` _[${[entry.romanization, entry.ipa].filter(Boolean).join(' / ')}]_`;
			}
			line += ` — ${entry.status}`;
			lines.push(line);
			if (entry.notes) lines.push(`  - Note: ${entry.notes}`);
			if (entry.example) {
				lines.push(`  - Example: ${entry.example}${entry.exampleTranslation ? ` — “${entry.exampleTranslation}”` : ''}`);
			}
			if (entry.sourceLabel || entry.sourceUrl || entry.sourceRevision) {
				const source = [entry.sourceLabel, entry.sourceRevision ? `rev ${entry.sourceRevision}` : '', entry.sourceUrl]
					.filter(Boolean)
					.join(' · ');
				lines.push(`  - Source: ${source}`);
			}
		}
	}
	return lines.join('\n');
}

function csvCell(value: string): string {
	const normalized = value.replace(/\r\n/g, '\n');
	if (/[",\n]/.test(normalized)) return `"${normalized.replace(/"/g, '""')}"`;
	return normalized;
}

export function dictionaryCsv(project: LanguageProject): string {
	const header = [
		'headword',
		'romanization',
		'ipa',
		'kind',
		'part_of_speech',
		'meanings',
		'notes',
		'example',
		'example_translation',
		'status',
		'source_label',
		'source_url',
		'source_revision'
	];
	const rows = sortedLexicon(project).map((entry) =>
		[
			entry.headword,
			entry.romanization,
			entry.ipa,
			entry.kind,
			entry.partOfSpeech,
			entry.gloss,
			entry.notes,
			entry.example,
			entry.exampleTranslation,
			entry.status,
			entry.sourceLabel,
			entry.sourceUrl,
			entry.sourceRevision
		]
			.map((value) => csvCell(String(value ?? '')))
			.join(',')
	);
	return [header.join(','), ...rows].join('\n');
}

export function exportProjectEnvelope(project: LanguageProject) {
	return {
		format: 'urth-conlang-language',
		version: CONLANG_SCHEMA_VERSION,
		exportedAt: new Date().toISOString(),
		project
	};
}

function asString(value: unknown, fallback = ''): string {
	return typeof value === 'string' ? value : fallback;
}

function asStringList(value: unknown, fallback: string[]): string[] {
	if (!Array.isArray(value)) return [...fallback];
	const items = value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
	return items.length ? items.map((item) => item.trim()) : [...fallback];
}

function sanitizeEntry(value: unknown): LexiconEntry | null {
	if (!value || typeof value !== 'object') return null;
	const raw = value as Record<string, unknown>;
	const headword = asString(raw.headword).trim();
	if (!headword) return null;
	const kind = (typeof raw.kind === 'string' && (ENTRY_KINDS as readonly string[]).includes(raw.kind)
		? raw.kind
		: 'word') as EntryKind;
	const status = (typeof raw.status === 'string' && (ENTRY_STATUSES as readonly string[]).includes(raw.status)
		? raw.status
		: 'draft') as EntryStatus;
	return createLexiconEntry({
		id: asString(raw.id) || newId('entry'),
		headword,
		gloss: asString(raw.gloss),
		romanization: asString(raw.romanization),
		ipa: asString(raw.ipa),
		kind,
		partOfSpeech: asString(raw.partOfSpeech),
		notes: asString(raw.notes),
		example: asString(raw.example),
		exampleTranslation: asString(raw.exampleTranslation),
		status,
		sourceLabel: asString(raw.sourceLabel),
		sourceUrl: asString(raw.sourceUrl),
		sourceRevision: asString(raw.sourceRevision),
		updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now()
	});
}

/** Import a project from an exported envelope or a bare project object. */
export function importProject(raw: unknown): LanguageProject {
	if (!raw || typeof raw !== 'object') throw new Error('That file is not a language project.');
	const candidate = raw as Record<string, unknown>;
	const source =
		candidate.project && typeof candidate.project === 'object'
			? (candidate.project as Record<string, unknown>)
			: candidate;
	const base = createBlankProject();
	const now = Date.now();
	const rawEntries = Array.isArray(source.lexicon) ? source.lexicon : [];
	const lexicon = rawEntries
		.map(sanitizeEntry)
		.filter((entry): entry is LexiconEntry => entry !== null);
	return {
		...base,
		id: newId('lang'),
		name: asString(source.name, 'Imported language').trim() || 'Imported language',
		nativeName: asString(source.nativeName),
		description: asString(source.description),
		sourceLabel: asString(source.sourceLabel),
		sourceUrl: asString(source.sourceUrl),
		sourceRevision: asString(source.sourceRevision),
		onsets: asStringList(source.onsets, base.onsets),
		shortVowels: asStringList(source.shortVowels, base.shortVowels),
		longVowels: Array.isArray(source.longVowels)
			? source.longVowels.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
			: [],
		codas: Array.isArray(source.codas)
			? source.codas.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
			: base.codas,
		nameEndings: Array.isArray(source.nameEndings)
			? source.nameEndings
					.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
					.map((item) => item.replace(/^[-–—]+/u, ''))
			: [],
		noNasalBeforeConsonant:
			typeof source.noNasalBeforeConsonant === 'boolean' ? source.noNasalBeforeConsonant : base.noNasalBeforeConsonant,
		longVowelsNotFinal: typeof source.longVowelsNotFinal === 'boolean' ? source.longVowelsNotFinal : base.longVowelsNotFinal,
		stress: asString(source.stress, base.stress),
		wordOrder: asString(source.wordOrder, base.wordOrder),
		phonologyNotes: asString(source.phonologyNotes),
		orthographyNotes: asString(source.orthographyNotes),
		grammarNotes: asString(source.grammarNotes),
		lexicon,
		createdAt: typeof source.createdAt === 'number' ? source.createdAt : now,
		updatedAt: now
	};
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
	const blob = new Blob([content], { type: mimeType });
	const url = URL.createObjectURL(blob);
	const anchor = document.createElement('a');
	anchor.href = url;
	anchor.download = filename;
	document.body.appendChild(anchor);
	anchor.click();
	anchor.remove();
	URL.revokeObjectURL(url);
}

export function slugifyFilename(value: string, fallback = 'language'): string {
	const slug = value
		.trim()
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
	return slug || fallback;
}
