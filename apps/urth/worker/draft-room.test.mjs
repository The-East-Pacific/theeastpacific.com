import assert from 'node:assert/strict';
import { createHmac, randomBytes } from 'node:crypto';
import test from 'node:test';

import worker from './index.js';

const ORIGIN = 'https://urth.tep.one';
const SESSION_SECRET = 'test-draft-room-session-secret';
const SSO_SECRET = 'test-draft-room-sso-secret';
const UID = '123456789012345678';
const USERNAME = 'TestTEPMember';
const AVATAR = 'https://cdn.discordapp.com/avatars/1/a.png?size=64';

function memoryKv() {
	const store = new Map();
	return {
		store,
		lastTtl: null,
		async get(key) {
			return store.has(key) ? store.get(key) : null;
		},
		async put(key, value, options) {
			this.lastTtl = options?.expirationTtl ?? null;
			store.set(key, value);
		},
		async delete(key) {
			store.delete(key);
		}
	};
}

function makeEnv(overrides = {}) {
	return {
		DRAFT_ROOM_ENABLED: 'true',
		DRAFT_ROOM_SESSION_SECRET: SESSION_SECRET,
		DRAFT_ROOM_SSO_SECRET: SSO_SECRET,
		DRAFT_ROOM_KV: memoryKv(),
		ASSETS: {
			async fetch() {
				return new Response('<!doctype html><h1>Draft Room</h1>', {
					status: 200,
					headers: { 'Content-Type': 'text/html; charset=utf-8' }
				});
			}
		},
		...overrides
	};
}

function b64url(value) {
	return Buffer.from(value).toString('base64url');
}

function signToken(payload, secret) {
	const body = b64url(JSON.stringify(payload));
	const signature = createHmac('sha256', secret).update(body).digest('base64url');
	return `${body}.${signature}`;
}

function handoffPayload(overrides = {}) {
	const now = Math.floor(Date.now() / 1000);
	return {
		aud: 'urth-draft-room',
		uid: UID,
		username: USERNAME,
		avatarUrl: AVATAR,
		iat: now,
		exp: now + 120,
		nonce: randomBytes(16).toString('base64url'),
		...overrides
	};
}

async function call(env, path, { method = 'GET', headers = {}, body } = {}) {
	const request = new Request(`${ORIGIN}${path}`, { method, headers, body });
	return worker.fetch(request, env);
}

async function cookieFor(env, uid = UID) {
	const token = signToken(handoffPayload({ uid }), SSO_SECRET);
	const callback = await call(
		env,
		`/api/draft-room/auth/callback?token=${encodeURIComponent(token)}`
	);
	return callback.headers.get('set-cookie').split(';')[0];
}

test('Draft Room stays 404 until explicitly enabled', async () => {
	const env = makeEnv({ DRAFT_ROOM_ENABLED: '' });
	const page = await call(env, '/ops/draft-room');
	assert.equal(page.status, 404);
	assert.equal(await page.text(), 'Not found');
	const api = await call(env, '/api/draft-room/status');
	assert.equal(api.status, 404);
	assert.deepEqual(await api.json(), { ok: false, error: 'not_found', message: 'Not found.' });
});

test('enabled Draft Room redirects signed-out visitors to ChatTEP', async () => {
	const env = makeEnv();
	const page = await call(env, '/ops/draft-room');
	assert.equal(page.status, 302);
	assert.equal(page.headers.get('location'), 'https://chat.tep.one/auth/draft-room');
	assert.equal(page.headers.get('referrer-policy'), 'no-referrer');

	const login = await call(env, '/api/draft-room/auth/login');
	assert.equal(login.status, 302);
	assert.equal(login.headers.get('location'), 'https://chat.tep.one/auth/draft-room');
});

