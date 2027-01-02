/**
 * Draft Room gate and ChatTEP shared sign-in.
 *
 * Draft Room uses ChatTEP as its identity provider. ChatTEP handles Discord
 * OAuth and the allowed-guild check, then redirects back with a short-lived
 * signed handoff token. This Worker verifies the token once and sets a
 * host-only session cookie for urth.tep.one.
 *
 * Routes:
 *   GET  /api/draft-room/status
 *   GET  /api/draft-room/me
 *   GET  /api/draft-room/auth/login
 *   GET  /api/draft-room/auth/callback
 *   POST /api/draft-room/auth/logout
 *   POST /api/draft-room/ask
 *
 * Secrets / vars:
 *   DRAFT_ROOM_ENABLED             "true" to enable, otherwise 404
 *   DRAFT_ROOM_SSO_SECRET          shared with ChatTEP, verifies handoff tokens
 *   DRAFT_ROOM_SESSION_SECRET      HMAC key for Draft Room session cookies
 *   DRAFT_ROOM_SESSION_DAYS        optional, default 7
 *   DRAFT_ROOM_KV                  KV binding for nonces, usage and provider budgets
 *   CHATTEP_AUTH_URL               optional, default https://chat.tep.one/auth/draft-room
 */

import {
	getDraftRoomAiStatus,
	getDraftRoomUsageState,
	handleDraftRoomAsk
} from './draft-room-ask.js';

const SESSION_COOKIE = 'urth_draft_room_session';
const HANDOFF_AUDIENCE = 'urth-draft-room';
const DEFAULT_SESSION_DAYS = 7;
const DEFAULT_CHATTEP_AUTH_URL = 'https://chat.tep.one/auth/draft-room';
const DRAFT_ROOM_PATH = '/ops/draft-room';
const NONCE_TTL_SECONDS = 10 * 60;

const AUTH_ERROR_MESSAGES = {
	oauth_denied: 'Discord sign-in was cancelled.',
	oauth_state: 'Sign-in took too long. Try again.',
	oauth: 'Sign-in is not configured right now.',
	oauth_token: 'Discord sign-in could not be completed.',
	oauth_user: 'Could not read your Discord profile.',
	not_member: 'Draft Room is only available to members of the TEP Discord community.',
	member_check: 'Could not check your Discord membership. Try again.',
	draft_room_sso: 'ChatTEP could not create a Draft Room sign-in.',
	handoff_invalid: 'That sign-in link is invalid or has expired.',
	auth_unavailable: 'Draft Room sign-in is temporarily unavailable.'
};

function json(data, status = 200, extraHeaders = {}) {
	return new Response(JSON.stringify(data), {
		status,
		headers: {
			'Content-Type': 'application/json; charset=utf-8',
			'Cache-Control': 'no-store',
			'X-Content-Type-Options': 'nosniff',
			'Referrer-Policy': 'strict-origin-when-cross-origin',
			...extraHeaders
		}
	});
}

function html(body, status = 200, extraHeaders = {}) {
	return new Response(body, {
		status,
		headers: {
			'Content-Type': 'text/html; charset=utf-8',
			'Cache-Control': 'no-store',
			'X-Content-Type-Options': 'nosniff',
			'X-Frame-Options': 'DENY',
			'Referrer-Policy': 'no-referrer',
			...extraHeaders
		}
	});
}

function redirect(location, status = 302, extraHeaders = {}) {
	return new Response(null, {
		status,
		headers: {
			Location: location,
			'Cache-Control': 'no-store',
			...extraHeaders
		}
	});
}

