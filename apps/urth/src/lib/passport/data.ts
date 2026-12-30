/**
 * Urth Passport content.
 *
 * Facts and descriptors are drawn from public TEPwiki pages (linked per place).
 * The passport is a newcomer orientation tool, not an official document or a
 * substitute for a nation's own wiki page. It uses no model and no external API.
 */

export type ThemeId = 'power' | 'court' | 'trade' | 'culture' | 'frontier' | 'everyday';
export type SettingId = 'islands' | 'mountains' | 'open' | 'city' | 'spanning';
export type SettingAnswer = SettingId | 'any';
export type PaceId = 'grand' | 'regional' | 'local' | 'wander';
export type RoleId = 'diplomat' | 'trader' | 'scholar' | 'traveller' | 'culture' | 'officer' | 'observer';
export type ArrivalId = 'found' | 'join' | 'character' | 'explore';
export type PlaceKind = 'nation' | 'territory' | 'region';

export interface QuestionOption {
	value: string;
	label: string;
	description: string;
}

export interface Question {
	id: 'theme' | 'setting' | 'pace' | 'role' | 'arrival';
	prompt: string;
	helper: string;
	options: QuestionOption[];
}

export interface PassportAnswers {
	theme: ThemeId;
	setting: SettingAnswer;
	pace: PaceId;
	role: RoleId;
	arrival: ArrivalId;
}

export interface Place {
	id: string;
	name: string;
	kind: PlaceKind;
	kindLabel: string;
	blurb: string;
	chips: string[];
	themes: ThemeId[];
	settings: SettingId[];
	paces: PaceId[];
	wikiTitle: string;
	wikiUrl: string;
}

export interface RoleInfo {
	id: RoleId;
	name: string;
	short: string;
	description: string;
	firstMove: string;
}

