import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import test from 'node:test';

import worker from './index.js';
import { retrieveFaq } from './draft-room-ask.js';

const ORIGIN = 'https://urth.tep.one';
const SESSION_SECRET = 'test-draft-room-session-secret';
const UID = '123456789012345678';
const UID_TWO = '223456789012345678';
const QUESTION = 'How does latitude shape climate?';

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

function sessionCookie(uid = UID) {
	const payload = Buffer.from(
		JSON.stringify({
			uid,
			username: 'TestTEPMember',
			avatarUrl: null,
			exp: Math.floor(Date.now() / 1000) + 3600
		})
	).toString('base64url');
	const signature = createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
	return `urth_draft_room_session=${encodeURIComponent(`${payload}.${signature}`)}`;
}

function makeEnv(overrides = {}) {
	return {
		DRAFT_ROOM_ENABLED: 'true',
		DRAFT_ROOM_SESSION_SECRET: SESSION_SECRET,
		DRAFT_ROOM_SSO_SECRET: 'test-sso-secret',
		DRAFT_ROOM_KV: memoryKv(),
		ASSETS: {
			async fetch() {
				return new Response('<!doctype html><h1>Draft Room</h1>', { status: 200 });
			}
		},
		...overrides
	};
}

function withProviders(overrides = {}) {
	return makeEnv({
		CLOD_API_KEY: 'clod-key',
		CLOD_MODEL: 'clod-model',
		AXFORGE_API_KEY: 'axforge-key',
		AXFORGE_MODEL: 'axforge-model',
		...overrides
	});
}

function dayKey(now = Date.now()) {
	return new Date(Math.floor(now / 86_400_000) * 86_400_000).toISOString().slice(0, 10);
}

async function call(env, path, { method = 'GET', cookie, body, origin = ORIGIN, headers = {} } = {}) {
	const allHeaders = new Headers(headers);
	if (cookie) allHeaders.set('Cookie', cookie);
	if (origin && method !== 'GET') allHeaders.set('Origin', origin);
	if (body !== undefined) allHeaders.set('Content-Type', 'application/json');
	const request = new Request(`${ORIGIN}${path}`, {
		method,
		headers: allHeaders,
		body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body)
	});
	return worker.fetch(request, env);
}

function providerResponse(content, totalTokens = 700) {
	return new Response(
		JSON.stringify({
			choices: [{ message: { content } }],
			usage: { total_tokens: totalTokens }
		}),
		{ status: 200, headers: { 'Content-Type': 'application/json' } }
	);
}

function providerFailure(status = 503) {
	return new Response(JSON.stringify({ error: 'unavailable' }), {
		status,
		headers: { 'Content-Type': 'application/json' }
	});
}

async function withFetch(handler, fn) {
	const original = globalThis.fetch;
	globalThis.fetch = async (input, init = {}) => handler(String(input), init);
	try {
		return await fn();
	} finally {
		globalThis.fetch = original;
	}
}

function parseProviderRequest(init) {
	return {
		headers: init.headers ?? {},
		body: JSON.parse(init.body)
	};
}

test('FAQ retrieval picks the closest entries and caps at three', () => {
	const matches = retrieveFaq('How do mountains create rain shadows?');
	assert.equal(matches[0].id, 'climate-rain-shadow');
	assert.ok(matches.length <= 3);
	assert.ok(retrieveFaq('climate geography population economy history culture').length <= 3);
	assert.equal(retrieveFaq('zzzzzz qqqqqq').length, 0);
});

test('Ask requires a Draft Room session', async () => {
	const env = withProviders();
	const response = await call(env, '/api/draft-room/ask', {
		method: 'POST',
		body: { question: QUESTION }
	});
	assert.equal(response.status, 401);
	assert.deepEqual(await response.json(), {
		ok: false,
		error: 'not_logged_in',
		message: 'Sign in with ChatTEP first.'
	});
});

test('Ask reports when no provider is configured without consuming usage', async () => {
	const env = makeEnv();
	const me = await call(env, '/api/draft-room/me', { headers: { Cookie: sessionCookie() } });
	const meJson = await me.json();
	assert.deepEqual(meJson.ai, {
		configured: false,
		modes: { standard: false, creative: false }
	});

	const response = await call(env, '/api/draft-room/ask', {
		method: 'POST',
		cookie: sessionCookie(),
		body: { question: QUESTION }
	});
	assert.equal(response.status, 503);
	const payload = await response.json();
	assert.equal(payload.error, 'ai_not_configured');

	const meAfter = await call(env, '/api/draft-room/me', { headers: { Cookie: sessionCookie() } });
	assert.equal((await meAfter.json()).usage.used, 0);
});

