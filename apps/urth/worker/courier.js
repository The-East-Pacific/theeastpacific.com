/**
 * Urth Courier — community-account encrypted archive storage.
 *
 * Members verify with a maintainer invite code, which sets a signed HttpOnly
 * session cookie. Verified members can save/read encrypted folios in a
 * community GitHub repository. The Worker holds the GitHub token and the
 * invite-code hashes; it never sees the Waybill master key or plaintext.
 *
 * Routes (same origin as the site):
 *   GET  /api/courier/status
 *   POST /api/courier/auth           { code }
 *   POST /api/courier/logout
 *   GET  /api/courier/archive/:slot  (verified, X-Urth-Auth)
 *   PUT  /api/courier/archive/:slot  (verified, X-Urth-Auth, JSON envelope)
 *   DELETE /api/courier/archive/:slot (verified, X-Urth-Auth)
 *
 * Secrets / vars:
 *   COURIER_INVITE_HASHES   comma-separated SHA-256 hex hashes of invite codes
 *   COURIER_SESSION_SECRET  HMAC key for signed session cookies
 *   COURIER_GITHUB_REPO     owner/name of the private archive repo
 *   COURIER_GITHUB_TOKEN    fine-grained token: Contents read/write on that repo
 *   COURIER_GITHUB_BRANCH   optional, default main
 *   COURIER_SESSION_DAYS    optional, default 30
 *   COURIER_MAX_BYTES       optional, default 400000
 */

const COOKIE_NAME = 'urth_courier';
const SLOT_PATTERN = /^[A-Za-z0-9_-]{43}$/;
const AUTH_PATTERN = /^[A-Za-z0-9_-]{43}$/;
const IV_PATTERN = /^[A-Za-z0-9_-]{16}$/;
const CIPHERTEXT_PATTERN = /^[A-Za-z0-9_-]{20,}$/;
const GITHUB_API = 'https://api.github.com';
const DEFAULT_MAX_BYTES = 400_000;
const DEFAULT_SESSION_DAYS = 30;
const GITHUB_TIMEOUT_MS = 15_000;

const inviteFailures = new Map();
const writeBuckets = new Map();

class CourierError extends Error {
	constructor(message, status = 400, code = 'bad_request') {
		super(message);
		this.status = status;
		this.code = code;
	}
}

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

function encodeBase64Utf8(value) {
	const bytes = new TextEncoder().encode(value);
	let binary = '';
	const chunk = 0x8000;
	for (let index = 0; index < bytes.length; index += chunk) {
		binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
	}
	return btoa(binary);
}

function decodeBase64Utf8(value) {
	const binary = atob(value.replace(/\s+/g, ''));
	const bytes = new Uint8Array(binary.length);
	for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
	return new TextDecoder().decode(bytes);
}

function encodeBase64UrlText(value) {
	return encodeBase64Url(new TextEncoder().encode(value));
}

function decodeBase64UrlText(value) {
	return new TextDecoder().decode(decodeBase64Url(value));
}