export const QUESTIONS: Question[] = [
	{
		id: 'theme',
		prompt: 'What pulls you into a world first?',
		helper: 'Pick the one closest to you — you can always explore the rest later.',
		options: [
			{
				value: 'power',
				label: 'Power, borders and the big picture',
				description: 'Alliances, rivalries, statecraft and the shape of the map.'
			},
			{
				value: 'court',
				label: 'Courts, intrigue and the people behind the throne',
				description: 'Who really decides, and what happens when they disagree.'
			},
			{
				value: 'trade',
				label: 'Trade, money and busy crossroads',
				description: 'Ports, markets, currencies and the people who move things.'
			},
			{
				value: 'culture',
				label: 'Culture, language, faith and daily life',
				description: 'Beliefs, food, festivals, tongues and the texture of a place.'
			},
			{
				value: 'frontier',
				label: 'Wild places, maps and the unknown',
				description: 'New ground, old ruins, landscapes and the road itself.'
			},
			{
				value: 'everyday',
				label: 'Ordinary people and local stories',
				description: 'Neighbours, work, family, small dramas and belonging.'
			}
		]
	},
	{
		id: 'setting',
		prompt: 'Where do you feel most at home?',
		helper: 'Geography is a mood. Pick the one you would want to read about tonight.',
		options: [
			{
				value: 'islands',
				label: 'A busy coast or island chain',
				description: 'Sea air, ports, archipelagos and horizons.'
			},
			{
				value: 'mountains',
				label: 'Mountains, highlands or river valleys',
				description: 'High ground, deep valleys and a bit of weather.'
			},
			{
				value: 'open',
				label: 'Wide open country',
				description: 'Plains, forests, steppe or desert — room to breathe.'
			},
			{
				value: 'city',
				label: 'A dense city, capital or crossroads',
				description: 'Crowded streets, halls of power and everything within walking distance.'
			},
			{
				value: 'spanning',
				label: 'A bit of everything, across regions',
				description: 'A place that spans biomes, cultures and regions.'
			},
			{
				value: 'any',
				label: 'Surprise me',
				description: 'No preference — show me places that fit the rest of my answers.'
			}
		]
	},
	{
		id: 'pace',
		prompt: 'What pace sounds right?',
		helper: 'There is no wrong answer; this only changes where we point you first.',
		options: [
			{
				value: 'grand',
				label: 'World stage',
				description: 'Summits, alliances, rivalries and decisions that echo.'
			},
			{
				value: 'regional',
				label: 'Region and neighbors',
				description: 'One corner of Urth, its borders and the people next door.'
			},
			{
				value: 'local',
				label: 'One city, island or town',
				description: 'A smaller stage where one person can still matter.'
			},
			{
				value: 'wander',
				label: 'Mostly here to wander',
				description: 'I want room to explore before I choose a side.'
			}
		]
	},
	{
		id: 'role',
		prompt: 'What kind of role sounds most like you?',
		helper: 'These are starting points, not rules. You can try another later.',
		options: [
			{
				value: 'diplomat',
				label: 'Delegate and envoy',
				description: 'Talk, listen, and find the deal.'
			},
			{
				value: 'trader',
				label: 'Merchant and fixer',
				description: 'Move goods, favors and information.'
			},
			{
				value: 'scholar',
				label: 'Scholar and scribe',
				description: 'Keep records and ask good questions.'
			},
			{
				value: 'traveller',
				label: 'Traveller and mapmaker',
				description: 'Learn the world on foot.'
			},
			{
				value: 'culture',
				label: 'Artist, chronicler or keeper of faith',
				description: 'Make a place feel lived-in.'
			},
			{
				value: 'officer',
				label: 'Officer and strategist',
				description: 'Plans, logistics and consequences.'
			},
			{
				value: 'observer',
				label: 'I would rather watch and learn first',
				description: 'No role yet — let me look around.'
			}
		]
	},
	{
		id: 'arrival',
		prompt: 'How do you want to arrive?',
		helper: 'You do not need to own a nation to take part. Pick whatever sounds lightest.',
		options: [
			{
				value: 'found',
				label: 'Found my own nation',
				description: 'I will bring a flag and a map claim to the Cartographers.'
			},
			{
				value: 'join',
				label: 'Join an existing nation',
				description: 'I would like to build a character inside somewhere that already exists.'
			},
			{
				value: 'character',
				label: 'Play a character without ruling',
				description: 'A traveller, reporter, merchant or student — attached, not in charge.'
			},
			{
				value: 'explore',
				label: 'Just explore for now',
				description: 'No commitment. Let me read and look around.'
			}
		]
	}
];

export const THEME_PHRASES: Record<ThemeId, string> = {
	power: 'big-picture politics and borders',
	court: 'courts and the people behind power',
	trade: 'trade and busy crossroads',
	culture: 'culture, faith and everyday life',
	frontier: 'wild places and discovery',
	everyday: 'ordinary lives and local stories'
};

export const SETTING_PHRASES: Record<SettingId, string> = {
	islands: 'life on coasts and islands',
	mountains: 'mountain and river country',
	open: 'wide open country',
	city: 'a dense city or crossroads',
	spanning: 'a place that spans regions'
};

export const PACE_PHRASES: Record<PaceId, string> = {
	grand: 'world-stage stakes',
	regional: 'regional neighbors',
	local: 'a local stage',
	wander: 'room to wander'
};

export const ROLE_ORDER: RoleId[] = [
	'diplomat',
	'trader',
	'scholar',
	'traveller',
	'culture',
	'officer',
	'observer'
];