test('handoff callback sets a host-only session cookie and rejects replays', async () => {
	const env = makeEnv();
	const token = signToken(handoffPayload(), SSO_SECRET);
	const callbackPath = `/api/draft-room/auth/callback?token=${encodeURIComponent(token)}`;

	const callback = await call(env, callbackPath);
	assert.equal(callback.status, 302);
	assert.equal(callback.headers.get('location'), '/ops/draft-room');
	const setCookie = callback.headers.get('set-cookie');
	assert.match(
		setCookie,
		/^urth_draft_room_session=[^;]+; Path=\/; HttpOnly; SameSite=Lax; Max-Age=604800; Secure$/
	);
	assert.equal(env.DRAFT_ROOM_KV.store.size, 1);
	assert.equal(env.DRAFT_ROOM_KV.lastTtl, 600);

	const cookie = setCookie.split(';')[0];
	const page = await call(env, '/ops/draft-room', { headers: { Cookie: cookie } });
	assert.equal(page.status, 200);
	assert.match(await page.text(), /Draft Room/);

	const me = await call(env, '/api/draft-room/me', { headers: { Cookie: cookie } });
	assert.equal(me.status, 200);
	const meJson = await me.json();
	assert.deepEqual(meJson.user, { id: UID, username: USERNAME, avatarUrl: AVATAR });
	assert.equal(meJson.usage.limit, 75);
	assert.equal(meJson.usage.used, 0);
	assert.equal(meJson.usage.remaining, 75);
	assert.deepEqual(meJson.ai, {
		configured: false,
		modes: { standard: false, creative: false }
	});

	const status = await call(env, '/api/draft-room/status', { headers: { Cookie: cookie } });
	assert.deepEqual(await status.json(), {
		ok: true,
		enabled: true,
		auth: 'chattep',
		authConfigured: true,
		signedIn: true,
		ai: { configured: false, modes: { standard: false, creative: false } }
	});

	const replay = await call(env, callbackPath);
	assert.equal(replay.status, 302);
	assert.equal(replay.headers.get('location'), '/ops/draft-room?auth_error=handoff_invalid');
});

test('handoff callback rejects bad signatures, audiences, expiry and missing secrets', async () => {
	const env = makeEnv();

	const badSignature = signToken(handoffPayload(), 'wrong-secret');
	let response = await call(env, `/api/draft-room/auth/callback?token=${badSignature}`);
	assert.equal(response.headers.get('location'), '/ops/draft-room?auth_error=handoff_invalid');

	const wrongAudience = signToken(handoffPayload({ aud: 'chattep' }), SSO_SECRET);
	response = await call(env, `/api/draft-room/auth/callback?token=${wrongAudience}`);
	assert.equal(response.headers.get('location'), '/ops/draft-room?auth_error=handoff_invalid');

	const now = Math.floor(Date.now() / 1000);
	const expired = signToken(handoffPayload({ iat: now - 200, exp: now - 1 }), SSO_SECRET);
	response = await call(env, `/api/draft-room/auth/callback?token=${expired}`);
	assert.equal(response.headers.get('location'), '/ops/draft-room?auth_error=handoff_invalid');

	const missing = await call(env, '/api/draft-room/auth/callback');
	assert.equal(missing.headers.get('location'), '/ops/draft-room?auth_error=handoff_invalid');
	assert.equal(env.DRAFT_ROOM_KV.store.size, 0);

	const noSso = makeEnv({ DRAFT_ROOM_SSO_SECRET: '' });
	response = await call(noSso, '/api/draft-room/auth/callback?token=abc.def');
	assert.equal(response.headers.get('location'), '/ops/draft-room?auth_error=handoff_invalid');
});

test('missing auth configuration returns 503 instead of redirecting', async () => {
	const env = makeEnv({ DRAFT_ROOM_SSO_SECRET: '' });
	const page = await call(env, '/ops/draft-room');
	assert.equal(page.status, 503);
	assert.match(await page.text(), /not configured/);

	const login = await call(env, '/api/draft-room/auth/login');
	assert.equal(login.status, 503);
	const status = await call(env, '/api/draft-room/status');
	assert.deepEqual(await status.json(), {
		ok: true,
		enabled: true,
		auth: 'chattep',
		authConfigured: false,
		signedIn: false,
		ai: { configured: false, modes: { standard: false, creative: false } }
	});
});

test('tampered session cookies are rejected and logout clears the cookie', async () => {
	const env = makeEnv();
	const token = signToken(handoffPayload(), SSO_SECRET);
	const callback = await call(env, `/api/draft-room/auth/callback?token=${encodeURIComponent(token)}`);
	const cookie = callback.headers.get('set-cookie').split(';')[0];
	const prefix = 'urth_draft_room_session=';
	const rawToken = cookie.slice(prefix.length);
	const signatureStart = rawToken.indexOf('.') + 1;
	const flippedChar = rawToken[signatureStart] === 'A' ? 'B' : 'A';
	const tampered = `${prefix}${rawToken.slice(0, signatureStart)}${flippedChar}${rawToken.slice(signatureStart + 1)}`;

	const me = await call(env, '/api/draft-room/me', { headers: { Cookie: tampered } });
	assert.equal(me.status, 401);
	assert.equal((await me.json()).error, 'not_logged_in');

	const blockedPage = await call(env, '/ops/draft-room', { headers: { Cookie: tampered } });
	assert.equal(blockedPage.status, 302);
	assert.equal(blockedPage.headers.get('location'), 'https://chat.tep.one/auth/draft-room');

	const badOrigin = await call(env, '/api/draft-room/auth/logout', {
		method: 'POST',
		headers: { Cookie: cookie, Origin: 'https://evil.example' }
	});
	assert.equal(badOrigin.status, 403);
	assert.equal(badOrigin.headers.get('set-cookie'), null);

	const logout = await call(env, '/api/draft-room/auth/logout', {
		method: 'POST',
		headers: { Cookie: cookie, Origin: ORIGIN }
	});
	assert.equal(logout.status, 200);
	assert.deepEqual(await logout.json(), { ok: true });
	assert.match(logout.headers.get('set-cookie'), /^urth_draft_room_session=; Path=\/; HttpOnly; SameSite=Lax; Max-Age=0; Secure$/);
});

