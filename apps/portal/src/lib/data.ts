export interface World {
	id: string;
	name: string;
	tagline: string;
	description: string;
	icon: string;
}

export const worlds: World[] = [
	{
		id: 'tep',
		name: 'The East Pacific',
		tagline: 'The founding world',
		description:
			'A long-running NationStates region with deep lore, active governance, and a community that has been writing together since 2003.',
		icon: '/icons/tep-icon.png'
	},
	{
		id: 'urth',
		name: 'Urth',
		tagline: 'Alternate Earth',
		description:
			'A richly detailed alternate Earth where every player shapes the course of nations, alliances, and history.',
		icon: '/icons/urth-icon.png'
	},
	{
		id: 'valsora',
		name: 'Valsora',
		tagline: 'RMB roleplay',
		description:
			'A sprawling narrative unfolding on the TEP Regional Message Board, woven together one post at a time.',
		icon: '/icons/valsora-icon.png'
	}
];

export const communityPages: Array<{ id: string; label: string; description: string }> = [
	{
		id: 'forum',
		label: 'Forum',
		description: 'Long-form discussion, lore and announcements on Discourse.'
	},
	{
		id: 'discord',
		label: 'Discord',
		description: 'Daily chatter, planning and community events.'
	},
	{
		id: 'shortlinks',
		label: 'Shortlinks',
		description: 'Quick links to the things people ask for most.'
	}
];

export const worldPages = [
	{ page: 'overview', label: 'Overview' },
	{ page: 'lore', label: 'Lore' },
	{ page: 'governance', label: 'Governance' }
];
