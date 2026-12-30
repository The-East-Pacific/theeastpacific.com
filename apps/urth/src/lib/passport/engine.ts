import {
	PACE_PHRASES,
	PLACES,
	QUESTIONS,
	ROLE_ORDER,
	ROLES,
	SETTING_PHRASES,
	THEME_PHRASES,
	type ArrivalId,
	type PaceId,
	type PassportAnswers,
	type Place,
	type RoleId,
	type RoleInfo,
	type ThemeId
} from './data';

export const QUESTION_IDS = ['theme', 'setting', 'pace', 'role', 'arrival'] as const;

export interface PlaceMatch {
	place: Place;
	score: number;
	reasons: string[];
	label: string;
}

export interface RoleSuggestion {
	role: RoleInfo;
	primary: boolean;
	note: string;
}

export interface FirstStep {
	text: string;
	href?: string;
	linkLabel?: string;
}

export interface PassportResult {
	answers: PassportAnswers;
	places: PlaceMatch[];
	roles: RoleSuggestion[];
	steps: FirstStep[];
}

const ATLAS_URL = 'https://atlas.urthmaps.com/';
const REGISTRATION_GUIDE_URL = 'https://forum.theeastpacific.com/t/nation-registration-guide/16230';

const OPTIONS_BY_QUESTION: Record<string, Set<string>> = Object.fromEntries(
	QUESTIONS.map((q) => [q.id, new Set(q.options.map((o) => o.value))])
);

export function isValidAnswers(value: unknown): value is PassportAnswers {
	if (!value || typeof value !== 'object') return false;
	const candidate = value as Record<string, unknown>;
	return QUESTION_IDS.every(
		(id) => typeof candidate[id] === 'string' && OPTIONS_BY_QUESTION[id].has(candidate[id] as string)
	);
}

export function encodeAnswers(answers: PassportAnswers): string {
	return QUESTION_IDS.map((id) => {
		const question = QUESTIONS.find((q) => q.id === id);
		if (!question) return '0';
		const index = question.options.findIndex((option) => option.value === answers[id]);
		return String(Math.max(index, 0));
	}).join('');
}

export function decodeAnswers(code: string): PassportAnswers | null {
	if (!/^\d{5}$/.test(code)) return null;
	const answers: Record<string, string> = {};
	for (let i = 0; i < QUESTION_IDS.length; i += 1) {
		const id = QUESTION_IDS[i];
		const question = QUESTIONS.find((q) => q.id === id);
		if (!question) return null;
		const option = question.options[Number(code[i])];
		if (!option) return null;
		answers[id] = option.value;
	}
	return isValidAnswers(answers) ? answers : null;
}

function addWeights(target: Record<RoleId, number>, weights: Partial<Record<RoleId, number>>) {
	for (const [role, value] of Object.entries(weights)) {
		target[role as RoleId] += value ?? 0;
	}
}

function roleWeights(answers: PassportAnswers): Record<RoleId, number> {
	const weights = Object.fromEntries(ROLE_ORDER.map((role) => [role, 0])) as Record<RoleId, number>;

	const byTheme: Record<ThemeId, Partial<Record<RoleId, number>>> = {
		power: { officer: 2, diplomat: 2 },
		court: { diplomat: 3, culture: 1 },
		trade: { trader: 3, diplomat: 1 },
		culture: { culture: 3, scholar: 2 },
		frontier: { traveller: 3, scholar: 1 },
		everyday: { culture: 2, scholar: 1, trader: 1 }
	};
	const byPace: Record<PaceId, Partial<Record<RoleId, number>>> = {
		grand: { diplomat: 2, officer: 1 },
		regional: { trader: 1, diplomat: 1 },
		local: { culture: 2, trader: 1 },
		wander: { traveller: 2, scholar: 1 }
	};
	const byArrival: Record<ArrivalId, Partial<Record<RoleId, number>>> = {
		found: { officer: 1, diplomat: 1, scholar: 1 },
		join: { diplomat: 2, trader: 1, culture: 1 },
		character: { traveller: 2, trader: 1, culture: 1 },
		explore: { traveller: 3, scholar: 2, observer: 2 }
	};

	addWeights(weights, byTheme[answers.theme]);
	addWeights(weights, byPace[answers.pace]);
	addWeights(weights, byArrival[answers.arrival]);
	return weights;
}

