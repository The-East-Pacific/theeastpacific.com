import { createLexiconEntry, type LanguageProject } from './model';

export const PACKILVANIAN_SOURCE = {
	title: 'Packilvanian language',
	url: 'https://tep.wiki/wiki/Packilvanian_language',
	revisionId: '86085'
} as const;

const STARTER_TIME = 1798675200000;
const STARTER_LABEL = 'Packilvanian language on TEPwiki';

function entry(
	headword: string,
	kind: 'word' | 'phrase',
	partOfSpeech: string,
	gloss: string,
	notes = ''
) {
	return createLexiconEntry({
		id: `pa-${headword.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`,
		headword,
		kind,
		partOfSpeech,
		gloss,
		notes,
		status: 'source-backed',
		sourceLabel: STARTER_LABEL,
		sourceUrl: PACKILVANIAN_SOURCE.url,
		sourceRevision: PACKILVANIAN_SOURCE.revisionId,
		updatedAt: STARTER_TIME
	});
}

const STARTER_ENTRIES = [
	entry('hamiy', 'word', 'noun', 'blood', 'Related to the Staynish haemo-.'),
	entry('praman', 'word', 'noun', 'road', 'Relates to promenade.'),
	entry('khanon', 'word', 'noun', 'canon; accepted body of law or knowledge', ''),
	entry('khavnan', 'word', 'noun', 'covenant; agreement and commitment', ''),
	entry('slamiya', 'word', 'noun', 'religion', 'Distantly related to “psalm”.'),
	entry('yistubil', 'word', 'noun', 'stable; barn', 'A stable, such as a barn.'),
	entry('ikonomiya', 'word', 'noun', 'economy', 'Entered Packilvanian from Staynish.'),
	entry('yumabaas', 'word', 'noun', 'embassy', 'Entered Packilvanian from Staynish.'),
	entry('khomishayin', 'word', 'noun', 'commission', 'Entered Packilvanian from Staynish.'),
	entry('kino', 'word', 'noun', 'cinema', 'From Ethalrian.'),
	entry('baan', 'word', 'noun', 'train station', 'Cognate to Bahnhof.'),
	entry('tsurkh', 'word', 'noun', 'train', 'Derived from Züg.'),
	entry('lavees', 'word', 'noun', 'foreign language', 'From Unonian ilvesu.'),
	entry('yamal', 'word', 'noun', 'action', ''),
	entry('yamla', 'word', 'verb', 'to act', ''),
	entry('ikhtifiya', 'word', 'verb', 'to make one; to unite', ''),
	entry('mamlukumishme', 'word', 'adjective', 'royal', 'Literally “that which is made to be like a king”.'),
	entry('Paxashme', 'word', 'proper noun', 'Paxism', 'Literally “which is like Pax”.'),
	entry('muSheikh', 'word', 'honorific', 'Mister; generic male honorific', ''),
	entry('muSheikha', 'word', 'honorific', 'Married woman (honorific)', ''),
	entry('muYadhaar', 'word', 'honorific', 'Unmarried woman (honorific)', ''),
	entry('Ashamiliya', 'phrase', 'interjection', 'Hello; goodbye', 'Used for both greeting and farewell.'),
	entry('Shukraan', 'phrase', 'interjection', 'Thank you', 'Literally “grateful”; short for Mishukraan, “I am grateful”.'),
	entry('Fadleeki [min]', 'phrase', 'interjection', 'Excuse me (very polite)', 'The particle min is optional.'),
	entry('Gafiraki [min]', 'phrase', 'interjection', 'Forgive me', 'For something not serious, such as being late. The particle min is optional.'),
	entry('Rahmaniyaki [min]', 'phrase', 'interjection', 'Have mercy on me', 'For something serious; min is optional.'),
	entry('Nelakhtamshalv', 'phrase', 'phrase', 'I am lost', ''),
	entry('luBaan lulakhtamfi?', 'phrase', 'phrase', 'Where is the train station?', 'Informal; luBaan = the train station.'),
	entry('Miqadmashalv', 'phrase', 'phrase', 'I judge myself; I admit guilt for a deliberate wrong', ''),
	entry('Mirakhbas lu[ITEM]', 'phrase', 'phrase', 'I would like [to order] [item]', 'At the store; replace the placeholder with the thing you want.')
];

export function createPackilvanianStarter(): LanguageProject {
	return {
		id: 'lang-packilvanian-starter',
		name: 'Packilvanian starter',
		nativeName: 'luTamuk luBakhilfaniya',
		description:
			'A source-backed starter profile assembled from the public TEPwiki article. Copy it to adapt the sound rules and dictionary for your own project; edit it freely as a local working copy.',
		sourceLabel: STARTER_LABEL,
		sourceUrl: PACKILVANIAN_SOURCE.url,
		sourceRevision: PACKILVANIAN_SOURCE.revisionId,
		onsets: [
			'b', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm', 'n', 'p', 'q', 'r', 's', 'sh', 't',
			'th', 'ts', 'v', 'w', 'y', 'z', 'dh', 'jh', 'ch'
		],
		shortVowels: ['a', 'e', 'i', 'o', 'u'],
		longVowels: ['aa', 'ee', 'oo'],
		codas: [
			'b', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm', 'n', 'ng', 'p', 'q', 'r', 's', 'sh', 't',
			'th', 'ts', 'v', 'w', 'y', 'z', 'dh', 'jh', 'ch'
		],
		nameEndings: ['han', 'esh', 'iya', 'ar', 'yat'],
		noNasalBeforeConsonant: true,
		longVowelsNotFinal: true,
		stress: 'Penultimate syllable (default; long vowels can shift it)',
		wordOrder: 'SVO',
		phonologyNotes:
			'Default stress falls on the penultimate syllable unless shifted by a long vowel. Long vowels aa, ee and oo cannot end a word. Nasal consonants cannot precede another consonant; consonant clusters of two occur, but not every pair is allowed. The name forge uses a conservative subset of these rules.',
		orthographyNotes:
			'The source describes a Packilvanian script in Cursive and Regular forms. This workbench works with the romanized spelling used on the public page.',
		grammarNotes:
			'The article discusses noun classes (lu-, le-, mu-, me-) and verb derivation, among other topics. Add your own grammar notes here; this starter is not a complete grammar.',
		lexicon: STARTER_ENTRIES.map((item) => ({ ...item })),
		createdAt: STARTER_TIME,
		updatedAt: STARTER_TIME
	};
}
