import assert from 'node:assert/strict';
import test from 'node:test';

import { handleAi } from './ai.js';

const WIKITEXT =
	"The '''Test Nation''' has a population of 10 million. Its area is 100 km2. It is a federal republic led by a president. It borders the Warm Sea to the south.";

const ENV_OFF = {};
const ENV_ON = {
	MODAL_AI_URL: 'https://modal.example',
	MODAL_PROXY_TOKEN_ID: 'wk-test',
	MODAL_PROXY_TOKEN_SECRET: 'ws-test'
};

function apiUrl(path = '/api/ai/status') {
	return new URL(`https://urth.tep.one${path}`);
}

function mockFetch() {
	const original = globalThis.fetch;
	let modalRequest = null;
	globalThis.fetch = async (input, init = {}) => {
		const url = String(input);
		if (url.startsWith('https://tep.wiki/w/api.php')) {
			return new Response(
				JSON.stringify({
					query: {
						pages: [
							{
								title: 'Test Nation',
								pageid: 1,
								revisions: [
									{
										revid: 42,
										timestamp: '2026-01-01T00:00:00Z',
										slots: { main: { content: WIKITEXT } }
									}
								]
							}
						]
					}
				}),
				{ status: 200, headers: { 'Content-Type': 'application/json' } }
			);
		}
		if (url === 'https://modal.example/v1/chat/completions') {
			modalRequest = { headers: init.headers, body: JSON.parse(init.body) };
			const content = {
				government: {
					value: 'Federal republic led by a president.',
					quote: 'It is a federal republic led by a president.'
				},
				geography: {
					value: 'Borders the Warm Sea to the south.',
					quote: 'It borders the Warm Sea to the south.'
				},
				populationEconomy: {
					value: 'Population of 10 million.',
					quote: 'population of 10 million'
				},
				context: {
					value: 'Invented claim.',
					quote: 'This quote does not exist on the page.'
				}
			};
			return new Response(
				JSON.stringify({ choices: [{ message: { content: JSON.stringify(content) } }] }),
				{ status: 200, headers: { 'Content-Type': 'application/json' } }
			);
		}
		throw new Error(`Unexpected fetch: ${url}`);
	};
	return {
		get modalRequest() {
			return modalRequest;
		},
		restore() {
			globalThis.fetch = original;
		}
	};
}

test('status reports disabled when Modal configuration is absent', async () => {
	const url = apiUrl();
	const response = await handleAi(new Request(url), ENV_OFF, url);
	assert.deepEqual(await response.json(), { ok: true, enabled: false });
});

test('status reports enabled when Modal configuration is present', async () => {
	const url = apiUrl();
	const response = await handleAi(new Request(url), ENV_ON, url);
	assert.deepEqual(await response.json(), { ok: true, enabled: true });
});

test('fixed task is refused when AI is switched off', async () => {
	const url = apiUrl('/api/ai/neighbors/brief');
	const request = new Request(url, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ pages: ['Test Nation'] })
	});
	const response = await handleAi(request, ENV_OFF, url);
	assert.equal(response.status, 503);
});

test('neighbors.brief sends fixed request, verifies quotes and drops invented fields', async () => {
	const mock = mockFetch();
	try {
		const url = apiUrl('/api/ai/neighbors/brief');
		const request = new Request(url, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Origin: 'https://urth.tep.one' },
			body: JSON.stringify({ pages: ['Test Nation'] })
		});
		const response = await handleAi(request, ENV_ON, url);
		assert.equal(response.status, 200);
		const payload = await response.json();
		assert.equal(payload.ok, true);
		assert.equal(payload.recipe, 'neighbors.brief');
		assert.equal(payload.results.length, 1);
		const result = payload.results[0];
		assert.equal(result.ok, true);
		assert.equal(result.brief.government.value, 'Federal republic led by a president.');
		assert.equal(result.brief.geography.value, 'Borders the Warm Sea to the south.');
		assert.equal(result.brief.populationEconomy.value, 'Population of 10 million.');
		assert.equal(result.brief.context.value, '');
		assert.equal(result.dropped, 1);

		assert.equal(mock.modalRequest.headers['Modal-Key'], 'wk-test');
		assert.equal(mock.modalRequest.headers['Modal-Secret'], 'ws-test');
		assert.equal(mock.modalRequest.body.model, 'lfm3');
		assert.equal(mock.modalRequest.body.response_format.json_schema.name, 'neighbors_brief');
		assert.equal(mock.modalRequest.body.messages[0].role, 'system');
	} finally {
		mock.restore();
	}
});

test('neighbors.brief rejects too many pages, cross-origin requests and invalid targets', async () => {
	const url = apiUrl('/api/ai/neighbors/brief');

	let response = await handleAi(
		new Request(url, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ pages: ['A', 'B', 'C', 'D', 'E', 'F'] })
		}),
		ENV_ON,
		url
	);
	assert.equal(response.status, 400);

	response = await handleAi(
		new Request(url, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example' },
			body: JSON.stringify({ pages: ['Test Nation'] })
		}),
		ENV_ON,
		url
	);
	assert.equal(response.status, 403);

	response = await handleAi(
		new Request(url, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ pages: ['https://example.com/wiki/X'] })
		}),
		ENV_ON,
		url
	);
	assert.equal(response.status, 400);
});
