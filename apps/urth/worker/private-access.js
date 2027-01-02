/**
 * Whole-site access-code gate for temporary private work.
 *
 * Enabled when URTH_PRIVATE_MODE=true and URTH_PRIVATE_ACCESS_CODE is set.
 * A successful POST to /api/private/unlock sets a signed host-only cookie.
 * Draft Room still keeps its separate ChatTEP sign-in gate.
 *
 * Secrets / vars:
 *   URTH_PRIVATE_ACCESS_CODE    access code (required for this mode)
 *   URTH_PRIVATE_SESSION_SECRET optional HMAC key; falls back to DRAFT_ROOM_SESSION_SECRET
 *   URTH_PRIVATE_ACCESS_DAYS    optional cookie lifetime, default 7
 *   URTH_PRIVATE_CODE_MAX_FAILURES optional per-IP failures per 15 minutes, default 15
 */

const COOKIE_NAME = 'urth_private_access';
const DEFAULT_ACCESS_DAYS = 7;
const DEFAULT_MAX_FAILURES = 15;
const FAILURE_WINDOW_SECONDS = 15 * 60;
const encoder = new TextEncoder();

function envCode(env) {
	return String(env.URTH_PRIVATE_ACCESS_CODE ?? '').trim();
}

export function privateCodeConfigured(env) {
	return Boolean(envCode(env));
}

function sessionSecret(env) {
	return String(env.URTH_PRIVATE_SESSION_SECRET ?? env.DRAFT_ROOM_SESSION_SECRET ?? '').trim();
}

function accessDays(env) {
	const value = Number(env.URTH_PRIVATE_ACCESS_DAYS ?? DEFAULT_ACCESS_DAYS);
	return Number.isFinite(value) && value >= 1 && value <= 90 ? Math.floor(value) : DEFAULT_ACCESS_DAYS;
}

function maxFailures(env) {
	const value = Number(env.URTH_PRIVATE_CODE_MAX_FAILURES ?? DEFAULT_MAX_FAILURES);
	return Number.isFinite(value) && value >= 1 && value <= 1000 ? Math.floor(value) : DEFAULT_MAX_FAILURES;
}

