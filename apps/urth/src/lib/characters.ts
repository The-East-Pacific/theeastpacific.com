/**
 * Urth Character Builder — local character sheet model.
 *
 * The sections follow the community's forum character form and extend it with
 * a few optional fields (residence, affiliation, voice, connections). Nothing
 * is uploaded; characters live in localStorage until exported.
 */

export const CHARACTER_STORAGE_KEY = 'urth.characters.v1';
export const CHARACTER_SCHEMA_VERSION = 1;

export interface CharacterField {
	key: string;
	label: string;
	hint?: string;
	placeholder?: string;
	multiline?: boolean;
	optional?: boolean;
}

export interface CharacterSection {
	id: string;
	label: string;
	title: string;
	roman: string;
	intro: string;
	fields: CharacterField[];
}

export interface CharacterRecord {
	id: string;
	fields: Record<string, string>;
	createdAt: number;
	updatedAt: number;
}

export interface CharacterStore {
	version: number;
	characters: CharacterRecord[];
	activeId: string;
}

export const CHARACTER_SECTIONS: CharacterSection[] = [
	{
		id: 'information',
		label: 'Information',
		title: 'Information',
		roman: 'I',
		intro: 'Who they are at a glance: the facts a scene or profile needs first.',
		fields: [
			{ key: 'name', label: 'Name', placeholder: 'Full name or the name they use' },
			{ key: 'nickname', label: 'Nickname', placeholder: 'What friends, rivals or colleagues call them' },
			{ key: 'gender', label: 'Gender', placeholder: 'e.g. woman, man, non-binary, varies by species' },
			{ key: 'pronouns', label: 'Pronouns', optional: true, placeholder: 'e.g. she/her, he/him, they/them' },
			{ key: 'species', label: 'Species', placeholder: 'e.g. human, elf, synthetic, non-human' },
			{ key: 'age', label: 'Age', placeholder: 'Chronological or apparent age' },
			{ key: 'birthplace', label: 'Place of birth', placeholder: 'City, nation or world' },
			{ key: 'residence', label: 'Current residence', optional: true, placeholder: 'Where they live now' },
			{ key: 'occupation', label: 'Occupation', placeholder: 'Work, role or calling' },
			{ key: 'affiliation', label: 'Affiliation / allegiance', optional: true, placeholder: 'Nation, faction, employer, or none' }
		]
	},
	{
		id: 'appearance',
		label: 'Appearance',
		title: 'Appearance',
		roman: 'II',
		intro: 'What someone notices first, and what they remember afterwards.',
		fields: [
			{ key: 'height', label: 'Height', hint: 'Feet/inches and metres.', placeholder: 'e.g. 5 ft 8 in / 1.73 m' },
			{ key: 'weight', label: 'Weight', hint: 'Pounds and kilograms.', placeholder: 'e.g. 150 lb / 68 kg' },
			{ key: 'hair', label: 'Hair', hint: 'Colour, length, description.', multiline: true, placeholder: 'Hair, colour, cut, how it is usually worn' },
			{ key: 'skin', label: 'Skin', hint: 'Colour, freckles, moles, etc.', multiline: true, placeholder: 'Skin, markings, texture or other features' },
			{ key: 'marks', label: 'Distinguishing marks', hint: 'Birthmarks, scars, disfigurements, etc.', multiline: true, placeholder: 'Anything that makes them recognisable' },
			{ key: 'eyes', label: 'Eyes', hint: 'Colour, shape, eyelashes, and pupil description if non-human.', multiline: true, placeholder: 'Eyes, gaze, unusual features' },
			{ key: 'clothing', label: 'Clothing', hint: 'What styles does the character usually wear? Add a list of favourite outfits if desired.', multiline: true, placeholder: 'Usual-cut clothes, uniforms, favourite outfits' },
			{ key: 'manner', label: 'Voice and manner', hint: 'How they sound, move and carry themselves.', multiline: true, optional: true, placeholder: 'Voice, posture, habits of movement' }
		]
	},
	{
		id: 'personality',
		label: 'Personality',
		title: 'Personality',
		roman: 'III',
		intro: 'The working interior: beliefs, habits, appetites and contradictions.',
		fields: [
			{ key: 'temperament', label: 'Temperament', multiline: true, placeholder: 'How they usually respond to the world' },
			{ key: 'morals', label: 'Moral / ethical beliefs', multiline: true, placeholder: 'What they think is right, fair or unforgivable' },
			{ key: 'religion', label: 'Religious beliefs', multiline: true, placeholder: 'Faith, practice, doubt or refusal' },
			{ key: 'politics', label: 'Political stance', multiline: true, placeholder: 'Where they sit in Urth’s arguments and institutions' },
			{ key: 'hobbies', label: 'Hobbies', multiline: true, placeholder: 'What they do for pleasure or purpose' },
			{ key: 'habits', label: 'Habits', multiline: true, placeholder: 'Routines, tells and everyday rituals' },
			{ key: 'quirks', label: 'Quirks / eccentricities', multiline: true, placeholder: 'Small oddities that make them themselves' },
			{ key: 'likes', label: 'Likes', multiline: true, placeholder: 'Things they enjoy or seek out' },
			{ key: 'dislikes', label: 'Dislikes', multiline: true, placeholder: 'Things they avoid or resent' },
			{ key: 'fears', label: 'Fears', multiline: true, placeholder: 'What they are afraid of, and what they do about it' },
			{ key: 'strengths', label: 'Strengths', multiline: true, placeholder: 'Skills of character, talents, advantages' },
			{ key: 'weaknesses', label: 'Weaknesses', multiline: true, placeholder: 'Flaws, blind spots, soft spots' },
			{ key: 'shortGoals', label: 'Short-term goals', multiline: true, placeholder: 'What they want in the next days or months' },
			{ key: 'longGoals', label: 'Long-term goals', multiline: true, placeholder: 'What they are working toward over years' },
			{ key: 'hopes', label: 'Hopes and desires', multiline: true, placeholder: 'What they quietly want most' },
			{ key: 'skills', label: 'Skills', multiline: true, placeholder: 'Practical capabilities, languages, trades, training' }
		]
	},
	{
		id: 'gear',
		label: 'Gear',
		title: 'Gear',
		roman: 'IV',
		intro: 'What they carry, and what that says about how they live.',
		fields: [
			{ key: 'alwaysHas', label: 'Always has', hint: 'Items carried on hand or within easy reach.', multiline: true, placeholder: 'Everyday objects, tools, tokens, weapons' },
			{ key: 'sometimesHas', label: 'Sometimes has', hint: 'Occasional tools, documents, finery or companions.', multiline: true, placeholder: 'Things they carry only when the occasion calls for it' },
			{ key: 'signature', label: 'Signature possession', hint: 'One object that says something about them.', multiline: true, optional: true, placeholder: 'A keepsake, weapon, instrument, badge or book' }
		]
	},
	{
		id: 'history',
		label: 'Events & history',
		title: 'Events and history',
		roman: 'V',
		intro: 'The dates and wounds that made the person in the first section.',
		fields: [
			{ key: 'recentEvents', label: 'Recent notable events', multiline: true, placeholder: 'What has happened to them lately' },
			{ key: 'badEvents', label: 'Bad events in the past', multiline: true, placeholder: 'Losses, failures, betrayals, disasters' },
			{ key: 'goodEvents', label: 'Good events in the past', multiline: true, placeholder: 'Wins, meetings, lucky turns, new starts' },
			{ key: 'background', label: 'History and background details', multiline: true, placeholder: 'Upbringing, education, career, the long version' }
		]
	},
	{
		id: 'connections',
		label: 'Connections',
		title: 'Connections',
		roman: 'VI',
		intro: 'No one is a nation of one. Keep the people and ties around them here.',
		fields: [
			{ key: 'family', label: 'Family', multiline: true, placeholder: 'Parents, siblings, children, chosen family' },
			{ key: 'allies', label: 'Friends and allies', multiline: true, placeholder: 'People they trust or work with' },
			{ key: 'rivals', label: 'Rivals and enemies', multiline: true, placeholder: 'People who oppose, obsess over or hunt them' },
			{ key: 'organisations', label: 'Organisations and patrons', multiline: true, optional: true, placeholder: 'Nations, factions, guilds, mentors, employers' },
			{ key: 'secrets', label: 'Secrets and open questions', multiline: true, optional: true, placeholder: 'Hooks you want to reveal later' }
		]
	}
];

