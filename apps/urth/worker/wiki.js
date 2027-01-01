/**
 * Shared public TEPwiki helpers for the Urth Worker.
 * Only tep.wiki article links and titles are accepted; nothing is stored.
 */

const WIKI_HOSTS = new Set(['tep.wiki', 'www.tep.wiki']);
export const WIKI_API = 'https://tep.wiki/w/api.php';

const BLOCKED_NAMESPACE =
	/^(special|file|image|media|category|user|user talk|talk|template|template talk|help|help talk|mediawiki|mediawiki talk|module|module talk|draft|draft talk|forum|forum talk):/i;

export function json(data, status = 200) {
	return new Response(JSON.stringify(data), {
		status,
		headers: {
			'Content-Type': 'application/json; charset=utf-8',
			'Cache-Control': 'no-store',
			'X-Content-Type-Options': 'nosniff',
			'Referrer-Policy': 'strict-origin-when-cross-origin'
		}
	});
}

export function parseWikiTarget(input) {
	if (!input || typeof input !== 'string' || !input.trim()) {
		return { error: 'Paste a TEPwiki article link.' };
	}
	const raw = input.trim();
	if (raw.length > 600) return { error: 'That link is too long.' };

	let title = raw;
	const looksLikeLink = /^https?:\/\//i.test(raw) || /^(www\.)?tep\.wiki\//i.test(raw);

	if (looksLikeLink) {
		let parsed;
		try {
			parsed = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
		} catch {
			return { error: 'That does not look like a valid link.' };
		}
		if (!WIKI_HOSTS.has(parsed.hostname.toLowerCase())) {
			return { error: 'Only TEPwiki links (tep.wiki) are supported.' };
		}
		const match = parsed.pathname.match(/^\/wiki\/(.+)$/);
		if (match) {
			try {
				title = decodeURIComponent(match[1]);
			} catch {
				return { error: 'The page title in that link could not be read.' };
			}
		} else if (/^\/w\/index\.php$/i.test(parsed.pathname) && parsed.searchParams.get('title')) {
			title = parsed.searchParams.get('title');
		} else {
			return { error: 'Use an article link like https://tep.wiki/wiki/Free_Pax_States.' };
		}
	}

	title = title.replaceAll('_', ' ').replace(/\s+/g, ' ').trim();
	if (!title) return { error: 'Paste a TEPwiki article link.' };
	if (title.length > 200) return { error: 'That page title is too long.' };
	if (BLOCKED_NAMESPACE.test(title)) {
		return { error: 'Only article pages can be checked (not talk, user, file, template or special pages).' };
	}
	if (/[<>\[\]{}|#]/.test(title)) {
		return { error: 'That page title contains characters that cannot be checked.' };
	}
	return { title };
}

/**
 * Fetch the current public revision for one article title.
 * Returns { ok: true, page } or { ok: false, status, error, message }.
 */
export async function fetchWikiPage(title) {
	const apiUrl = new URL(WIKI_API);
	apiUrl.search = new URLSearchParams({
		action: 'query',
		prop: 'revisions',
		rvprop: 'ids|timestamp|content',
		rvslots: 'main',
		titles: title,
		format: 'json',
		formatversion: '2',
		redirects: '1'
	}).toString();

	let upstream;
	try {
		upstream = await fetch(apiUrl.toString(), {
			headers: { 'User-Agent': 'UrthSnapshotCheck/1.0 (TEP community wiki checker)' },
			signal: AbortSignal.timeout(15000)
		});
	} catch {
		return {
			ok: false,
			status: 502,
			error: 'wiki_unreachable',
			message: 'Could not reach TEPwiki right now. Try again in a moment.'
		};
	}
	if (!upstream.ok) {
		return {
			ok: false,
			status: 502,
			error: 'wiki_unavailable',
			message: `TEPwiki returned an error (${upstream.status}). Try again in a moment.`
		};
	}

	let data;
	try {
		data = await upstream.json();
	} catch {
		return {
			ok: false,
			status: 502,
			error: 'bad_response',
			message: 'TEPwiki sent an unreadable response.'
		};
	}

	const page = data?.query?.pages?.[0];
	if (!page || page.missing !== undefined || !Array.isArray(page.revisions) || page.revisions.length === 0) {
		return {
			ok: false,
			status: 404,
			error: 'not_found',
			message: `No TEPwiki article found for “${title}”.`
		};
	}

	const revision = page.revisions[0];
	const canonical = page.title;
	const wikiUrl = `https://tep.wiki/wiki/${encodeURIComponent(canonical.replaceAll(' ', '_'))}`;
	const revisionUrl = `https://tep.wiki/index.php?${new URLSearchParams({
		title: canonical,
		oldid: String(revision.revid)
	}).toString()}`;

	return {
		ok: true,
		page: {
			title: canonical,
			pageid: page.pageid,
			revid: revision.revid,
			timestamp: revision.timestamp,
			wikitext: revision.slots?.main?.content ?? '',
			wikiUrl,
			revisionUrl
		}
	};
}