function toHex(bytes) {
	return [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function sha256Hex(value) {
	const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
	return toHex(new Uint8Array(digest));
}

async function sha256Base64Url(value) {
	const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
	return encodeBase64Url(new Uint8Array(digest));
}

async function hmacBase64Url(secret, value) {
	const key = await crypto.subtle.importKey(
		'raw',
		new TextEncoder().encode(secret),
		{ name: 'HMAC', hash: 'SHA-256' },
		false,
		['sign']
	);
	const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
	return encodeBase64Url(new Uint8Array(signature));
}

function safeEqual(a, b) {
	if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
	let diff = 0;
	for (let index = 0; index < a.length; index += 1) diff |= a.charCodeAt(index) ^ b.charCodeAt(index);
	return diff === 0;
}

function normalizeInviteCode(value) {
	return String(value ?? '')
		.trim()
		.toUpperCase()
		.replace(/[\s-]+/g, '');
}

function inviteHashes(env) {
	return String(env.COURIER_INVITE_HASHES ?? '')
		.split(/[\s,]+/)
		.map((item) => item.trim().toLowerCase())
		.filter((item) => /^[a-f0-9]{64}$/.test(item));
}

function sessionSecret(env) {
	return String(env.COURIER_SESSION_SECRET ?? '').trim();
}

function sessionDays(env) {
	const value = Number(env.COURIER_SESSION_DAYS ?? DEFAULT_SESSION_DAYS);
	return Number.isFinite(value) && value >= 1 && value <= 365 ? Math.floor(value) : DEFAULT_SESSION_DAYS;
}

function maxBytes(env) {
	const value = Number(env.COURIER_MAX_BYTES ?? DEFAULT_MAX_BYTES);
	return Number.isFinite(value) && value >= 1024 && value <= 900_000 ? Math.floor(value) : DEFAULT_MAX_BYTES;
}

function githubConfig(env) {
	const repo = String(env.COURIER_GITHUB_REPO ?? '').trim();
	const [owner, name] = repo.split('/');
	const token = String(env.COURIER_GITHUB_TOKEN ?? '').trim();
	const branch = String(env.COURIER_GITHUB_BRANCH ?? 'main').trim() || 'main';
	const validParts =
		/^[A-Za-z0-9_.-]+$/.test(owner ?? '') &&
		/^[A-Za-z0-9_.-]+$/.test(name ?? '') &&
		/^[A-Za-z0-9_.\\/-]+$/.test(branch);
	return {
		owner: validParts ? owner : '',
		name: validParts ? name : '',
		branch: validParts ? branch : 'main',
		token,
		ready: Boolean(validParts && token)
	};
}

function parseCookies(request) {
	const header = request.headers.get('Cookie') ?? '';
	const result = {};
	for (const part of header.split(';')) {
		const index = part.indexOf('=');
		if (index === -1) continue;
		result[part.slice(0, index).trim()] = part.slice(index + 1).trim();
	}
	return result;
}

function cookieHeader(requestUrl, value, maxAge) {
	const secure = new URL(requestUrl).protocol === 'https:' ? '; Secure' : '';
	return `${COOKIE_NAME}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

async function createSession(env, hash) {
	const exp = Math.floor(Date.now() / 1000) + sessionDays(env) * 86400;
	const payload = encodeBase64UrlText(JSON.stringify({ k: hash, exp }));
	const signature = await hmacBase64Url(sessionSecret(env), payload);
	return { token: `${payload}.${signature}`, expiresAt: exp };
}

async function verifySession(request, env) {
	const secret = sessionSecret(env);
	if (!secret) return null;
	const token = parseCookies(request)[COOKIE_NAME];
	if (!token) return null;
	const [payload, signature] = token.split('.');
	if (!payload || !signature) return null;
	const expected = await hmacBase64Url(secret, payload);
	if (!safeEqual(signature, expected)) return null;
	try {
		const data = JSON.parse(decodeBase64UrlText(payload));
		if (!data || typeof data.k !== 'string' || typeof data.exp !== 'number') return null;
		if (data.exp <= Math.floor(Date.now() / 1000)) return null;
		if (!inviteHashes(env).includes(data.k)) return null;
		return data;
	} catch {
		return null;
	}
}

function requireSameOrigin(request, url) {
	const origin = request.headers.get('Origin');
	if (origin !== url.origin) throw new CourierError('Cross-origin request refused.', 403, 'bad_origin');
}

function clientIp(request) {
	return request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || 'unknown';
}

function inviteRateLimited(ip) {
	const now = Date.now();
	const entry = inviteFailures.get(ip);
	if (!entry || entry.resetAt <= now) return false;
	return entry.count >= 8;
}

function recordInviteFailure(ip) {
	const now = Date.now();
	const entry = inviteFailures.get(ip);
	if (!entry || entry.resetAt <= now) {
		inviteFailures.set(ip, { count: 1, resetAt: now + 10 * 60 * 1000 });
	} else {
		entry.count += 1;
	}
	if (inviteFailures.size > 5000) {
		for (const [key, value] of inviteFailures) {
			if (value.resetAt <= now) inviteFailures.delete(key);
		}
	}
}

function allowWrite(session) {
	const key = session.k.slice(0, 16);
	const now = Date.now();
	const bucket = writeBuckets.get(key);
	if (!bucket || bucket.resetAt <= now) {
		writeBuckets.set(key, { count: 1, resetAt: now + 60_000 });
		return true;
	}
	if (bucket.count >= 60) return false;
	bucket.count += 1;
	if (writeBuckets.size > 5000) {
		for (const [entryKey, value] of writeBuckets) {
			if (value.resetAt <= now) writeBuckets.delete(entryKey);
		}
	}
	return true;
}

async function readJson(request, limit) {
	const declared = Number(request.headers.get('Content-Length') ?? 0);
	if (Number.isFinite(declared) && declared > limit) {
		throw new CourierError('Request body is too large.', 413, 'too_large');
	}
	const text = await request.text();
	if (new TextEncoder().encode(text).byteLength > limit) {
		throw new CourierError('Request body is too large.', 413, 'too_large');
	}
	try {
		const parsed = JSON.parse(text);
		if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not object');
		return parsed;
	} catch {
		throw new CourierError('Request body must be a JSON object.', 400, 'bad_json');
	}
}

function validateEnvelope(value, limit) {
	if (!value || typeof value !== 'object' || Array.isArray(value)) {
		throw new CourierError('Missing encrypted envelope.', 400, 'bad_envelope');
	}
	const keys = Object.keys(value).sort();
	const expected = ['algorithm', 'ciphertext', 'format', 'iv', 'version'];
	if (keys.length !== expected.length || keys.some((key, index) => key !== expected[index])) {
		throw new CourierError('Encrypted envelope has unexpected fields.', 400, 'bad_envelope');
	}
	if (
		value.format !== 'urth-courier' ||
		value.version !== 2 ||
		value.algorithm !== 'AES-GCM' ||
		typeof value.iv !== 'string' ||
		!IV_PATTERN.test(value.iv) ||
		typeof value.ciphertext !== 'string' ||
		!CIPHERTEXT_PATTERN.test(value.ciphertext)
	) {
		throw new CourierError('Encrypted envelope is not valid.', 400, 'bad_envelope');
	}
	const normalized = JSON.stringify({
		format: 'urth-courier',
		version: 2,
		algorithm: 'AES-GCM',
		iv: value.iv,
		ciphertext: value.ciphertext
	});
	if (new TextEncoder().encode(normalized).byteLength > limit) {
		throw new CourierError('Archive is too large for community saving. Download a folio file instead.', 413, 'too_large');
	}
	return normalized;
}

async function githubRequest(env, config, path, init = {}) {
	const url = `${GITHUB_API}/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.name)}${path}`;
	const headers = {
		Accept: 'application/vnd.github+json',
		Authorization: `Bearer ${config.token}`,
		'X-GitHub-Api-Version': '2022-11-28',
		'User-Agent': 'UrthCourier/1.0'
	};
	if (init.body) headers['Content-Type'] = 'application/json';
	let response;
	try {
		response = await fetch(url, {
			...init,
			headers,
			signal: AbortSignal.timeout(GITHUB_TIMEOUT_MS)
		});
	} catch {
		throw new CourierError('The community archive could not be reached. Try again shortly.', 502, 'archive_unreachable');
	}
	return response;
}

async function readArchiveFile(env, config, slot) {
	const path = `/contents/folios/${slot}.json?ref=${encodeURIComponent(config.branch)}`;
	const response = await githubRequest(env, config, path);
	if (response.status === 404) return null;
	if (!response.ok) {
		if (response.status === 401 || response.status === 403) {
			throw new CourierError('Community archive access is not configured correctly.', 503, 'archive_auth');
		}
		throw new CourierError('The community archive could not be read.', 502, 'archive_read_failed');
	}
	let data;
	try {
		data = await response.json();
	} catch {
		throw new CourierError('The community archive returned an unreadable response.', 502, 'archive_read_failed');
	}
	if (typeof data?.sha !== 'string' || typeof data?.content !== 'string') {
		throw new CourierError('The community archive returned an unexpected file response.', 502, 'archive_read_failed');
	}
	let envelope;
	try {
		envelope = JSON.parse(decodeBase64Utf8(data.content));
	} catch {
		throw new CourierError('The stored archive is not readable.', 502, 'archive_corrupt');
	}
	validateEnvelope(envelope, maxBytes(env));
	return { sha: data.sha, envelope };
}

async function verifySlotHeader(request, slot) {
	const auth = (request.headers.get('X-Urth-Auth') ?? '').trim();
	if (!AUTH_PATTERN.test(auth)) throw new CourierError('Missing archive capability.', 403, 'bad_capability');
	const derived = await sha256Base64Url(auth);
	if (!safeEqual(derived, slot)) throw new CourierError('Archive capability does not match this slot.', 403, 'bad_capability');
}

async function handleStatus(request, env, url) {
	const session = await verifySession(request, env);
	const config = githubConfig(env);
	return json({
		ok: true,
		inviteConfigured: inviteHashes(env).length > 0 && Boolean(sessionSecret(env)),
		storageReady: config.ready,
		verified: Boolean(session),
		expiresAt: session?.exp ?? null,
		maxBytes: maxBytes(env),
		waybillPrefix: 'URTH-WAY-2'
	});
}

async function handleAuth(request, env, url) {
	if (request.method === 'GET') return handleStatus(request, env, url);
	requireSameOrigin(request, url);
	if (request.method === 'POST' && url.pathname === '/api/courier/logout') {
		return json({ ok: true }, 200, { 'Set-Cookie': cookieHeader(url, '', 0) });
	}
	if (request.method !== 'POST') throw new CourierError('Method not allowed.', 405, 'method_not_allowed');
	const ip = clientIp(request);
	if (inviteRateLimited(ip)) {
		throw new CourierError('Too many invalid invite attempts. Try again in a few minutes.', 429, 'rate_limited');
	}
	const hashes = inviteHashes(env);
	if (!hashes.length || !sessionSecret(env)) {
		throw new CourierError('Invite-code access is not configured on this deployment yet.', 503, 'invite_not_configured');
	}
	const body = await readJson(request, 2048);
	if (typeof body.code !== 'string' || !body.code.trim() || body.code.length > 500) {
		throw new CourierError('Enter an invite code from a maintainer.', 400, 'missing_code');
	}
	const normalized = normalizeInviteCode(body.code);
	const hash = await sha256Hex(normalized);
	const matched = hashes.find((candidate) => safeEqual(candidate, hash));
	if (!matched) {
		recordInviteFailure(ip);
		throw new CourierError('That invite code is not valid.', 401, 'invalid_code');
	}
	const session = await createSession(env, matched);
	const config = githubConfig(env);
	return json(
		{
			ok: true,
			verified: true,
			expiresAt: session.expiresAt,
			storageReady: config.ready
		},
		200,
		{ 'Set-Cookie': cookieHeader(url, session.token, sessionDays(env) * 86400) }
	);
}

async function handleArchive(request, env, url, slot) {
	const session = await verifySession(request, env);
	if (!session) {
		throw new CourierError('Verify with a maintainer invite code before using community saving.', 401, 'not_verified');
	}
	const config = githubConfig(env);
	if (!config.ready) {
		throw new CourierError('Community archive storage is not configured yet.', 503, 'storage_not_configured');
	}
	await verifySlotHeader(request, slot);

	if (request.method === 'GET') {
		const file = await readArchiveFile(env, config, slot);
		if (!file) throw new CourierError('No community archive was found for that Waybill.', 404, 'not_found');
		return json({ ok: true, envelope: file.envelope, version: file.sha });
	}

	requireSameOrigin(request, url);
	if (request.method === 'PUT') {
		if (!allowWrite(session)) throw new CourierError('Too many saves in a short time. Try again in a minute.', 429, 'rate_limited');
		const body = await readJson(request, maxBytes(env) + 8192);
		const serialized = validateEnvelope(body.envelope, maxBytes(env));
		const existing = await readArchiveFile(env, config, slot);
		const payload = {
			message: 'courier: update encrypted archive',
			content: encodeBase64Utf8(serialized),
			branch: config.branch
		};
		if (existing) payload.sha = existing.sha;
		const response = await githubRequest(env, config, `/contents/folios/${slot}.json`, {
			method: 'PUT',
			body: JSON.stringify(payload)
		});
		if (response.status === 409) {
			throw new CourierError('The archive changed while saving. Sync again to check the latest copy.', 409, 'conflict');
		}
		if (!response.ok) {
			if (response.status === 401 || response.status === 403) {
				throw new CourierError('Community archive access is not configured correctly.', 503, 'archive_auth');
			}
			if (response.status === 422) {
				throw new CourierError('The community archive could not save this update.', 502, 'archive_save_failed');
			}
			throw new CourierError('The community archive could not be written.', 502, 'archive_write_failed');
		}
		let data;
		try {
			data = await response.json();
		} catch {
			throw new CourierError('The community archive returned an unreadable save response.', 502, 'archive_write_failed');
		}
		const version = typeof data?.content?.sha === 'string' ? data.content.sha : '';
		if (!version) throw new CourierError('The community archive did not return a revision.', 502, 'archive_write_failed');
		return json({ ok: true, version });
	}

	if (request.method === 'DELETE') {
		const existing = await readArchiveFile(env, config, slot);
		if (!existing) return json({ ok: true, deleted: false });
		const response = await githubRequest(env, config, `/contents/folios/${slot}.json`, {
			method: 'DELETE',
			body: JSON.stringify({
				message: 'courier: delete encrypted archive',
				sha: existing.sha,
				branch: config.branch
			})
		});
		if (response.status === 404) return json({ ok: true, deleted: false });
		if (!response.ok) {
			if (response.status === 401 || response.status === 403) {
				throw new CourierError('Community archive access is not configured correctly.', 503, 'archive_auth');
			}
			throw new CourierError('The community archive could not delete that copy.', 502, 'archive_delete_failed');
		}
		return json({ ok: true, deleted: true });
	}

	throw new CourierError('Method not allowed.', 405, 'method_not_allowed');
}

export async function handleCourier(request, env, url) {
	try {
		if (url.pathname === '/api/courier/status') {
			if (request.method !== 'GET') throw new CourierError('Method not allowed.', 405, 'method_not_allowed');
			return await handleStatus(request, env, url);
		}
		if (url.pathname === '/api/courier/auth' || url.pathname === '/api/courier/logout') {
			return await handleAuth(request, env, url);
		}
		const match = url.pathname.match(/^\/api\/courier\/archive\/([A-Za-z0-9_-]+)$/);
		if (match) {
			if (!SLOT_PATTERN.test(match[1])) throw new CourierError('That archive slot is not valid.', 400, 'bad_slot');
			return await handleArchive(request, env, url, match[1]);
		}
		throw new CourierError('Not found.', 404, 'not_found');
	} catch (error) {
		if (error instanceof CourierError) {
			return json({ ok: false, error: error.code, message: error.message }, error.status);
		}
		return json({ ok: false, error: 'server_error', message: 'The Courier service hit an unexpected error.' }, 500);
	}
}