test('private mode gates the whole site and preserves the requested path', async () => {
	const env = makeEnv({ URTH_PRIVATE_MODE: 'true' });
	const page = await call(env, '/tools/neighbors?x=1');
	assert.equal(page.status, 302);
	assert.equal(
		page.headers.get('location'),
		'https://chat.tep.one/auth/draft-room?next=%2Ftools%2Fneighbors%3Fx%3D1'
	);
	assert.equal(page.headers.get('x-robots-tag'), 'noindex, nofollow');

	const api = await call(env, '/api/draft-room/me');
	assert.equal(api.status, 401);
	assert.deepEqual(await api.json(), {
		ok: false,
		error: 'not_logged_in',
		message: 'Sign in to access Urth.'
	});

	const ask = await call(env, '/api/draft-room/ask', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ question: 'How does latitude shape climate?' })
	});
	assert.equal(ask.status, 401);

	const asset = await call(env, '/_app/immutable/chunk.js');
	assert.equal(asset.status, 302);
	assert.equal(
		asset.headers.get('location'),
		'https://chat.tep.one/auth/draft-room?next=%2F_app%2Fimmutable%2Fchunk.js'
	);

	const login = await call(env, '/api/draft-room/auth/login?next=%2Ftools%2Fneighbors%3Fx%3D1');
	assert.equal(login.status, 302);
	assert.equal(
		login.headers.get('location'),
		'https://chat.tep.one/auth/draft-room?next=%2Ftools%2Fneighbors%3Fx%3D1'
	);

	const authError = await call(env, '/ops/draft-room?auth_error=not_member');
	assert.equal(authError.status, 403);
	assert.match(await authError.text(), /TEP Discord community/);
});

test('private mode allows only allowlisted Discord IDs', async () => {
	const env = makeEnv({
		URTH_PRIVATE_MODE: 'true',
		URTH_PRIVATE_ALLOWED_IDS: '999999999999999999'
	});
	const cookie = await cookieFor(env);
	const page = await call(env, '/', { headers: { Cookie: cookie } });
	assert.equal(page.status, 403);
	assert.match(await page.text(), /private/);

	const api = await call(env, '/api/draft-room/me', { headers: { Cookie: cookie } });
	assert.equal(api.status, 403);
	assert.deepEqual(await api.json(), {
		ok: false,
		error: 'forbidden',
		message: 'Urth is private while it is being updated.'
	});

	const allowedEnv = makeEnv({
		URTH_PRIVATE_MODE: 'true',
		URTH_PRIVATE_ALLOWED_IDS: UID
	});
	const allowedCookie = await cookieFor(allowedEnv);
	const allowedPage = await call(allowedEnv, '/', { headers: { Cookie: allowedCookie } });
	assert.equal(allowedPage.status, 200);
	assert.equal(allowedPage.headers.get('x-robots-tag'), 'noindex, nofollow');
});

test('handoff next redirects to the requested Urth page and rejects unsafe destinations', async () => {
	const env = makeEnv({ URTH_PRIVATE_MODE: 'true' });
	const token = signToken(handoffPayload({ next: '/tools/neighbors?x=1' }), SSO_SECRET);
	const callback = await call(
		env,
		`/api/draft-room/auth/callback?token=${encodeURIComponent(token)}`
	);
	assert.equal(callback.status, 302);
	assert.equal(callback.headers.get('location'), '/tools/neighbors?x=1');
	const cookie = callback.headers.get('set-cookie').split(';')[0];

	const page = await call(env, '/tools/neighbors?x=1', { headers: { Cookie: cookie } });
	assert.equal(page.status, 200);

	for (const next of ['//evil.example/x', 'https://evil.example/x', '/\\evil.example/x']) {
		const unsafe = signToken(handoffPayload({ next }), SSO_SECRET);
		const rejected = await call(
			env,
			`/api/draft-room/auth/callback?token=${encodeURIComponent(unsafe)}`
		);
		assert.equal(rejected.status, 302);
		assert.equal(rejected.headers.get('location'), '/ops/draft-room?auth_error=handoff_invalid');
	}
});
