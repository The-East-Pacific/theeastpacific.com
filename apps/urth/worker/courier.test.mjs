/**
 * Local tests for worker/courier.js — no network or Cloudflare credentials.
 * Run from apps/urth: node worker/courier.test.mjs
 */

import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { handleCourier } from './courier.js';

const ORIGIN = 'https://urth.tep.one';
const INVITE = 'URTH-INV-TEST-CODE-1234';
const normalize = (value) => value.trim().toUpperCase().replace(/[\s-]+/g, '');
const sha256Hex = (value) => createHash('sha256').update(value, 'utf8').digest('hex');
const INVITE_HASH = sha256Hex(normalize(INVITE));
const OTHER_HASH = sha256Hex('SOMETHING-ELSE');

const env = {
	COURIER_INVITE_HASHES: INVITE_HASH,
	COURIER_SESSION_SECRET: randomBytes(32).toString('hex'),
	COURIER_GITHUB_REPO: 'The-East-Pacific/urth-courier',
	COURIER_GITHUB_TOKEN: 'test-token',
	COURIER_GITHUB_BRANCH: 'main',
	COURIER_MAX_BYTES: '400000'
};

// Small in-memory GitHub Contents API double.
const githubFiles = new Map();
let githubCounter = 0;
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init = {}) => {
	const parsed = new URL(String(url));
	if (parsed.origin !== 'https://api.github.com') return realFetch(url, init);
	const auth = init.headers?.Authorization ?? init.headers?.authorization;
	if (auth !== 'Bearer test-token') return new Response(JSON.stringify({ message: 'Bad credentials' }), { status: 401 });
	const match = parsed.pathname.match(/^\/repos\/The-East-Pacific\/urth-courier\/contents\/(.+)$/);
	if (!match) return new Response(JSON.stringify({ message: 'Not Found' }), { status: 404 });
	const filePath = decodeURIComponent(match[1]);
	const method = (init.method || 'GET').toUpperCase();
	if (method === 'GET') {
		const entry = githubFiles.get(filePath);
		if (!entry) return new Response(JSON.stringify({ message: 'Not Found' }), { status: 404 });
		return new Response(
			JSON.stringify({ sha: entry.sha, content: Buffer.from(entry.content, 'utf8').toString('base64'), encoding: 'base64' }),
			{ status: 200, headers: { 'Content-Type': 'application/json' } }
		);
	}
	if (method === 'PUT') {
		const body = JSON.parse(init.body);
		const existing = githubFiles.get(filePath);
		if (existing && body.sha && body.sha !== existing.sha) return new Response(JSON.stringify({ message: 'sha mismatch' }), { status: 409 });
		const content = Buffer.from(body.content, 'base64').toString('utf8');
		githubCounter += 1;
		const sha = `sha-${githubCounter}`;
		githubFiles.set(filePath, { sha, content });
		return new Response(JSON.stringify({ content: { sha } }), { status: 200, headers: { 'Content-Type': 'application/json' } });
	}
	if (method === 'DELETE') {
		const existing = githubFiles.get(filePath);
		if (!existing) return new Response(JSON.stringify({ message: 'Not Found' }), { status: 404 });
		githubFiles.delete(filePath);
		githubCounter += 1;
		return new Response(JSON.stringify({ content: null }), { status: 200, headers: { 'Content-Type': 'application/json' } });
	}
	return new Response(JSON.stringify({ message: 'Method Not Allowed' }), { status: 405 });
};

async function call(path, { method = 'GET', headers = {}, body, cookie, origin = ORIGIN } = {}) {
	const allHeaders = new Headers({ ...headers });
	if (cookie) allHeaders.set('Cookie', cookie);
	if (origin && method !== 'GET') allHeaders.set('Origin', origin);
	if (body !== undefined) allHeaders.set('Content-Type', 'application/json');
	const request = new Request(`${ORIGIN}${path}`, {
		method,
		headers: allHeaders,
		body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body)
	});
	const response = await handleCourier(request, env, new URL(request.url));
	let json = null;
	try {
		json = await response.json();
	} catch {
		// empty
	}
	return { response, json };
}

async function makeSlotAndAuth() {
	const master = randomBytes(32);
	const base = await crypto.subtle.importKey('raw', master, 'HKDF', false, ['deriveBits']);
	const salt = new TextEncoder().encode('urth-courier-v2');
	const authBits = await crypto.subtle.deriveBits(
		{ name: 'HKDF', hash: 'SHA-256', salt, info: new TextEncoder().encode('urth-courier-auth') },
		base,
		256
	);
	const authKey = Buffer.from(authBits).toString('base64url');
	const slot = createHash('sha256').update(authKey, 'utf8').digest('base64url');
	return { authKey, slot };
}

function envelope(overrides = {}) {
	return {
		format: 'urth-courier',
		version: 2,
		algorithm: 'AES-GCM',
		iv: Buffer.alloc(12, 7).toString('base64url'),
		ciphertext: Buffer.from('fake encrypted content for testing').toString('base64url'),
		...overrides
	};
}

// 1. Status before auth
{
	const { response, json } = await call('/api/courier/status');
	assert.equal(response.status, 200);
	assert.equal(json.inviteConfigured, true);
	assert.equal(json.storageReady, true);
	assert.equal(json.verified, false);
	console.log('ok status before auth');
}