function escapeHtml(value) {
	return String(value)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

function encodeBase64Url(bytes) {
	let binary = '';
	const chunk = 0x8000;
	for (let index = 0; index < bytes.length; index += chunk) {
		binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
	}
	return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function decodeBase64Url(value) {
	let base64 = value.replace(/-/g, '+').replace(/_/g, '/');
	while (base64.length % 4) base64 += '=';
	const binary = atob(base64);
	const bytes = new Uint8Array(binary.length);
	for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
	return bytes;
}

function encodeBase64UrlText(value) {
	return encodeBase64Url(new TextEncoder().encode(value));
}

function decodeBase64UrlText(value) {
	return new TextDecoder().decode(decodeBase64Url(value));
}

function sessionSecret(env) {
	return String(env.DRAFT_ROOM_SESSION_SECRET ?? '').trim();
}

function ssoSecret(env) {
	return String(env.DRAFT_ROOM_SSO_SECRET ?? '').trim();
}

function sessionDays(env) {
	const value = Number(env.DRAFT_ROOM_SESSION_DAYS ?? DEFAULT_SESSION_DAYS);
	return Number.isFinite(value) && value >= 1 && value <= 30 ? Math.floor(value) : DEFAULT_SESSION_DAYS;
}

function chattepAuthUrl(env) {
	const value = String(env.CHATTEP_AUTH_URL ?? '').trim();
	return value || DEFAULT_CHATTEP_AUTH_URL;
}

function sanitizeNextPath(value) {
	if (typeof value !== 'string') return '';
	const next = value.trim();
	if (!next || next.length > 512 || !next.startsWith('/') || next.startsWith('//')) return '';
	if (/[\u0000-\u001f\u007f\\]/.test(next)) return '';
	try {
		const parsed = new URL(next, 'https://urth.tep.one');
		if (parsed.origin !== 'https://urth.tep.one') return '';
		return `${parsed.pathname}${parsed.search}`;
	} catch {
		return '';
	}
}

export function draftRoomLoginUrl(env, next = '') {
	const url = new URL(chattepAuthUrl(env));
	const safeNext = sanitizeNextPath(next);
	if (safeNext) url.searchParams.set('next', safeNext);
	return url.toString();
}

function authConfigured(env) {
	return Boolean(sessionSecret(env) && ssoSecret(env) && env.DRAFT_ROOM_KV);
}

function parseCookies(request) {
	const header = request.headers.get('Cookie') ?? '';
	const result = {};
	for (const part of header.split(';')) {
		const index = part.indexOf('=');
		if (index === -1) continue;
		const name = part.slice(0, index).trim();
		const value = part.slice(index + 1).trim();
		try {
			result[name] = decodeURIComponent(value);
		} catch {
			result[name] = value;
		}
	}
	return result;
}

function cookieHeader(requestUrl, value, maxAge) {
	const secure = new URL(requestUrl).protocol === 'https:' ? '; Secure' : '';
	return `${SESSION_COOKIE}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

async function hmacKey(secret) {
	return crypto.subtle.importKey(
		'raw',
		new TextEncoder().encode(secret),
		{ name: 'HMAC', hash: 'SHA-256' },
		false,
		['sign', 'verify']
	);
}

async function hmacBase64Url(secret, value) {
	const key = await hmacKey(secret);
	const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
	return encodeBase64Url(new Uint8Array(signature));
}

async function verifyHmacBase64Url(secret, value, signature) {
	try {
		const key = await hmacKey(secret);
		return await crypto.subtle.verify(
			'HMAC',
			key,
			decodeBase64Url(signature),
			new TextEncoder().encode(value)
		);
	} catch {
		return false;
	}
}

async function createSession(env, claims) {
	const secret = sessionSecret(env);
	if (!secret) return null;
	const exp = Math.floor(Date.now() / 1000) + sessionDays(env) * 86400;
	const payload = encodeBase64UrlText(
		JSON.stringify({
			uid: claims.uid,
			username: claims.username,
			avatarUrl: claims.avatarUrl,
			exp
		})
	);
	const signature = await hmacBase64Url(secret, payload);
	return `${payload}.${signature}`;
}

export async function getDraftRoomSession(request, env) {
	const secret = sessionSecret(env);
	if (!secret) return null;
	const token = parseCookies(request)[SESSION_COOKIE];
	if (!token) return null;
	const parts = token.split('.');
	if (parts.length !== 2) return null;
	const [payload, signature] = parts;
	if (!payload || !signature) return null;
	if (!(await verifyHmacBase64Url(secret, payload, signature))) return null;
	try {
		const data = JSON.parse(decodeBase64UrlText(payload));
		if (!data || typeof data.uid !== 'string' || typeof data.username !== 'string') return null;
		if (data.avatarUrl !== null && typeof data.avatarUrl !== 'string') return null;
		if (typeof data.exp !== 'number' || data.exp <= Math.floor(Date.now() / 1000)) return null;
		return {
			uid: data.uid,
			username: data.username,
			avatarUrl: data.avatarUrl ?? null,
			exp: data.exp
		};
	} catch {
		return null;
	}
}

async function verifyHandoffToken(env, token) {
	const secret = ssoSecret(env);
	if (!secret) return null;
	const parts = String(token ?? '').split('.');
	if (parts.length !== 2) return null;
	const [payload, signature] = parts;
	if (!/^[A-Za-z0-9_-]+$/.test(payload) || !/^[A-Za-z0-9_-]+$/.test(signature)) return null;
	if (!(await verifyHmacBase64Url(secret, payload, signature))) return null;
	try {
		const data = JSON.parse(decodeBase64UrlText(payload));
		const now = Math.floor(Date.now() / 1000);
		if (!data || data.aud !== HANDOFF_AUDIENCE) return null;
		if (typeof data.uid !== 'string' || !data.uid || data.uid.length > 64) return null;
		if (typeof data.username !== 'string' || !data.username || data.username.length > 128) return null;
		if (data.avatarUrl !== null && typeof data.avatarUrl !== 'string') return null;
		if (typeof data.avatarUrl === 'string' && data.avatarUrl.length > 512) return null;
		if (typeof data.iat !== 'number' || typeof data.exp !== 'number') return null;
		if (data.iat > now + 30 || data.exp <= now) return null;
		if (data.exp - data.iat > 300) return null;
		if (typeof data.nonce !== 'string' || !/^[A-Za-z0-9_-]{16,64}$/.test(data.nonce)) return null;
		let next = '';
		if (data.next !== undefined) {
			next = sanitizeNextPath(data.next);
			if (!next) return null;
		}
		return { ...data, next };
	} catch {
		return null;
	}
}

async function consumeNonce(env, nonce) {
	const key = `draft-room:handoff:${nonce}`;
	const existing = await env.DRAFT_ROOM_KV.get(key);
	if (existing) return true;
	await env.DRAFT_ROOM_KV.put(key, '1', { expirationTtl: NONCE_TTL_SECONDS });
	return false;
}

function authErrorMessage(code) {
	return AUTH_ERROR_MESSAGES[String(code ?? '')] || 'Sign-in could not be completed. Try again.';
}

export function draftRoomAuthErrorPage(code) {
	return authErrorPage(code);
}

function authErrorPage(code) {
	const message = escapeHtml(authErrorMessage(code));
	return html(
		`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Draft Room - Sign in</title>
</head>
<body>
<main>
<h1>Draft Room</h1>
<p>${message}</p>
<p><a href="/api/draft-room/auth/login">Try signing in with ChatTEP</a></p>
</main>
</body>
</html>`,
		403
	);
}

function unavailablePage() {
	return html(
		`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Draft Room - Unavailable</title>
</head>
<body>
<main>
<h1>Draft Room</h1>
<p>Draft Room sign-in is not configured yet.</p>
</main>
</body>
</html>`,
		503
	);
}

export function draftRoomEnabled(env) {
	return String(env.DRAFT_ROOM_ENABLED ?? '') === 'true';
}

export function isDraftRoomPath(pathname) {
	return pathname.startsWith(DRAFT_ROOM_PATH) || pathname.startsWith('/api/draft-room');
}

export function draftRoomNotFound(pathname) {
	if (pathname.startsWith('/api/')) {
		return json({ ok: false, error: 'not_found', message: 'Not found.' }, 404);
	}
	return new Response('Not found', {
		status: 404,
		headers: { 'Content-Type': 'text/plain; charset=utf-8' }
	});
}

export async function draftRoomPageGate(request, env, url) {
	if (request.method !== 'GET' && request.method !== 'HEAD') {
		return new Response('Method Not Allowed', {
			status: 405,
			headers: { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' }
		});
	}
	const session = await getDraftRoomSession(request, env);
	if (session) return null;
	const authError = url.searchParams.get('auth_error');
	if (authError) return authErrorPage(authError);
	if (!authConfigured(env)) return unavailablePage();
	return redirect(chattepAuthUrl(env), 302, { 'Referrer-Policy': 'no-referrer' });
}

function authCallbackRedirect(error) {
	return redirect(`${DRAFT_ROOM_PATH}?auth_error=${encodeURIComponent(error)}`);
}

async function handleAuthCallback(request, env, url) {
	if (request.method !== 'GET') return json({ ok: false, error: 'method_not_allowed' }, 405);
	const token = url.searchParams.get('token') ?? '';
	const payload = await verifyHandoffToken(env, token);
	if (!payload) return authCallbackRedirect('handoff_invalid');
	if (!env.DRAFT_ROOM_KV) return authCallbackRedirect('auth_unavailable');
	let replay = true;
	try {
		replay = await consumeNonce(env, payload.nonce);
	} catch {
		return authCallbackRedirect('auth_unavailable');
	}
	if (replay) return authCallbackRedirect('handoff_invalid');
	const sessionToken = await createSession(env, payload);
	if (!sessionToken) return authCallbackRedirect('auth_unavailable');
	const cookie = cookieHeader(request.url, sessionToken, sessionDays(env) * 86400);
	const destination = payload.next || DRAFT_ROOM_PATH;
	return redirect(destination, 302, { 'Set-Cookie': cookie });
}

async function handleLogout(request, env, url) {
	if (request.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, 405);
	const origin = request.headers.get('Origin');
	if (origin && origin !== url.origin) {
		return json({ ok: false, error: 'bad_origin', message: 'Cross-origin request refused.' }, 403);
	}
	return json(
		{ ok: true },
		200,
		{ 'Set-Cookie': cookieHeader(request.url, '', 0) }
	);
}

async function handleMe(request, env) {
	if (request.method !== 'GET') return json({ ok: false, error: 'method_not_allowed' }, 405);
	const session = await getDraftRoomSession(request, env);
	if (!session) {
		return json({ ok: false, error: 'not_logged_in', message: 'Sign in with ChatTEP first.' }, 401);
	}
	const usage = await getDraftRoomUsageState(env, session.uid);
	return json({
		ok: true,
		user: {
			id: session.uid,
			username: session.username,
			avatarUrl: session.avatarUrl
		},
		usage,
		ai: getDraftRoomAiStatus(env)
	});
}

async function handleStatus(request, env) {
	if (request.method !== 'GET') return json({ ok: false, error: 'method_not_allowed' }, 405);
	const session = await getDraftRoomSession(request, env);
	return json({
		ok: true,
		enabled: true,
		auth: 'chattep',
		authConfigured: authConfigured(env),
		signedIn: Boolean(session),
		ai: getDraftRoomAiStatus(env)
	});
}

export async function handleDraftRoom(request, env, url) {
	const path = url.pathname;
	if (path === '/api/draft-room/status') return handleStatus(request, env);
	if (path === '/api/draft-room/me') return handleMe(request, env);
	if (path === '/api/draft-room/auth/login' && request.method === 'GET') {
		if (!authConfigured(env)) {
			return json({ ok: false, error: 'auth_unavailable', message: 'Draft Room sign-in is not configured yet.' }, 503);
		}
		const next = sanitizeNextPath(url.searchParams.get('next'));
		return redirect(draftRoomLoginUrl(env, next), 302, { 'Referrer-Policy': 'no-referrer' });
	}
	if (path === '/api/draft-room/auth/callback') return handleAuthCallback(request, env, url);
	if (path === '/api/draft-room/auth/logout') return handleLogout(request, env, url);
	if (path === '/api/draft-room/ask') {
		const session = await getDraftRoomSession(request, env);
		if (!session) {
			return json({ ok: false, error: 'not_logged_in', message: 'Sign in with ChatTEP first.' }, 401);
		}
		return handleDraftRoomAsk(request, env, url, session);
	}
	return json({ ok: false, error: 'not_found', message: 'Not found.' }, 404);
}