function json(data, status = 200, extraHeaders = {}) {
	return new Response(JSON.stringify(data), {
		status,
		headers: {
			'Content-Type': 'application/json; charset=utf-8',
			'Cache-Control': 'no-store',
			'X-Content-Type-Options': 'nosniff',
			'Referrer-Policy': 'no-referrer',
			'X-Robots-Tag': 'noindex, nofollow',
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
			'X-Robots-Tag': 'noindex, nofollow',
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
			'Referrer-Policy': 'no-referrer',
			'X-Robots-Tag': 'noindex, nofollow',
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
	for (const byte of bytes) binary += String.fromCharCode(byte);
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
	return encodeBase64Url(encoder.encode(value));
}

function decodeBase64UrlText(value) {
	return new TextDecoder().decode(decodeBase64Url(value));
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
	return `${COOKIE_NAME}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

function sanitizeNext(value) {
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

async function sha256Bytes(value) {
	return new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
}

async function sha256Base64Url(value) {
	return encodeBase64Url(await sha256Bytes(value));
}

async function safeEqualCode(input, expected) {
	const a = await sha256Bytes(String(input ?? ''));
	const b = await sha256Bytes(String(expected ?? ''));
	let diff = 0;
	for (let index = 0; index < a.length; index += 1) diff |= a[index] ^ b[index];
	return diff === 0;
}

async function hmacKey(secret) {
	return crypto.subtle.importKey(
		'raw',
		encoder.encode(secret),
		{ name: 'HMAC', hash: 'SHA-256' },
		false,
		['sign', 'verify']
	);
}

async function signAccess(env, tag) {
	const secret = sessionSecret(env);
	if (!secret) return '';
	const exp = Math.floor(Date.now() / 1000) + accessDays(env) * 86400;
	const body = encodeBase64UrlText(JSON.stringify({ p: 'urth-private', c: tag, exp }));
	const key = await hmacKey(secret);
	const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(body));
	return `${body}.${encodeBase64Url(new Uint8Array(signature))}`;
}

async function verifyAccessCookie(request, env) {
	const secret = sessionSecret(env);
	if (!secret) return false;
	const token = parseCookies(request)[COOKIE_NAME];
	if (!token) return false;
	const parts = token.split('.');
	if (parts.length !== 2) return false;
	const [body, signature] = parts;
	try {
		const key = await hmacKey(secret);
		const valid = await crypto.subtle.verify(
			'HMAC',
			key,
			decodeBase64Url(signature),
			encoder.encode(body)
		);
		if (!valid) return false;
		const data = JSON.parse(decodeBase64UrlText(body));
		if (!data || data.p !== 'urth-private') return false;
		if (typeof data.exp !== 'number' || data.exp <= Math.floor(Date.now() / 1000)) return false;
		const currentTag = await sha256Base64Url(envCode(env));
		return typeof data.c === 'string' && (await safeEqualCode(data.c, currentTag));
	} catch {
		return false;
	}
}

export async function hasPrivateAccess(request, env) {
	return verifyAccessCookie(request, env);
}

function failureKey(ipHash) {
	return `urth-private:code-fails:${ipHash}`;
}

async function ipHashFor(request) {
	const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
	return sha256Base64Url(ip);
}

async function failureCount(env, ipHash) {
	const kv = env?.DRAFT_ROOM_KV;
	if (!kv) return 0;
	try {
		const raw = await kv.get(failureKey(ipHash));
		const value = Number(raw ?? 0);
		return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
	} catch {
		return 0;
	}
}

async function recordFailure(env, ipHash) {
	const kv = env?.DRAFT_ROOM_KV;
	if (!kv) return;
	try {
		const next = (await failureCount(env, ipHash)) + 1;
		await kv.put(failureKey(ipHash), String(next), {
			expirationTtl: FAILURE_WINDOW_SECONDS
		});
	} catch {
		// Rate limiting is best effort.
	}
}

async function clearFailures(env, ipHash) {
	const kv = env?.DRAFT_ROOM_KV;
	if (!kv) return;
	try {
		await kv.delete(failureKey(ipHash));
	} catch {
		// Ignore KV errors.
	}
}

function codePage(next, error = '') {
	const errorBlock = error ? `<p class="error" role="alert">${escapeHtml(error)}</p>` : '';
	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Urth - Private</title>
<style>
:root { color-scheme: light; }
* { box-sizing: border-box; }
body { margin: 0; background: #f6f2e9; color: #1f2a24; font-family: Georgia, "Times New Roman", serif; }
main { width: min(92vw, 420px); margin: 14vh auto 0; padding: 26px 24px 22px; border: 1px solid #c9c1b2; border-top: 2px solid #1f2a24; background: #fff; }
.small { margin: 0 0 8px; color: #6f6a60; font-family: system-ui, sans-serif; font-size: 10px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }
h1 { margin: 0 0 8px; font-size: 30px; line-height: 1.05; }
p { margin: 0 0 16px; color: #5f5a50; font-size: 13px; line-height: 1.55; }
label { display: block; margin-bottom: 5px; color: #6f6a60; font-family: system-ui, sans-serif; font-size: 10px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; }
input[type=password] { width: 100%; min-height: 40px; padding: 0 11px; border: 1px solid #c9c1b2; border-radius: 2px; background: #fff; color: #1f2a24; font: inherit; font-size: 15px; }
input[type=password]:focus { outline: 2px solid #1a6f34; outline-offset: 1px; }
button { margin-top: 10px; padding: 8px 16px; border: 1px solid #1a6f34; border-radius: 2px; background: #1a6f34; color: #fff; font: inherit; font-family: system-ui, sans-serif; font-size: 12px; font-weight: 700; cursor: pointer; }
.error { margin-bottom: 14px; color: #8a1f1f; font-family: system-ui, sans-serif; font-size: 12px; }
</style>
</head>
<body>
<main>
<p class="small">Private work area</p>
<h1>Urth</h1>
<p>Enter the access code to continue.</p>
${errorBlock}
<form method="post" action="/api/private/unlock">
<input type="hidden" name="next" value="${escapeHtml(next)}">
<label for="private-code">Access code</label>
<input id="private-code" name="code" type="password" autocomplete="off" required autofocus>
<button type="submit">Unlock</button>
</form>
</main>
</body>
</html>`;
}

export function privateGateResponse(request, env, url) {
	if (url.pathname.startsWith('/api/')) {
		return json(
			{
				ok: false,
				error: 'private_access_required',
				message: 'Enter the Urth access code to continue.'
			},
			401
		);
	}
	if (request.method !== 'GET' && request.method !== 'HEAD') {
		return new Response('Unauthorized', {
			status: 401,
			headers: {
				'Cache-Control': 'no-store',
				'X-Robots-Tag': 'noindex, nofollow',
				'Content-Type': 'text/plain; charset=utf-8'
			}
		});
	}
	const next = sanitizeNext(`${url.pathname}${url.search}`) || '/';
	return html(codePage(next));
}

export async function handlePrivateUnlock(request, env, url) {
	if (request.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, 405);
	const contentType = request.headers.get('Content-Type') ?? '';
	const wantsJson = contentType.includes('application/json');
	const raw = await request.text().catch(() => '');
	if (raw.length > 8192) {
		return wantsJson
			? json({ ok: false, error: 'payload_too_large' }, 413)
			: html(codePage('/', 'Request is too large.'), 413);
	}
	let code = '';
	let next = '/';
	if (wantsJson) {
		try {
			const body = JSON.parse(raw);
			code = typeof body?.code === 'string' ? body.code : '';
			next = sanitizeNext(body?.next) || '/';
		} catch {
			return json({ ok: false, error: 'bad_request' }, 400);
		}
	} else {
		const params = new URLSearchParams(raw);
		code = params.get('code') ?? '';
		next = sanitizeNext(params.get('next')) || '/';
	}
	const ipHash = await ipHashFor(request);
	if ((await failureCount(env, ipHash)) >= maxFailures(env)) {
		return wantsJson
			? json({ ok: false, error: 'too_many_attempts' }, 429)
			: html(codePage(next, 'Too many attempts. Try again later.'), 429);
	}
	if (!code || code.length > 256 || !(await safeEqualCode(code, envCode(env)))) {
		await recordFailure(env, ipHash);
		return wantsJson
			? json({ ok: false, error: 'invalid_code' }, 401)
			: html(codePage(next, 'That access code is not valid.'), 401);
	}
	await clearFailures(env, ipHash);
	const tag = await sha256Base64Url(envCode(env));
	const token = await signAccess(env, tag);
	if (!token) {
		return wantsJson
			? json({ ok: false, error: 'private_access_unavailable' }, 503)
			: html(codePage(next, 'Private access is not configured yet.'), 503);
	}
	const cookie = cookieHeader(request.url, token, accessDays(env) * 86400);
	if (wantsJson) return json({ ok: true }, 200, { 'Set-Cookie': cookie });
	return redirect(next, 302, { 'Set-Cookie': cookie });
}
