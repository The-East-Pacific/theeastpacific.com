import { posts } from '../../lib/content';

export const prerender = true;

const BASE = 'https://theeastpacific.com';

function escapeXml(value: string) {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

function urlEntry(loc: string, lastmod?: string) {
	const lm = lastmod ? `\n\t\t<lastmod>${escapeXml(lastmod)}</lastmod>` : '';
	return `\t<url>\n\t\t<loc>${escapeXml(loc)}</loc>${lm}\n\t</url>`;
}

export function GET() {
	const latest = posts[0]?.date;
	const entries = [
		urlEntry(`${BASE}/`, latest),
		urlEntry(`${BASE}/blog`, latest),
		urlEntry(`${BASE}/about`),
		...posts.map((post) => urlEntry(`${BASE}/blog/${post.slug}`, post.date))
	];
	const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;
	return new Response(body, {
		headers: { 'Content-Type': 'application/xml; charset=utf-8' }
	});
}