test('Ask returns a deterministic FAQ miss without calling a provider or consuming usage', async () => {
	const env = withProviders();
	let fetched = false;
	await withFetch(
		() => {
			fetched = true;
			return providerResponse('should not be called');
		},
		async () => {
			const response = await call(env, '/api/draft-room/ask', {
				method: 'POST',
				cookie: sessionCookie(),
				body: { question: 'zzzzzz qqqqqq' }
			});
			assert.equal(response.status, 200);
			const payload = await response.json();
			assert.equal(payload.ok, true);
			assert.equal(payload.aiUsed, false);
			assert.equal(payload.citations.length, 0);
			assert.match(payload.answer, /No FAQ entries matched/);
			assert.equal(payload.usage.used, 0);
		}
	);
	assert.equal(fetched, false);
});

test('standard Ask sends a compact FAQ prompt, returns citations and meters usage', async () => {
	const env = withProviders();
	const calls = [];
	await withFetch(
		(url, init) => {
			const parsed = parseProviderRequest(init);
			parsed.url = url;
			calls.push(parsed);
			return providerResponse('Latitude sets the baseline temperature bands. [climate-latitude]', 650);
		},
		async () => {
			const cookie = sessionCookie();
			const response = await call(env, '/api/draft-room/ask', {
				method: 'POST',
				cookie,
				body: { question: QUESTION, mode: 'standard' }
			});
			assert.equal(response.status, 200);
			const payload = await response.json();
			assert.equal(payload.ok, true);
			assert.equal(payload.aiUsed, true);
			assert.equal(payload.provider.id, 'clod');
			assert.equal(payload.notice, 'AI draft. Not canon.');
			assert.match(payload.answer, /Latitude sets the baseline/);
			assert.ok(payload.citations.some((entry) => entry.id === 'climate-latitude'));
			assert.ok(payload.citations.length <= 3);
			assert.equal(payload.usage.limit, 75);
			assert.equal(payload.usage.used, 1);
			assert.equal(payload.usage.remaining, 74);

			assert.equal(calls.length, 1);
			assert.equal(calls[0].url, 'https://api.clod.io/v1/chat/completions');
			assert.equal(calls[0].headers.Authorization, 'Bearer clod-key');
			assert.equal(calls[0].body.model, 'clod-model');
			assert.equal(calls[0].body.max_tokens, 300);
			assert.equal(calls[0].body.messages.length, 2);
			assert.match(calls[0].body.messages[0].content, /Draft Room/);
			assert.match(calls[0].body.messages[1].content, /\[climate-latitude\]/);
			assert.ok(calls[0].body.messages[1].content.length < 2500);

			const day = dayKey();
			assert.equal(env.DRAFT_ROOM_KV.store.get(`draft-room:usage:user:${UID}:${day}`), '1');
			assert.equal(env.DRAFT_ROOM_KV.store.get(`draft-room:usage:global:${day}`), '1');
			assert.equal(env.DRAFT_ROOM_KV.store.get(`draft-room:provider:clod:${day}:requests`), '1');
			assert.equal(env.DRAFT_ROOM_KV.store.get(`draft-room:provider:clod:${day}:tokens`), '650');

			const me = await call(env, '/api/draft-room/me', { headers: { Cookie: cookie } });
			const meJson = await me.json();
			assert.equal(meJson.usage.used, 1);
			assert.equal(meJson.usage.remaining, 74);
			assert.deepEqual(meJson.ai, {
				configured: true,
				modes: { standard: true, creative: true }
			});

			const second = await call(env, '/api/draft-room/ask', {
				method: 'POST',
				cookie,
				body: { question: QUESTION }
			});
			assert.equal(second.status, 429);
			const secondJson = await second.json();
			assert.equal(secondJson.error, 'cooldown');
			assert.ok(secondJson.retryAfter >= 1 && secondJson.retryAfter <= 5);
			assert.equal(calls.length, 1);
		}
	);
});

test('creative mode routes to Aion first and reports only configured modes', async () => {
	const env = makeEnv({
		AION_API_KEY: 'aion-key',
		AION_MODEL: 'aion-model'
	});
	const calls = [];
	await withFetch(
		(url, init) => {
			calls.push({ url, ...parseProviderRequest(init) });
			return providerResponse('A creative climate sketch. [climate-latitude]', 500);
		},
		async () => {
			const me = await call(env, '/api/draft-room/me', { headers: { Cookie: sessionCookie() } });
			assert.deepEqual((await me.json()).ai, {
				configured: true,
				modes: { standard: false, creative: true }
			});

			const response = await call(env, '/api/draft-room/ask', {
				method: 'POST',
				cookie: sessionCookie(),
				body: { question: QUESTION, mode: 'creative' }
			});
			assert.equal(response.status, 200);
			const payload = await response.json();
			assert.equal(payload.provider.id, 'aion');
			assert.equal(calls.length, 1);
			assert.equal(calls[0].url, 'https://api.aionlabs.ai/v1/chat/completions');
			assert.equal(calls[0].headers.Authorization, 'Bearer aion-key');
			assert.equal(calls[0].body.model, 'aion-model');
		}
	);
});

