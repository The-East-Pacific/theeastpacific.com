import matter from 'gray-matter';

export interface BlogPost {
	slug: string;
	title: string;
	date: string;
	author: string;
	excerpt: string;
	category: string;
	body: string;
	discourseUrl: string;
	replies: number;
}

const files = import.meta.glob('../content/blog/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
}) as Record<string, string>;

function cleanBody(raw: string): string {
	return raw
		.replace(/^\s*<h1[\s\S]*?<\/h1>/i, '')
		.replace(/href="(\/[^"#?]+)\/"/g, 'href="$1"')
		.trim();
}

export const posts: BlogPost[] = Object.entries(files)
	.map(([path, raw]) => {
		const { data, content } = matter(raw);
		const slug = (path.split('/').pop() ?? '').replace(/\.md$/, '');
		return {
			slug,
			title: String(data.title ?? 'Untitled'),
			date: String(data.date ?? ''),
			author: String(data.author ?? 'TEP'),
			excerpt: String(data.excerpt ?? '').replace(/\s+/g, ' ').trim(),
			category: String(data.category ?? 'Announcements'),
			body: cleanBody(content),
			discourseUrl: String(data.discourseUrl ?? ''),
			replies: Number(data.replies ?? 0)
		};
	})
	.filter((post) => post.slug)
	.sort((a, b) => (a.date < b.date ? 1 : -1));

export const categories = Array.from(new Set(posts.map((post) => post.category)));

export function getPost(slug: string): BlogPost | undefined {
	return posts.find((post) => post.slug === slug);
}

export function formatDate(value: string): string {
	if (!value) return '';
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return value;
	return date.toLocaleDateString('en-US', {
		year: 'numeric',
		month: 'long',
		day: 'numeric'
	});
}
