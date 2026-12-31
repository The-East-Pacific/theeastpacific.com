/**
 * Real-world name styles for the Character Builder's optional cuename.com
 * suggestions. Generator ids are cuename's public slugs; every category here
 * returns full-style personal names rather than single surnames or place names.
 */

export interface NameStyleOption {
	id: string;
	label: string;
}

export interface NameStyleGroup {
	label: string;
	styles: NameStyleOption[];
}

export const DEFAULT_NAME_STYLE = 'english-names';

export const NAME_STYLE_GROUPS: NameStyleGroup[] = [
	{
		label: 'Europe',
		styles: [
			{ id: 'english-names', label: 'English / American' },
			{ id: 'french-names', label: 'French' },
			{ id: 'spanish-names', label: 'Spanish' },
			{ id: 'italian-names', label: 'Italian' },
			{ id: 'irish-names', label: 'Irish' },
			{ id: 'modern-scottish-names', label: 'Scottish' },
			{ id: 'norwegian-names', label: 'Norwegian' },
			{ id: 'danish-names', label: 'Danish' },
			{ id: 'finnish-names', label: 'Finnish' },
			{ id: 'maltese-names', label: 'Maltese' },
			{ id: 'russian-names', label: 'Russian' },
			{ id: 'latin-names', label: 'Latin / Roman' }
		]
	},
	{
		label: 'Middle East & Africa',
		styles: [
			{ id: 'turkish-names', label: 'Turkish' },
			{ id: 'jewish-names', label: 'Hebrew / Jewish' },
			{ id: 'palestinian-names', label: 'Palestinian' },
			{ id: 'pakistani-names', label: 'Pakistani' }
		]
	},
	{
		label: 'Asia & Pacific',
		styles: [
			{ id: 'hindi-names', label: 'Hindi' },
			{ id: 'chinese-names', label: 'Chinese' },
			{ id: 'japanese-names', label: 'Japanese' },
			{ id: 'korean-names', label: 'Korean' },
			{ id: 'vietnamese-names', label: 'Vietnamese' },
			{ id: 'thai-names', label: 'Thai' },
			{ id: 'australian-names', label: 'Australian' }
		]
	},
	{
		label: 'Americas',
		styles: [
			{ id: 'canadian-names', label: 'Canadian' },
			{ id: 'brazilian-names', label: 'Brazilian' },
			{ id: 'jamaican-names', label: 'Jamaican' },
			{ id: 'trinidad-tobago-names', label: 'Trinidad & Tobago' }
		]
	}
];

export function findNameStyleLabel(id: string): string {
	for (const group of NAME_STYLE_GROUPS) {
		const style = group.styles.find((item) => item.id === id);
		if (style) return style.label;
	}
	return id;
}