test('per-user fair-use ceiling returns 429 until reset', async () => {
	const env = withProviders({
		DRAFT_ROOM_DAILY_AI_LIMIT: '1',
		DRAFT_ROOM_COOLDOWN_SECONDS: '0'
	});
	let providerCalls = 0;
	await withFetch(
		() => {
			providerCalls += 1;
			return providerResponse('Answer. [climate-latitude]', 600);
		},
		async () => {
			const cookie = sessionCookie();
			const first = await call(env, '/api/draft-room/ask', {
				method: 'POST',
				cookie,
				body: { question: QUESTION }
			});
			assert.equal(first.status, 200);
			const second = await call(env, '/api/draft-room/ask', {
				method: 'POST',
				cookie,
				body: { question: QUESTION }
			});
			assert.equal(second.status, 429);
			const payload = await second.json();
			assert.equal(payload.error, 'fair_use_limit');
			assert.ok(payload.resetAt > Date.now());
			assert.equal(providerCalls, 1);
		}
	);
});

test('global daily ceiling blocks other users without charging them', async () => {
	const env = withProviders({
		DRAFT_ROOM_GLOBAL_DAILY_LIMIT: '1',
		DRAFT_ROOM_COOLDOWN_SECONDS: '0'
	});
	let providerCalls = 0;
	await withFetch(
		() => {
			providerCalls += 1;
			return providerResponse('Answer. [climate-latitude]', 600);
		},
		async () => {
			const first = await call(env, '/api/draft-room/ask', {
				method: 'POST',
				cookie: sessionCookie(UID),
				body: { question: QUESTION }
			});
			assert.equal(first.status, 200);
			const second = await call(env, '/api/draft-room/ask', {
				method: 'POST',
				cookie: sessionCookie(UID_TWO),
				body: { question: QUESTION }
			});
			assert.equal(second.status, 429);
			const payload = await second.json();
			assert.equal(payload.error, 'capacity_reached');
			assert.equal(providerCalls, 1);

			const otherMe = await call(env, '/api/draft-room/me', {
				headers: { Cookie: sessionCookie(UID_TWO) }
			});
			assert.equal((await otherMe.json()).usage.used, 0);
		}
	);
});

test('provider fallback skips failures and refunds failed provider token reservations', async () => {
	const env = withProviders();
	const calls = [];
	await withFetch(
		(url, init) => {
			const parsed = parseProviderRequest(init);
			parsed.url = url;
			calls.push(parsed);
			if (url.includes('api.clod.io')) return providerFailure(503);
			return providerResponse('Fallback answer. [climate-latitude]', 620);
		},
		async () => {
			const response = await call(env, '/api/draft-room/ask', {
				method: 'POST',
				cookie: sessionCookie(),
				body: { question: QUESTION }
			});
			assert.equal(response.status, 200);
			const payload = await response.json();
			assert.equal(payload.provider.id, 'axforge');
			assert.deepEqual(
				calls.map((callInfo) => new URL(callInfo.url).hostname),
				['api.clod.io', 'api.axforge.ai']
			);
			const day = dayKey();
			assert.equal(env.DRAFT_ROOM_KV.store.get(`draft-room:provider:clod:${day}:requests`), '1');
			assert.equal(env.DRAFT_ROOM_KV.store.get(`draft-room:provider:clod:${day}:tokens`), '0');
			assert.equal(env.DRAFT_ROOM_KV.store.get(`draft-room:provider:axforge:${day}:tokens`), '620');
			assert.equal(payload.usage.used, 1);
		}
	);
});

