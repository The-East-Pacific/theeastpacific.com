/**
 * Urth site Worker.
 *
 * - GET /api/check?url=<TEPwiki article link or title>
 *     Fetches the current public page revision from TEPwiki and returns raw
 *     wikitext + metadata for the browser-side Snapshot Check parser.
 *     Only tep.wiki / www.tep.wiki article links are accepted.
 * - /api/ai/* — optional fixed-task AI helpers (see ai.js). Disabled unless
 *     Modal LFM3 URL + proxy token secrets are configured. No arbitrary
 *     prompts, no chat, no request-body logging, no stored outputs.
 * - /api/courier/* — invite-gated, encrypted community archive storage
 *     handled in worker/courier.js. No plaintext is stored by the Worker.
 * - Everything else is served from the static build via the ASSETS binding.
 *
 * No password gate and no request-body logging.
 */

import { handleCourier } from './courier.js';
import { handleAi } from './ai.js';
import { json, parseWikiTarget, fetchWikiPage } from './wiki.js';

const LEGACY_TOOL_REDIRECTS = new Map([
	['/passport', '/tools/passport'],
	['/characters', '/tools/characters'],
	['/snapshot/check', '/tools/snapshot/check'],
	['/snapshot', '/tools/snapshot'],
	['/founding-office', '/tools/founding-office'],
	['/neighbors', '/tools/neighbors'],
	['/chronicle', '/tools/chronicle'],
	['/conlang-forge', '/tools/conlang-forge'],
	['/how-it-works', '/tools/how-it-works']
]);

function isDraftRoomPath(pathname) {
	return pathname.startsWith('/ops/draft-room') || pathname.startsWith('/api/draft-room');
}

function draftRoomBlocked(request, env, url) {
	if (!isDraftRoomPath(url.pathname)) return false;
	// Keep hidden until a maintainer explicitly enables it after configuring
	// Cloudflare Access on both the page and API paths.
	if (String(env.DRAFT_ROOM_ENABLED ?? '') !== 'true') return true;
	if (String(env.DRAFT_ROOM_ACCESS_REQUIRED ?? 'true') === 'false') return false;
	return !(request.headers.get('Cf-Access-Jwt-Assertion') ?? '').trim();
}

function legacyToolRedirect(url) {
	const normalized = url.pathname.replace(/\/+$/, '') || '/';
	const target = LEGACY_TOOL_REDIRECTS.get(normalized);
	if (!target) return null;
	const destination = new URL(target, url);
	destination.search = url.search;
	return Response.redirect(destination.toString(), 301);
}

async function handleCheck(request, url) {
	if (request.method !== 'GET') {
		return json({ ok: false, error: 'method_not_allowed', message: 'Use GET for /api/check.' }, 405);
	}
	const target = parseWikiTarget(url.searchParams.get('url') ?? url.searchParams.get('title') ?? '');
	if (target.error) {
		return json({ ok: false, error: 'invalid_input', message: target.error }, 400);
	}
	const result = await fetchWikiPage(target.title);
	if (!result.ok) {
		return json(
			{ ok: false, error: result.error, message: result.message },
			result.status ?? 502
		);
	}
	return json({ ok: true, ...result.page });
}

export default {
	async fetch(request, env) {
		const url = new URL(request.url);
		if (url.pathname === '/api/check') {
			return handleCheck(request, url);
		}
		if (url.pathname === '/api/ai' || url.pathname.startsWith('/api/ai/')) {
			return handleAi(request, env, url);
		}
		if (draftRoomBlocked(request, env, url)) {
			if (url.pathname.startsWith('/api/')) {
				return json({ ok: false, error: 'not_found', message: 'Not found.' }, 404);
			}
			return new Response('Not found', {
				status: 404,
				headers: { 'Content-Type': 'text/plain; charset=utf-8' }
			});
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