// 2. Wrong invite + correct invite
let cookie = '';
{
	let result = await call('/api/courier/auth', { method: 'POST', body: { code: 'wrong-code' } });
	assert.equal(result.response.status, 401);
	assert.equal(result.json.error, 'invalid_code');
	result = await call('/api/courier/auth', { method: 'POST', body: { code: INVITE } });
	assert.equal(result.response.status, 200);
	assert.equal(result.json.verified, true);
	const setCookie = result.response.headers.get('set-cookie') || '';
	assert.match(setCookie, /urth_courier=/);
	assert.match(setCookie, /HttpOnly/);
	assert.match(setCookie, /SameSite=Lax/);
	assert.match(setCookie, /Secure/);
	cookie = setCookie.split(';')[0];
	result = await call('/api/courier/status', { cookie });
	assert.equal(result.json.verified, true);
	console.log('ok invite auth + session cookie');
}

// 3. Archive CRUD with capability checks
const { authKey, slot } = await makeSlotAndAuth();
{
	let result = await call(`/api/courier/archive/${slot}`, { headers: { 'X-Urth-Auth': authKey } });
	assert.equal(result.response.status, 401);
	result = await call(`/api/courier/archive/${slot}`, { cookie, headers: { 'X-Urth-Auth': authKey } });
	assert.equal(result.response.status, 404);

	result = await call(`/api/courier/archive/${slot}`, {
		method: 'PUT',
		cookie,
		origin: 'https://evil.example',
		headers: { 'X-Urth-Auth': authKey },
		body: { envelope: envelope() }
	});
	assert.equal(result.response.status, 403);
	assert.equal(result.json.error, 'bad_origin');

	result = await call(`/api/courier/archive/${slot}`, {
		method: 'PUT',
		cookie,
		headers: { 'X-Urth-Auth': 'A'.repeat(43) },
		body: { envelope: envelope() }
	});
	assert.equal(result.response.status, 403);
	assert.equal(result.json.error, 'bad_capability');

	result = await call(`/api/courier/archive/${slot}`, {
		method: 'PUT',
		cookie,
		headers: { 'X-Urth-Auth': authKey },
		body: { envelope: envelope({ format: 'wrong' }) }
	});
	assert.equal(result.response.status, 400);
	assert.equal(result.json.error, 'bad_envelope');

	result = await call(`/api/courier/archive/${slot}`, {
		method: 'PUT',
		cookie,
		headers: { 'X-Urth-Auth': authKey },
		body: { envelope: envelope() }
	});
	assert.equal(result.response.status, 200);
	const firstVersion = result.json.version;
	assert.ok(firstVersion);
	assert.equal(githubFiles.size, 1);
	const stored = [...githubFiles.values()][0].content;
	assert.ok(!stored.includes('plaintext'));
	assert.equal(JSON.parse(stored).format, 'urth-courier');

	result = await call(`/api/courier/archive/${slot}`, { cookie, headers: { 'X-Urth-Auth': authKey } });
	assert.equal(result.response.status, 200);
	assert.equal(result.json.version, firstVersion);
	assert.equal(result.json.envelope.format, 'urth-courier');

	result = await call(`/api/courier/archive/${slot}`, {
		method: 'PUT',
		cookie,
		headers: { 'X-Urth-Auth': authKey },
		body: { envelope: envelope({ ciphertext: Buffer.from('updated ciphertext body').toString('base64url') }) }
	});
	assert.equal(result.response.status, 200);
	assert.notEqual(result.json.version, firstVersion);
	console.log('ok archive PUT/GET/validation');
}

// 4. Invite revocation invalidates existing session immediately
{
	const oldEnv = env.COURIER_INVITE_HASHES;
	env.COURIER_INVITE_HASHES = OTHER_HASH;
	let result = await call('/api/courier/status', { cookie });
	assert.equal(result.json.verified, false);
	result = await call(`/api/courier/archive/${slot}`, { cookie, headers: { 'X-Urth-Auth': authKey } });
	assert.equal(result.response.status, 401);
	env.COURIER_INVITE_HASHES = oldEnv;
	console.log('ok invite revocation invalidates session');
}

// 5. Delete archive + logout
{
	let result = await call(`/api/courier/archive/${slot}`, {
		method: 'DELETE',
		cookie,
		headers: { 'X-Urth-Auth': authKey }
	});
	assert.equal(result.response.status, 200);
	assert.equal(result.json.deleted, true);
	assert.equal(githubFiles.size, 0);
	result = await call(`/api/courier/archive/${slot}`, { cookie, headers: { 'X-Urth-Auth': authKey } });
	assert.equal(result.response.status, 404);
	result = await call('/api/courier/logout', { method: 'POST', cookie });
	assert.equal(result.response.status, 200);
	assert.match(result.response.headers.get('set-cookie') || '', /Max-Age=0/);
	console.log('ok archive delete + logout');
}

// 6. Not configured and too large
{
	const saved = { ...env };
	env.COURIER_GITHUB_TOKEN = '';
	let result = await call('/api/courier/status');
	assert.equal(result.json.storageReady, false);
	result = await call(`/api/courier/archive/${slot}`, {
		method: 'PUT',
		headers: { 'X-Urth-Auth': authKey },
		body: { envelope: envelope() }
	});
	assert.equal(result.response.status, 401);
	assert.equal(result.json.error, 'not_verified');
	Object.assign(env, saved);
	env.COURIER_MAX_BYTES = '1024';
	const pair = await makeSlotAndAuth();
	const bigEnvelope = envelope({ ciphertext: Buffer.alloc(1500, 1).toString('base64url') });
	result = await call(`/api/courier/archive/${pair.slot}`, {
		method: 'PUT',
		cookie,
		headers: { 'X-Urth-Auth': pair.authKey },
		body: { envelope: bigEnvelope }
	});
	assert.equal(result.response.status, 413);
	assert.equal(result.json.error, 'too_large');
	env.COURIER_MAX_BYTES = '400000';
	console.log('ok unconfigured status + size limit');
}

console.log('\nAll Courier worker tests passed.');