export const CHARACTER_FIELDS = CHARACTER_SECTIONS.flatMap((section) => section.fields);
export const CHARACTER_FIELD_KEYS = new Set(CHARACTER_FIELDS.map((field) => field.key));

export function newCharacterId(): string {
	if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
		return `char-${crypto.randomUUID()}`;
	}
	return `char-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createBlankCharacter(now = Date.now()): CharacterRecord {
	return { id: newCharacterId(), fields: {}, createdAt: now, updatedAt: now };
}

export function characterName(character: CharacterRecord): string {
	return character.fields.name?.trim() || 'Unnamed character';
}

export function characterFilledCount(character: CharacterRecord): number {
	return CHARACTER_FIELDS.reduce((count, field) => count + (character.fields[field.key]?.trim() ? 1 : 0), 0);
}

export function sectionFilledCount(character: CharacterRecord, section: CharacterSection): number {
	return section.fields.reduce((count, field) => count + (character.fields[field.key]?.trim() ? 1 : 0), 0);
}

export function duplicateCharacter(character: CharacterRecord): CharacterRecord {
	const now = Date.now();
	const fields = { ...character.fields };
	if (fields.name?.trim()) fields.name = `${fields.name.trim()} (copy)`;
	return { id: newCharacterId(), fields, createdAt: now, updatedAt: now };
}

export function characterMarkdown(character: CharacterRecord): string {
	const lines: string[] = [];
	lines.push(`# ${characterName(character)}`);
	lines.push('');
	if (!characterFilledCount(character)) {
		lines.push('_No fields filled in yet._');
		return lines.join('\n');
	}
	let firstSection = true;
	for (const section of CHARACTER_SECTIONS) {
		const filled = section.fields.filter((field) => character.fields[field.key]?.trim());
		if (!filled.length) continue;
		if (!firstSection) lines.push('');
		firstSection = false;
		lines.push(`## ${section.title}`);
		lines.push('');
		for (const field of filled) {
			const value = character.fields[field.key].trim().replace(/\n/g, '\n  ');
			lines.push(`**${field.label}:** ${value}`);
			lines.push('');
		}
	}
	return lines.join('\n').trimEnd() + '\n';
}

