import matter from 'gray-matter';
import { marked } from 'marked';

export interface Doc {
	title: string;
	description: string;
	html: string;
	world?: string;
	page: string;
}

type RawFiles = Record<string, string>;

const worldFiles = import.meta.glob('../content/docs/worlds/**/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
}) as RawFiles;

const communityFiles = import.meta.glob('../content/docs/community/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
}) as RawFiles;

function render(markdown: string): string {
	const html = marked.parse(markdown, { async: false }) as string;
	return html.replace(/href="(\/[^"#?]+)\/"/g, 'href="$1"');
}

function parse(raw: string, page: string, world?: string): Doc {
	const { data, content } = matter(raw);
	return {
		title: String(data.title ?? page),
		description: String(data.description ?? ''),
		html: render(content),
		world,
		page
	};
}

export const worldDocs: Record<string, Record<string, Doc>> = {};
for (const [path, raw] of Object.entries(worldFiles)) {
	const parts = path.split('/');
	const file = parts.pop() ?? '';
	const world = parts.pop() ?? '';
	const page = file.replace(/\.md$/, '');
	if (!world || !page) continue;
	worldDocs[world] ??= {};
	worldDocs[world][page] = parse(raw, page, world);
}

export const communityDocs: Record<string, Doc> = {};
for (const [path, raw] of Object.entries(communityFiles)) {
	const page = (path.split('/').pop() ?? '').replace(/\.md$/, '');
	if (!page) continue;
	communityDocs[page] = parse(raw, page);
}

export function getWorldDoc(world: string, page: string): Doc | undefined {
	return worldDocs[world]?.[page];
}

export function getCommunityDoc(page: string): Doc | undefined {
	return communityDocs[page];
}
