import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FEED_URL = 'https://forum.theeastpacific.com/latest.rss';
const OUT_FILE = fileURLToPath(new URL('../src/data/latest-topics.json', import.meta.url));
const MAX_ITEMS = 10;

function extractTag(xml, tag) {
	const m = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
	return m ? m[1].trim() : null;
}

function stripCdata(value) {
	if (!value) return '';
	return value.replace(/^<!\[CDATA\[/, '').replace(/\]\]>$/, '').trim();
}

function decodeEntities(value) {
	if (!value) return '';
	return value
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'")
		.replace(/&apos;/g, "'")
		.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(parseInt(n, 10)))
		.replace(/&amp;/g, '&');
}

function parseRss(xml) {
	const items = [];
	const re = /<item>([\s\S]*?)<\/item>/g;
	let m;
	while ((m = re.exec(xml)) !== null && items.length < MAX_ITEMS) {
		const block = m[1];
		const title = decodeEntities(stripCdata(extractTag(block, 'title')));
		const link = decodeEntities(stripCdata(extractTag(block, 'link')));
		const creator = decodeEntities(stripCdata(extractTag(block, 'dc:creator')));
		const pubDate = stripCdata(extractTag(block, 'pubDate'));
		if (!title || !link) continue;

		let date = '';
		if (pubDate) {
			const d = new Date(pubDate);
			if (!Number.isNaN(d.getTime())) date = d.toISOString().slice(0, 10);
		}
		items.push({ title, url: link, author: creator || 'Unknown', date });
	}
	return items;
}

async function main() {
	console.log(`Fetching ${FEED_URL}`);
	const res = await fetch(FEED_URL, {
		headers: { 'User-Agent': 'TEP-News-ForumFeed/1.0' }
	});
	if (!res.ok) throw new Error(`HTTP ${res.status}`);
	const xml = await res.text();
	const items = parseRss(xml);
	if (items.length === 0) throw new Error('No items found in RSS feed');

	await fs.mkdir(path.dirname(OUT_FILE), { recursive: true });
	await fs.writeFile(
		OUT_FILE,
		`${JSON.stringify({ updated: new Date().toISOString(), source: FEED_URL, items }, null, 2)}\n`,
		'utf8'
	);
	console.log(`Wrote ${items.length} topics to ${OUT_FILE}`);
}

main().catch((err) => {
	console.error(`Failed to fetch forum topics: ${err.message}`);
	process.exit(1);
});