export function exportCharacterEnvelope(character: CharacterRecord) {
	return {
		format: 'urth-character',
		version: CHARACTER_SCHEMA_VERSION,
		exportedAt: new Date().toISOString(),
		character
	};
}

export function importCharacter(raw: unknown): CharacterRecord {
	if (!raw || typeof raw !== 'object') throw new Error('That file is not a character sheet.');
	const envelope = raw as Record<string, unknown>;
	const source =
		envelope.character && typeof envelope.character === 'object'
			? (envelope.character as Record<string, unknown>)
			: envelope;
	const rawFields = source.fields && typeof source.fields === 'object' ? (source.fields as Record<string, unknown>) : null;
	if (!rawFields) throw new Error('That character file has no field data.');
	const now = Date.now();
	const fields: Record<string, string> = {};
	for (const field of CHARACTER_FIELDS) {
		const value = rawFields[field.key];
		if (typeof value === 'string' && value.trim()) fields[field.key] = value;
	}
	return {
		id: newCharacterId(),
		fields,
		createdAt: typeof source.createdAt === 'number' ? source.createdAt : now,
		updatedAt: now
	};
}

export function loadCharacterStore(): CharacterStore {
	if (typeof localStorage === 'undefined') {
		const blank = createBlankCharacter();
		return { version: CHARACTER_SCHEMA_VERSION, characters: [blank], activeId: blank.id };
	}
	try {
		const raw = localStorage.getItem(CHARACTER_STORAGE_KEY);
		if (!raw) {
			const blank = createBlankCharacter();
			return { version: CHARACTER_SCHEMA_VERSION, characters: [blank], activeId: blank.id };
		}
		const parsed = JSON.parse(raw) as Record<string, unknown>;
		const rawCharacters = Array.isArray(parsed.characters) ? parsed.characters : [];
		const characters: CharacterRecord[] = [];
		for (const item of rawCharacters) {
			if (!item || typeof item !== 'object') continue;
			const record = item as Record<string, unknown>;
			const rawFields = record.fields && typeof record.fields === 'object' ? (record.fields as Record<string, unknown>) : {};
			const fields: Record<string, string> = {};
			for (const field of CHARACTER_FIELDS) {
				const value = rawFields[field.key];
				if (typeof value === 'string') fields[field.key] = value;
			}
			characters.push({
				id: typeof record.id === 'string' && record.id ? record.id : newCharacterId(),
				fields,
				createdAt: typeof record.createdAt === 'number' ? record.createdAt : Date.now(),
				updatedAt: typeof record.updatedAt === 'number' ? record.updatedAt : Date.now()
			});
		}
		if (!characters.length) {
			const blank = createBlankCharacter();
			return { version: CHARACTER_SCHEMA_VERSION, characters: [blank], activeId: blank.id };
		}
		const activeId =
			typeof parsed.activeId === 'string' && characters.some((character) => character.id === parsed.activeId)
				? parsed.activeId
				: characters[0].id;
		return { version: CHARACTER_SCHEMA_VERSION, characters, activeId };
	} catch {
		const blank = createBlankCharacter();
		return { version: CHARACTER_SCHEMA_VERSION, characters: [blank], activeId: blank.id };
	}
}

export function saveCharacterStore(store: CharacterStore): boolean {
	if (typeof localStorage === 'undefined') return false;
	try {
		localStorage.setItem(CHARACTER_STORAGE_KEY, JSON.stringify(store));
		return true;
	} catch {
		return false;
	}
}

export function downloadJsonFile(filename: string, content: string): void {
	const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
	const url = URL.createObjectURL(blob);
	const anchor = document.createElement('a');
	anchor.href = url;
	anchor.download = filename;
	document.body.appendChild(anchor);
	anchor.click();
	anchor.remove();
	URL.revokeObjectURL(url);
}

export function characterFilename(character: CharacterRecord): string {
	const slug = characterName(character)
		.trim()
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
	return `${slug || 'character'}.json`;
}