export const ROLES: Record<RoleId, RoleInfo> = {
	diplomat: {
		id: 'diplomat',
		name: 'Delegate & envoy',
		short: 'Talk, listen and find the deal.',
		description:
			'Represent a nation or faction in negotiations, summits and quiet conversations. Good if you like reading people and keeping track of who owes whom.',
		firstMove:
			'Ask a nation’s players whether they need an envoy, an observer or another voice at the table.'
	},
	trader: {
		id: 'trader',
		name: 'Merchant & fixer',
		short: 'Move goods, favors and information.',
		description:
			'Work the ports, markets and back channels where money and influence change hands. Good if you enjoy leverage and practical plans.',
		firstMove: 'Look for a port city, trading hub or company to attach yourself to.'
	},
	scholar: {
		id: 'scholar',
		name: 'Scholar & scribe',
		short: 'Keep records and ask good questions.',
		description:
			'Dig into history, law, science, religion — or keep the record straight. Good if you like details and connecting old facts to new ones.',
		firstMove: 'Choose a wiki page that hooks you and ask its editors what still needs work.'
	},
	traveller: {
		id: 'traveller',
		name: 'Traveller & mapmaker',
		short: 'Learn the world at your own pace.',
		description:
			'Arrive from elsewhere and explore roads, sea routes, border towns and the spaces between nations. Good for learning the world before picking a side.',
		firstMove: 'Pick one place on Urth Atlas and trace a route to another.'
	},
	culture: {
		id: 'culture',
		name: 'Artist, chronicler & keeper of faith',
		short: 'Make a place feel lived-in.',
		description:
			'Shape the rituals, stories, music, food or beliefs that give a nation its texture. Good if you care about why people live the way they do.',
		firstMove: 'Find a culture or religion page and add your question to the conversation.'
	},
	officer: {
		id: 'officer',
		name: 'Officer & strategist',
		short: 'Plans, logistics and consequences.',
		description:
			'Serve a state, fleet or faction where preparation matters. Good if you like clear objectives and seeing them through.',
		firstMove: 'Ask a nation’s players what kind of service or planning help they need.'
	},
	observer: {
		id: 'observer',
		name: 'Observer first',
		short: 'No commitment yet.',
		description:
			'Read, watch and ask questions until something or someone pulls you in. There is no wrong way to start.',
		firstMove: 'Bookmark two places from your matches and follow one thread or wiki page.'
	}
};