function scorePlaces(answers: PassportAnswers): PlaceMatch[] {
	const scored = PLACES.map((place) => {
		const reasons: string[] = [];
		let score = 0;

		if (place.themes.includes(answers.theme)) {
			score += 5;
			reasons.push(THEME_PHRASES[answers.theme]);
		}
		if (answers.setting !== 'any' && place.settings.includes(answers.setting)) {
			score += 4;
			reasons.push(SETTING_PHRASES[answers.setting]);
		} else if (answers.setting === 'any') {
			score += 1;
		}
		if (place.paces.includes(answers.pace)) {
			score += 3;
			reasons.push(PACE_PHRASES[answers.pace]);
		}

		// Small nudges based on how the person wants to arrive.
		if (answers.arrival === 'found' && place.kind !== 'region') score += 0.6;
		if (answers.arrival === 'explore' && place.kind === 'region') score += 1.2;
		if (
			answers.arrival === 'character' &&
			(place.paces.includes('local') || place.settings.includes('city'))
		) {
			score += 0.6;
		}
		if (answers.pace === 'wander' && place.kind === 'region') score += 1;
		if (answers.pace === 'wander' && place.themes.includes('frontier')) score += 0.6;

		return { place, score, reasons };
	});

	// JS sort is stable: equal scores keep the curated data order.
	scored.sort((a, b) => b.score - a.score);

	return scored.slice(0, 3).map((match, index) => ({
		...match,
		label: index === 0 ? 'Strongest match' : 'Also worth a look'
	}));
}

export function buildResult(answers: PassportAnswers): PassportResult {
	const places = scorePlaces(answers);
	const primaryRole = ROLES[answers.role];
	const weights = roleWeights(answers);
	const alternates = ROLE_ORDER.filter((role) => role !== answers.role)
		.sort(
			(a, b) =>
				weights[b] - weights[a] || ROLE_ORDER.indexOf(a) - ROLE_ORDER.indexOf(b)
		)
		.slice(0, 2);

	const roles: RoleSuggestion[] = [
		{ role: primaryRole, primary: true, note: 'Your pick' },
		...alternates.map((role, index) => ({
			role: ROLES[role],
			primary: false,
			note: index === 0 ? 'A natural second angle' : 'A flexible third option'
		}))
	];

	const top = places[0].place;
	const steps: FirstStep[] = [
		{
			text: `Read the TEPwiki page for ${top.name} — enough to see whether it hooks you.`,
			href: top.wikiUrl,
			linkLabel: `${top.name} on TEPwiki`
		},
		{
			text: 'Open Urth Atlas and find where it sits on the map.',
			href: ATLAS_URL,
			linkLabel: 'Open Urth Atlas'
		}
	];

	if (answers.arrival === 'found') {
		steps.push({
			text: 'Founding a nation is the longer path: read the Nation Registration Guide before claiming anything.',
			href: REGISTRATION_GUIDE_URL,
			linkLabel: 'Nation Registration Guide'
		});
		steps.push({
			text: 'You do not have to start as a founder. You can explore or play a character while you plan; nothing on this site is a map claim.'
		});
	} else if (answers.arrival === 'join') {
		steps.push({
			text: `Ask ${top.name}’s players whether they are open to new players, and what kind of character would fit.`
		});
		steps.push({
			text: 'You can arrive as a character without ruling anything — the role ideas above are a low-pressure way in.'
		});
	} else if (answers.arrival === 'character') {
		steps.push({
			text: `Pick one of the role ideas above and ask ${top.name}’s players whether a newcomer can join as that kind of character.`
		});
		steps.push({
			text: 'No nation ownership or wiki editing is needed to start as a character; keep your first scene small.'
		});
	} else {
		steps.push({
			text: 'No account or commitment needed: follow links from these pages and read whatever catches your eye.'
		});
		steps.push({
			text: 'When you are ready, the forum and community are there — you do not have to post yet.'
		});
	}

	return { answers, places, roles, steps };
}

export function buildShareSummary(result: PassportResult): string {
	const places = result.places.map((match) => match.place.name).join(', ');
	const role = result.roles[0]?.role.name ?? 'Traveller';
	return `My Urth Passport: ${places}. Starter role: ${role}.`;
}

export function shareUrlFor(answers: PassportAnswers, origin: string, pathname: string): string {
	return `${origin}${pathname}?a=${encodeAnswers(answers)}`;
}

// Keep the answer key order obvious for anyone extending the quiz.
export const DEFAULT_ANSWERS: PassportAnswers = {
	theme: 'culture',
	setting: 'any',
	pace: 'regional',
	role: 'traveller',
	arrival: 'explore'
};
