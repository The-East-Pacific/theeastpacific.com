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
 * - /ops/draft-room + /api/draft-room/* — Draft Room using ChatTEP sign-in
 *     (see draft-room.js). Returns 404 unless DRAFT_ROOM_ENABLED=true.
 * - Everything else is served from the static build via the ASSETS binding.
 * - Setting URTH_PRIVATE_MODE=true gates the entire site (pages, APIs, assets).
 *     If URTH_PRIVATE_ACCESS_CODE is set, visitors must enter that code; otherwise
 *     the gate uses the ChatTEP session (with optional URTH_PRIVATE_ALLOWED_IDS).
 *
 * No request-body logging.
 */

import { handleCourier } from './courier.js';
import { handleAi } from './ai.js';
import {
	draftRoomAuthErrorPage,
	draftRoomEnabled,
	draftRoomLoginUrl,
	draftRoomNotFound,
	draftRoomPageGate,
	getDraftRoomSession,
	handleDraftRoom,
	isDraftRoomPath
} from './draft-room.js';
import {
	handlePrivateUnlock,
	hasPrivateAccess,
	privateCodeConfigured,
	privateGateResponse
} from './private-access.js';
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

function legacyToolRedirect(url) {
	const normalized = url.pathname.replace(/\/+$/, '') || '/';
	const target = LEGACY_TOOL_REDIRECTS.get(normalized);
	if (!target) return null;
	const destination = new URL(target, url);
	destination.search = url.search;
	return Response.redirect(destination.toString(), 301);
}

function privateModeEnabled(env) {
	return String(env.URTH_PRIVATE_MODE ?? '') === 'true';
}

function privateAllowedIds(env) {
	return String(env.URTH_PRIVATE_ALLOWED_IDS ?? '')
		.split(/[\s,]+/)
		.map((id) => id.trim())
		.filter((id) => /^\d+$/.test(id));
}

function privateRedirect(url) {
	return new Response(null, {
		status: 302,
		headers: {
			Location: url,
			'Cache-Control': 'no-store',
			'Referrer-Policy': 'no-referrer',
			'X-Robots-Tag': 'noindex, nofollow'
		}
	});
}

function privateForbiddenResponse(pathname) {
	if (pathname.startsWith('/api/')) {
		return json(
			{ ok: false, error: 'forbidden', message: 'Urth is private while it is being updated.' },
			403
		);
	}
	return new Response(
		`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Urth - Private</title>
</head>
<body>
<main>
<h1>Urth is private while it is being updated.</h1>
<p>This site is limited to approved maintainers.</p>
</main>
</body>
</html>`,
		{
			status: 403,
			headers: {
				'Content-Type': 'text/html; charset=utf-8',
				'Cache-Control': 'no-store',
				'X-Robots-Tag': 'noindex, nofollow',
				'X-Content-Type-Options': 'nosniff',
				'X-Frame-Options': 'DENY',
				'Referrer-Policy': 'no-referrer'
			}
		}
	);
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
		const privateMode = privateModeEnabled(env);
		if (privateMode) {
			if (privateCodeConfigured(env)) {
				if (url.pathname === '/api/private/unlock') {
					return handlePrivateUnlock(request, env, url);
				}
				if (!(await hasPrivateAccess(request, env))) {
					return privateGateResponse(request, env, url);
				}
			} else {
				const authBypass =
					url.pathname === '/api/draft-room/auth/callback' ||
					url.pathname === '/api/draft-room/auth/login';
				if (!authBypass) {
					const session = await getDraftRoomSession(request, env);
					if (!session) {
						if (url.pathname.startsWith('/api/')) {
							return json(
								{ ok: false, error: 'not_logged_in', message: 'Sign in to access Urth.' },
								401
							);
						}
						const authError = url.searchParams.get('auth_error');
						if (authError) return draftRoomAuthErrorPage(authError);
						if (request.method === 'GET' || request.method === 'HEAD') {
							return privateRedirect(draftRoomLoginUrl(env, `${url.pathname}${url.search}`));
						}
						return new Response('Unauthorized', {
							status: 401,
							headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' }
						});
					}
					const allowed = privateAllowedIds(env);
					if (allowed.length > 0 && !allowed.includes(session.uid)) {
						return privateForbiddenResponse(url.pathname);
					}
				}
			}
		}
		if (url.pathname === '/api/check') {
			return handleCheck(request, url);
		}
		if (url.pathname === '/api/ai' || url.pathname.startsWith('/api/ai/')) {
			return handleAi(request, env, url);
		}
		if (isDraftRoomPath(url.pathname)) {
			if (!draftRoomEnabled(env)) return draftRoomNotFound(url.pathname);
			if (url.pathname.startsWith('/api/draft-room')) {
				return handleDraftRoom(request, env, url);
			}
			const blocked = await draftRoomPageGate(request, env, url);
			if (blocked) return blocked;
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
		if (privateMode) response.headers.set('X-Robots-Tag', 'noindex, nofollow');
		return response;
	}
};
