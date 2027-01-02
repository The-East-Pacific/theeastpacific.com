import assert from 'node:assert/strict';
import test from 'node:test';

import worker from './index.js';

const ORIGIN = 'https://urth.tep.one';
const SESSION_SECRET = 'test-private-session-secret';
const CODE = 'test-access-code-1234';

function memoryKv() {
	const store = new Map();
	return {
		store,
		async get(key) {
			return store.has(key) ? store.get(key) : null;
		},
		async put(key, value) {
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
		DRAFT_ROOM_SSO_SECRET: 'test-sso-secret',
		DRAFT_ROOM_KV: memoryKv(),
		URTH_PRIVATE_MODE: 'true',
		URTH_PRIVATE_ACCESS_CODE: CODE,
		ASSETS: {
			async fetch() {
				return new Response('<!doctype html><h1>Urth</h1>', {
					status: 200,
					headers: { 'Content-Type': 'text/html; charset=utf-8' }
				});
			}
		},
		...overrides
	};
}

async function call(env, path, { method = 'GET', headers = {}, body } = {}) {
	const request = new Request(`${ORIGIN}${path}`, { method, headers, body });
	return worker.fetch(request, env);
}

async function unlock(env, { code = CODE, next = '/' } = {}) {
	const response = await call(env, '/api/private/unlock', {
		method: 'POST',
		headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
		body: new URLSearchParams({ code, next }).toString()
	});
	const setCookie = response.headers.get('set-cookie');
	return {
		response,
		cookie: setCookie ? setCookie.split(';')[0] : ''
	};
}

test('private access code page gates pages and APIs', async () => {
	const env = makeEnv();

	const root = await call(env, '/');
	assert.equal(root.status, 200);
	assert.match(root.headers.get('content-type'), /text\/html/);
	const rootHtml = await root.text();
	assert.match(rootHtml, /name="code"/);
	assert.match(rootHtml, /Enter the access code/);
	assert.match(rootHtml, /name="next" value="\/"/);

	const deepPage = await call(env, '/tools/neighbors?x=1');
	assert.equal(deepPage.status, 200);
	assert.match(await deepPage.text(), /name="next" value="\/tools\/neighbors\?x=1"/);

	const api = await call(env, '/api/check?url=Test_Nation');
	assert.equal(api.status, 401);
	assert.deepEqual(await api.json(), {
		ok: false,
		error: 'private_access_required',
		message: 'Enter the Urth access code to continue.'
	});

	const draftRoomApi = await call(env, '/api/draft-room/status');
	assert.equal(draftRoomApi.status, 401);
});

test('correct code sets a signed cookie and unlocks the requested page', async () => {
	const env = makeEnv();
	const wrong = await unlock(env, { code: 'wrong-code', next: '/tools/neighbors?x=1' });
	assert.equal(wrong.response.status, 401);
	const wrongHtml = await wrong.response.text();
	assert.match(wrongHtml, /not valid/);
	assert.match(wrongHtml, /name="next" value="\/tools\/neighbors\?x=1"/);

	const correct = await unlock(env, { next: '/tools/neighbors?x=1' });
	assert.equal(correct.response.status, 302);
	assert.equal(correct.response.headers.get('location'), '/tools/neighbors?x=1');
	assert.match(
		correct.response.headers.get('set-cookie'),
		/^urth_private_access=[^;]+; Path=\/; HttpOnly; SameSite=Lax; Max-Age=604800; Secure$/
	);
	assert.equal(correct.cookie.startsWith('urth_private_access='), true);

	const page = await call(env, '/tools/neighbors?x=1', {
		headers: { Cookie: correct.cookie }
	});
	assert.equal(page.status, 200);
	assert.match(await page.text(), /<h1>Urth<\/h1>/);

	const status = await call(env, '/api/draft-room/status', {
		headers: { Cookie: correct.cookie }
	});
	assert.equal(status.status, 200);
	const statusJson = await status.json();
	assert.equal(statusJson.auth, 'chattep');
	assert.equal(statusJson.signedIn, false);

	const me = await call(env, '/api/draft-room/me', {
		headers: { Cookie: correct.cookie }
	});
	assert.equal(me.status, 401);
	assert.equal((await me.json()).message, 'Sign in with ChatTEP first.');

	const draftRoomPage = await call(env, '/ops/draft-room', {
		headers: { Cookie: correct.cookie }
	});
	assert.equal(draftRoomPage.status, 302);
	assert.equal(draftRoomPage.headers.get('location'), 'https://chat.tep.one/auth/draft-room');
});

test('JSON unlock works and unsafe next values fall back to root', async () => {
	const env = makeEnv();

	const unsafe = await unlock(env, { next: '//evil.example/x' });
	assert.equal(unsafe.response.status, 302);
	assert.equal(unsafe.response.headers.get('location'), '/');

	const response = await call(env, '/api/private/unlock', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ code: CODE, next: '/tools/neighbors?x=1' })
	});
	assert.equal(response.status, 200);
	assert.deepEqual(await response.json(), { ok: true });
	assert.match(response.headers.get('set-cookie'), /^urth_private_access=/);
});

test('tampered cookies and rotated codes are rejected', async () => {
	const env = makeEnv();
	const { cookie } = await unlock(env);
	const prefix = 'urth_private_access=';
	const raw = cookie.slice(prefix.length);
	const dot = raw.indexOf('.');
	const flipped = `${raw.slice(0, dot + 1)}${raw[dot + 1] === 'A' ? 'B' : 'A'}${raw.slice(dot + 2)}`;
	const tampered = await call(env, '/', {
		headers: { Cookie: `${prefix}${flipped}` }
	});
	assert.equal(tampered.status, 200);
	assert.match(await tampered.text(), /name="code"/);

	const rotated = makeEnv({ URTH_PRIVATE_ACCESS_CODE: 'new-access-code-5678' });
	const oldCookie = await call(rotated, '/', { headers: { Cookie: cookie } });
	assert.equal(oldCookie.status, 200);
	assert.match(await oldCookie.text(), /name="code"/);
});

test('repeated wrong codes are rate limited per client IP', async () => {
	const env = makeEnv({ URTH_PRIVATE_CODE_MAX_FAILURES: '2' });
	const failure = await unlock(env, { code: 'wrong' });
	assert.equal(failure.response.status, 401);
	const failureTwo = await unlock(env, { code: 'wrong' });
	assert.equal(failureTwo.response.status, 401);

	const blocked = await unlock(env, { code: CODE });
	assert.equal(blocked.response.status, 429);
	assert.match(await blocked.response.text(), /Too many attempts/);
});