test('SiliconFlow .com is the final fallback and uses its own token budget', async () => {
	const env = makeEnv({
		CLOD_API_KEY: 'clod-key',
		CLOD_MODEL: 'clod-model',
		AXFORGE_API_KEY: 'axforge-key',
		AXFORGE_MODEL: 'axforge-model',
		SILICONFLOW_API_KEY: 'sf-key',
		SILICONFLOW_MODEL: 'sf-model'
	});
	const calls = [];
	await withFetch(
		(url, init) => {
			calls.push({ url, ...parseProviderRequest(init) });
			if (url.includes('api.clod.io') || url.includes('api.axforge.ai')) return providerFailure(503);
			return providerResponse('SiliconFlow fallback answer. [climate-latitude]', 640);
		},
		async () => {
			const response = await call(env, '/api/draft-room/ask', {
				method: 'POST',
				cookie: sessionCookie(),
				body: { question: QUESTION }
			});
			assert.equal(response.status, 200);
			const payload = await response.json();
			assert.equal(payload.provider.id, 'siliconflow');
			assert.equal(payload.provider.label, 'SiliconFlow');
			assert.equal(calls.length, 3);
			assert.equal(calls[2].url, 'https://api.siliconflow.com/v1/chat/completions');
			assert.equal(calls[2].headers.Authorization, 'Bearer sf-key');
			assert.equal(calls[2].body.model, 'sf-model');
			const day = dayKey();
			assert.equal(
				env.DRAFT_ROOM_KV.store.get(`draft-room:provider:siliconflow:${day}:tokens`),
				'640'
			);
			const month = new Date().toISOString().slice(0, 7);
			assert.equal(
				env.DRAFT_ROOM_KV.store.get(`draft-room:provider:siliconflow:period:${month}:tokens`),
				'640'
			);
		}
	);
});

test('all provider failures refund user and global fair-use counters', async () => {
	const env = withProviders();
	const calls = [];
	await withFetch(
		(url) => {
			calls.push(url);
			return providerFailure(503);
		},
		async () => {
			const response = await call(env, '/api/draft-room/ask', {
				method: 'POST',
				cookie: sessionCookie(),
				body: { question: QUESTION }
			});
			assert.equal(response.status, 503);
			const payload = await response.json();
			assert.equal(payload.error, 'ai_unavailable');
			assert.equal(calls.length, 2);
			const day = dayKey();
			assert.equal(env.DRAFT_ROOM_KV.store.get(`draft-room:usage:user:${UID}:${day}`), '0');
			assert.equal(env.DRAFT_ROOM_KV.store.get(`draft-room:usage:global:${day}`), '0');
		}
	);
});

test('exhausted provider budget skips to the next provider', async () => {
	const env = withProviders({
		CLOD_DAILY_REQUESTS: '1',
		DRAFT_ROOM_COOLDOWN_SECONDS: '0'
	});
	const calls = [];
	await withFetch(
		(url) => {
			calls.push(new URL(url).hostname);
			if (url.includes('api.clod.io')) return providerResponse('CLōD answer.', 600);
			return providerResponse('AxForge answer.', 610);
		},
		async () => {
			const cookie = sessionCookie();
			const first = await call(env, '/api/draft-room/ask', {
				method: 'POST',
				cookie,
				body: { question: QUESTION }
			});
			assert.equal(first.status, 200);
			assert.equal((await first.json()).provider.id, 'clod');

			const second = await call(env, '/api/draft-room/ask', {
				method: 'POST',
				cookie,
				body: { question: QUESTION }
			});
			assert.equal(second.status, 200);
			assert.equal((await second.json()).provider.id, 'axforge');
			assert.deepEqual(calls, ['api.clod.io', 'api.axforge.ai']);
		}
	);
});

test('AxForge daily and period token budgets stop calls and refund fair use', async () => {
	for (const overrides of [
		{ AXFORGE_DAILY_TOKENS: '1' },
		{ AXFORGE_PERIOD_TOKENS: '1' }
	]) {
		const env = makeEnv({
			AXFORGE_API_KEY: 'axforge-key',
			AXFORGE_MODEL: 'axforge-model',
			DRAFT_ROOM_COOLDOWN_SECONDS: '0',
			...overrides
		});
		let called = false;
		await withFetch(
			() => {
				called = true;
				return providerResponse('Should not run.', 600);
			},
			async () => {
				const response = await call(env, '/api/draft-room/ask', {
					method: 'POST',
					cookie: sessionCookie(),
					body: { question: QUESTION }
				});
				assert.equal(response.status, 429);
				assert.equal((await response.json()).error, 'capacity_reached');
			}
		);
		assert.equal(called, false);
		const day = dayKey();
		assert.equal(env.DRAFT_ROOM_KV.store.get(`draft-room:usage:user:${UID}:${day}`), '0');
	}
});

test('Ask rejects cross-origin requests and invalid modes', async () => {
	const env = withProviders();
	const crossOrigin = await call(env, '/api/draft-room/ask', {
		method: 'POST',
		cookie: sessionCookie(),
		origin: 'https://evil.example',
		body: { question: QUESTION }
	});
	assert.equal(crossOrigin.status, 403);

	const badMode = await call(env, '/api/draft-room/ask', {
		method: 'POST',
		cookie: sessionCookie(),
		body: { question: QUESTION, mode: 'wild' }
	});
	assert.equal(badMode.status, 400);
	assert.equal((await badMode.json()).error, 'invalid_mode');
});