export const PLACES: Place[] = [
	{
		id: 'free_pax_states',
		name: 'Free Pax States',
		kind: 'nation',
		kindLabel: 'Nation',
		blurb:
			'A federal monarchy and archipelago across Southeast Yasteria and Cereneria, with a tropical climate, desert regions and a mix of cultures.',
		chips: ['Federal monarchy', 'Archipelago', 'Tropical & desert'],
		themes: ['culture', 'trade', 'power', 'everyday'],
		settings: ['islands'],
		paces: ['regional', 'grand'],
		wikiTitle: 'Free Pax States',
		wikiUrl: 'https://tep.wiki/wiki/Free_Pax_States'
	},
	{
		id: 'packilvania',
		name: 'Packilvania',
		kind: 'nation',
		kindLabel: 'Nation',
		blurb:
			'The largest country on Urth by area: a theocratic monarchy in Yasteria Major whose provinces span deserts, coasts and many biomes.',
		chips: ['Theocratic monarchy', 'Largest by area', 'Megadiverse'],
		themes: ['power', 'court', 'culture'],
		settings: ['spanning', 'open'],
		paces: ['grand', 'regional'],
		wikiTitle: 'Packilvania',
		wikiUrl: 'https://tep.wiki/wiki/Packilvania'
	},
	{
		id: 'great_morstaybishlia',
		name: 'Great Morstaybishlia',
		kind: 'nation',
		kindLabel: 'Nation',
		blurb:
			'A transcontinental parliamentary monarchy in Aurora and southern Cereneria, including Staynes, Kaltariezh and other lands.',
		chips: ['Constitutional monarchy', 'Transcontinental', 'Long imperial history'],
		themes: ['court', 'power', 'culture', 'everyday'],
		settings: ['spanning'],
		paces: ['grand', 'regional'],
		wikiTitle: 'Great Morstaybishlia',
		wikiUrl: 'https://tep.wiki/wiki/Great_Morstaybishlia'
	},
	{
		id: 'vekaiyu',
		name: 'Vekaiyu',
		kind: 'nation',
		kindLabel: 'Nation',
		blurb:
			'A green country of forests, plains and western mountains, shaped by a turbulent political past and a relatively new government.',
		chips: ['Forests & plains', 'Western mountains', 'New government'],
		themes: ['power', 'frontier', 'everyday', 'culture'],
		settings: ['mountains', 'open'],
		paces: ['regional'],
		wikiTitle: 'Vekaiyu',
		wikiUrl: 'https://tep.wiki/wiki/Vekaiyu'
	},
	{
		id: 'south_hills',
		name: 'South Hills',
		kind: 'nation',
		kindLabel: 'Nation',
		blurb:
			'The United Confederation of Concordian States: a transcontinental federal republic across much of Concord, with rich and varied ecosystems.',
		chips: ['Federal republic', 'Concord', 'Biodiverse'],
		themes: ['frontier', 'power', 'everyday', 'culture'],
		settings: ['open', 'spanning'],
		paces: ['regional', 'grand'],
		wikiTitle: 'South Hills',
		wikiUrl: 'https://tep.wiki/wiki/South_Hills'
	},
	{
		id: 'volkia',
		name: 'Volkia',
		kind: 'nation',
		kindLabel: 'Nation',
		blurb:
			'A federal republic in Western Itur — the most populous majority-lupine country on Urth — with 29 provinces and its capital at Vretmir.',
		chips: ['Federal republic', 'Majority lupine', '29 provinces'],
		themes: ['everyday', 'power', 'culture', 'trade'],
		settings: ['open', 'spanning'],
		paces: ['regional'],
		wikiTitle: 'Volkia',
		wikiUrl: 'https://tep.wiki/wiki/Volkia'
	},
	{
		id: 'fortuna',
		name: 'Fortuna',
		kind: 'nation',
		kindLabel: 'Nation',
		blurb:
			'The Second Fortunan Empire: an island nation spanning the Aspirian Isles off the Yasterian coast.',
		chips: ['Island nation', 'Aspirian Isles', 'Unitary dictatorship'],
		themes: ['power', 'court', 'culture'],
		settings: ['islands'],
		paces: ['regional', 'grand'],
		wikiTitle: 'Fortuna',
		wikiUrl: 'https://tep.wiki/wiki/Fortuna'
	},
	{
		id: 'north_dveria',
		name: 'North Dveria',
		kind: 'nation',
		kindLabel: 'Nation',
		blurb:
			'A republic on the eastern coast of the Gulf of Itur, independent since 2014, with a population of about 7.9 million.',
		chips: ['Republic', 'Gulf of Itur', 'Independent since 2014'],
		themes: ['everyday', 'power', 'trade'],
		settings: ['open'],
		paces: ['regional', 'local'],
		wikiTitle: 'North Dveria',
		wikiUrl: 'https://tep.wiki/wiki/North_Dveria'
	},
	{
		id: 'esteira',
		name: 'Esteira',
		kind: 'nation',
		kindLabel: 'Nation',
		blurb:
			'A centralized republic in northwest Gondwana with 15 departments, a population of nearly 30 million and its capital at Porto Verde.',
		chips: ['Republic', 'Northwest Gondwana', '15 departments'],
		themes: ['culture', 'everyday', 'power', 'trade'],
		settings: ['open'],
		paces: ['regional', 'local'],
		wikiTitle: 'Esteira',
		wikiUrl: 'https://tep.wiki/wiki/Esteira'
	},
	{
		id: 'allegheny',
		name: 'Allegheny',
		kind: 'nation',
		kindLabel: 'Nation',
		blurb:
			'A landlocked country in Yasteria where mountains, plateau and the Ufrata River meet, on the borders of Packilvania, Drakkengard and Vekaiyu.',
		chips: ['Landlocked', 'Mountains & plateau', 'Ufrata River'],
		themes: ['power', 'trade', 'frontier', 'everyday'],
		settings: ['mountains'],
		paces: ['regional'],
		wikiTitle: 'Allegheny',
		wikiUrl: 'https://tep.wiki/wiki/Allegheny'
	},
	{
		id: 'jiduan',
		name: 'Jiduan',
		kind: 'nation',
		kindLabel: 'Nation',
		blurb:
			'A constitutional monarchy in the Gulf of Jiduan, made up of 19 provinces and 8 island territories, with its capital at Garangol.',
		chips: ['Constitutional monarchy', 'Gulf of Jiduan', 'Islands & provinces'],
		themes: ['trade', 'everyday', 'culture', 'court'],
		settings: ['islands', 'city'],
		paces: ['regional', 'local'],
		wikiTitle: 'Jiduan',
		wikiUrl: 'https://tep.wiki/wiki/Jiduan'
	},
	{
		id: 'beirais',
		name: 'Beirais',
		kind: 'nation',
		kindLabel: 'Nation',
		blurb:
			'A republic on the eastern Yasterian coast with mainland territory, southern islands and the Channel Isle, centred on Angra.',
		chips: ['Republic', 'Eastern Yasteria', 'Autonomous islands'],
		themes: ['trade', 'culture', 'everyday', 'frontier'],
		settings: ['islands'],
		paces: ['regional', 'local'],
		wikiTitle: 'Beirais',
		wikiUrl: 'https://tep.wiki/wiki/Beirais'
	},
	{
		id: 'kuter_kebir',
		name: 'Kuter Kebir',
		kind: 'territory',
		kindLabel: 'Special Administrative Region',
		blurb:
			'A Special Administrative Region of Free Pax States in Pontuarya: a former fishing village turned trading post with a mostly Feline population.',
		chips: ['SAR of Free Pax States', 'Trading port', 'Mostly Feline'],
		themes: ['trade', 'culture', 'everyday'],
		settings: ['city'],
		paces: ['local'],
		wikiTitle: 'Kuter Kebir',
		wikiUrl: 'https://tep.wiki/wiki/Kuter_Kebir'
	},
	{
		id: 'christie_island',
		name: 'Christie Island',
		kind: 'nation',
		kindLabel: 'Nation',
		blurb:
			'An island country in the Halcyon Sea, known as a hub of international diplomacy — the Prime Meridian passes through it.',
		chips: ['Island country', 'Diplomatic hub', 'Prime Meridian'],
		themes: ['court', 'power', 'culture'],
		settings: ['islands'],
		paces: ['grand'],
		wikiTitle: 'Christie Island',
		wikiUrl: 'https://tep.wiki/wiki/Christie_Island'
	},
	{
		id: 'aurora',
		name: 'Aurora',
		kind: 'region',
		kindLabel: 'Continent',
		blurb:
			'A large continent in Urth’s south and east, home to Great Morstaybishlia and a wide range of other nations.',
		chips: ['Continent', 'South & east', 'Many nations'],
		themes: ['frontier', 'power', 'culture'],
		settings: ['spanning', 'mountains', 'open'],
		paces: ['wander'],
		wikiTitle: 'Aurora',
		wikiUrl: 'https://tep.wiki/wiki/Aurora'
	},
	{
		id: 'cereneria',
		name: 'Cereneria',
		kind: 'region',
		kindLabel: 'Island region',
		blurb:
			'A region of hundreds of islands southeast of the Yasterian mainland.',
		chips: ['Island region', 'Southeast of Yasteria', 'Hundreds of islands'],
		themes: ['frontier', 'trade', 'culture'],
		settings: ['islands'],
		paces: ['wander', 'regional'],
		wikiTitle: 'Cereneria',
		wikiUrl: 'https://tep.wiki/wiki/Cereneria'
	},
	{
		id: 'gondwana',
		name: 'Gondwana',
		kind: 'region',
		kindLabel: 'Continent',
		blurb:
			'A southern continent of tropical rainforest, deserts, mountains and tundra.',
		chips: ['Continent', 'Southern hemisphere', 'Rainforest to tundra'],
		themes: ['frontier', 'everyday', 'power'],
		settings: ['open', 'mountains'],
		paces: ['wander', 'regional'],
		wikiTitle: 'Gondwana',
		wikiUrl: 'https://tep.wiki/wiki/Gondwana'
	}
];
