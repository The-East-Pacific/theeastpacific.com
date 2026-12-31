/**
 * Urth site Worker.
 *
 * - GET /api/check?url=<TEPwiki article link or title>
 *     Fetches the current public page revision from TEPwiki and returns raw
 *     wikitext + metadata for the browser-side Snapshot Check parser.
 *     Only tep.wiki / www.tep.wiki article links are accepted.
 * - /api/courier/* — invite-gated, encrypted community archive storage
 *     handled in worker/courier.js. No plaintext is stored by the Worker.
 * - Everything else is served from the static build via the ASSETS binding.
 *
 * Public tools use no AI model. The optional LFM3 review helper is a
 * maintainer-only script under apps/urth/modal/ and is not exposed here.
 * No password gate, no request-body logging.
 */

import { handleCourier } from './courier.js';

const WIKI_HOSTS = new Set(['tep.wiki', 'www.tep.wiki']);
const WIKI_API = 'https://tep.wiki/w/api.php';
const LEGACY_TOOL_REDIRECTS = new Map([
	['/passport', '/tools/passport'],
	['/characters', '/tools/characters'],
	['/snapshot/check', '/tools/snapshot/check'],
	['/snapshot', '/tools/snapshot'],
	['/founding-office', '/tools/founding-office'],
	['/chronicle', '/tools/chronicle'],
	['/conlang-forge', '/tools/conlang-forge'],
	['/how-it-works', '/tools/how-it-works']
]);

function legacyToolRedirect(url) {
	const normalized = url.pathname.replace(/\/+$/, '') || '/';
	const target = LEGACY_TOOL_REDIRECTS.get(normalized);
	if (!target) return null;
	const destination = new URL(target, url);
	destination.search = url.search;
	return Response.redirect(destination.toString(), 301);
}
const BLOCKED_NAMESPACE =
	/^(special|file|image|media|category|user|user talk|talk|template|template talk|help|help talk|mediawiki|mediawiki talk|module|module talk|draft|draft talk|forum|forum talk):/i;

function json(data, status = 200) {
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

function parseWikiTarget(input) {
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

async function handleCheck(request, url) {
	if (request.method !== 'GET') {
		return json({ ok: false, error: 'method_not_allowed', message: 'Use GET for /api/check.' }, 405);
	}
	const target = parseWikiTarget(url.searchParams.get('url') ?? url.searchParams.get('title') ?? '');
	if (target.error) {
		return json({ ok: false, error: 'invalid_input', message: target.error }, 400);
	}

	const apiUrl = new URL(WIKI_API);
	apiUrl.search = new URLSearchParams({
		action: 'query',
		prop: 'revisions',
		rvprop: 'ids|timestamp|content',
		rvslots: 'main',
		titles: target.title,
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
		return json(
			{ ok: false, error: 'wiki_unreachable', message: 'Could not reach TEPwiki right now. Try again in a moment.' },
			502
		);
	}
	if (!upstream.ok) {
		return json(
			{
				ok: false,
				error: 'wiki_unavailable',
				message: `TEPwiki returned an error (${upstream.status}). Try again in a moment.`
			},
			502
		);
	}

	let data;
	try {
		data = await upstream.json();
	} catch {
		return json({ ok: false, error: 'bad_response', message: 'TEPwiki sent an unreadable response.' }, 502);
	}

	const page = data?.query?.pages?.[0];
	if (!page || page.missing !== undefined || !Array.isArray(page.revisions) || page.revisions.length === 0) {
		return json(
			{ ok: false, error: 'not_found', message: `No TEPwiki article found for “${target.title}”.` },
			404
		);
	}

	const revision = page.revisions[0];
	const title = page.title;
	const wikiUrl = `https://tep.wiki/wiki/${encodeURIComponent(title.replaceAll(' ', '_'))}`;
	const revisionUrl = `https://tep.wiki/index.php?${new URLSearchParams({
		title,
		oldid: String(revision.revid)
	}).toString()}`;

	return json({
		ok: true,
		title,
		pageid: page.pageid,
		revid: revision.revid,
		timestamp: revision.timestamp,
		wikitext: revision.slots?.main?.content ?? '',
		wikiUrl,
		revisionUrl
	});
}

export default {
	async fetch(request, env) {
		const url = new URL(request.url);
		if (url.pathname === '/api/check') {
			return handleCheck(request, url);
		}
		if (url.pathname === '/api/courier' || url.pathname.startsWith('/api/courier/')) {
			return handleCourier(request, env, url);
		}
		const redirect = legacyToolRedirect(url);
		if (redirect) return redirect;

		const upstream = await env.ASSETS.fetch(request);
		const response = new Response(upstream.body, upstream);
		response.headers.set('X-Content-Type-Options', 'nosniff');
		response.headers.set('X-Frame-Options', 'DENY');
		response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
		return response;
	}
};
