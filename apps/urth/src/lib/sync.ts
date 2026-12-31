/**
 * Urth Sync — encrypted GitHub Gist auto-sync.
 *
 * The browser encrypts a Urth Folio with a random AES-GCM key and stores only
 * ciphertext in a secret (unlisted) GitHub Gist. A share code carries the Gist
 * id plus the key. The GitHub token is stored only in this browser's vault and
 * is sent only to api.github.com. No Urth server sees the token or archive.
 */

import { normalizeFolio, type UrthFolio } from './folio';
import type { CharacterRecord } from './characters';
import type { LanguageProject } from './conlang';

export const SYNC_FORMAT = 'urth-sync';
export const SYNC_VERSION = 1;
export const SYNC_GIST_FILENAME = 'urth-folio-sync.json';
export const SYNC_GIST_DESCRIPTION = 'Urth Folio sync (encrypted)';

export interface SyncConfig {
	version: 1;
	gistId: string;
	gistUrl: string;
	shareKey: string;
	token: string;
	githubLogin: string;
	lastRemoteVersion: string;
	lastSyncedSignature: string;
	lastSyncedAt: number | null;
	connectedAt: number;
}

export interface GistMeta {
	id: string;
	htmlUrl: string;
	updatedAt: string;
	version: string;
}

export interface GistSnapshot extends GistMeta {
	content: string;
}

export interface ShareCodeParts {
	gistId: string;
	key: string;
}

export class SyncError extends Error {
	status: number;

	constructor(message: string, status = 0) {
		super(message);
		this.name = 'SyncError';
		this.status = status;
	}
}

function bytesToBase64Url(bytes: Uint8Array): string {
	let binary = '';
	const chunk = 0x8000;
	for (let index = 0; index < bytes.length; index += chunk) {
		binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
	}
	return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(value: string): Uint8Array {
	let base64 = value.replace(/-/g, '+').replace(/_/g, '/');
	while (base64.length % 4) base64 += '=';
	const binary = atob(base64);
	const bytes = new Uint8Array(binary.length);
	for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
	return bytes;
}

export function generateShareKey(): string {
	const bytes = new Uint8Array(32);
	crypto.getRandomValues(bytes);
	return bytesToBase64Url(bytes);
}

export function buildShareCode(gistId: string, shareKey: string): string {
	return `URTH-SYNC-1:${gistId}:${shareKey}`;
}

export function parseShareCode(value: string): ShareCodeParts {
	const compact = value.replace(/\s+/g, '');
	const match = compact.match(/URTH-SYNC-1:([A-Za-z0-9]+):([A-Za-z0-9_-]{20,})/);
	if (!match) throw new Error('That does not look like a Urth Sync share code (URTH-SYNC-1:…).');
	return { gistId: match[1], key: match[2] };
}

async function aesKey(shareKey: string, usage: KeyUsage): Promise<CryptoKey> {
	let bytes: Uint8Array;
	try {
		bytes = base64UrlToBytes(shareKey);
	} catch {
		throw new Error('The share code key is not valid.');
	}
	if (bytes.byteLength !== 32) throw new Error('The share code key is not valid.');
	return crypto.subtle.importKey('raw', bytes as BufferSource, { name: 'AES-GCM' }, false, [usage]);
}

/** Encrypt a folio into the small JSON envelope stored in the Gist. */
export async function encryptFolio(shareKey: string, folio: UrthFolio): Promise<string> {
	const key = await aesKey(shareKey, 'encrypt');
	const iv = new Uint8Array(12);
	crypto.getRandomValues(iv);
	const plaintext = new TextEncoder().encode(JSON.stringify(folio));
	const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv as BufferSource }, key, plaintext as BufferSource);
	return JSON.stringify({
		format: SYNC_FORMAT,
		version: SYNC_VERSION,
		algorithm: 'AES-GCM',
		iv: bytesToBase64Url(iv),
		ciphertext: bytesToBase64Url(new Uint8Array(ciphertext))
	});
}

export async function decryptFolio(shareKey: string, content: string): Promise<UrthFolio> {
	let envelope: Record<string, unknown>;
	try {
		envelope = JSON.parse(content) as Record<string, unknown>;
	} catch {
		throw new Error('The GitHub file is not a valid Urth Sync envelope.');
	}
	if (envelope.format !== SYNC_FORMAT || envelope.version !== SYNC_VERSION || typeof envelope.iv !== 'string' || typeof envelope.ciphertext !== 'string') {
		throw new Error('The GitHub file is not a Urth Sync envelope.');
	}
	try {
		const key = await aesKey(shareKey, 'decrypt');
		const iv = base64UrlToBytes(envelope.iv);
		const ciphertext = base64UrlToBytes(envelope.ciphertext);
		const plaintext = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv as BufferSource }, key, ciphertext as BufferSource);
		const parsed = JSON.parse(new TextDecoder().decode(plaintext)) as unknown;
		return normalizeFolio(parsed, { preserveIds: true });
	} catch (error) {
		if (error instanceof Error && error.message.includes('Urth Folio')) throw error;
		throw new Error('That share code does not unlock this GitHub gist.');
	}
}

function canonicalize(value: unknown): unknown {
	if (Array.isArray(value)) return value.map(canonicalize);
	if (value && typeof value === 'object') {
		const object = value as Record<string, unknown>;
		const result: Record<string, unknown> = {};
		for (const key of Object.keys(object).sort()) result[key] = canonicalize(object[key]);
		return result;
	}
	return value;
}

/** Stable local-change fingerprint; catches edits and deletions. */
export function syncSignature(characters: CharacterRecord[], languages: LanguageProject[]): string {
	const text = JSON.stringify(canonicalize({ characters, languages }));
	let hash = 2166136261;
	for (let index = 0; index < text.length; index += 1) {
		hash ^= text.charCodeAt(index);
		hash = Math.imul(hash, 16777619);
	}
	return `${text.length}:${(hash >>> 0).toString(16)}`;
}

async function githubRequest(token: string, path: string, init: RequestInit = {}): Promise<unknown> {
	const headers: Record<string, string> = {
		Accept: 'application/vnd.github+json',
		'X-GitHub-Api-Version': '2022-11-28'
	};
	if (token) headers.Authorization = `Bearer ${token}`;
	if (init.body) headers['Content-Type'] = 'application/json';
	let response: Response;
	try {
		response = await fetch(`https://api.github.com${path}`, { ...init, headers: { ...headers, ...(init.headers as Record<string, string> | undefined) } });
	} catch {
		throw new SyncError('Could not reach GitHub. Check your connection and try again.');
	}
	if (!response.ok) {
		let detail = '';
		try {
			const data = (await response.json()) as { message?: unknown };
			if (typeof data.message === 'string') detail = data.message;
		} catch {
			// ignore unreadable error bodies
		}
		if (response.status === 401) throw new SyncError('GitHub rejected the token. Check that it is valid and not expired.', 401);
		if (response.status === 403) {
			throw new SyncError(
				detail.toLowerCase().includes('rate limit')
					? 'GitHub rate-limited this request. Try again in a few minutes.'
					: `GitHub refused the request. Make sure the token has gist access.${detail ? ` (${detail})` : ''}`,
				403
			);
		}
		if (response.status === 404) throw new SyncError('That gist was not found, or the token cannot see it.', 404);
		if (response.status === 422) throw new SyncError('GitHub could not save the sync file. Check that the token has gist access.', 422);
		throw new SyncError(`GitHub returned an error (${response.status})${detail ? `: ${detail}` : ''}.`, response.status);
	}
	try {
		return await response.json();
	} catch {
		throw new SyncError('GitHub sent an unreadable response.');
	}
}

function gistMeta(data: Record<string, unknown>): GistMeta {
	const id = typeof data.id === 'string' ? data.id : '';
	const htmlUrl = typeof data.html_url === 'string' ? data.html_url : `https://gist.github.com/${id}`;
	const updatedAt = typeof data.updated_at === 'string' ? data.updated_at : '';
	const history = Array.isArray(data.history) ? data.history : [];
	const first = history[0] as Record<string, unknown> | undefined;
	const version = first && typeof first.version === 'string' ? first.version : updatedAt;
	if (!id) throw new SyncError('GitHub returned a gist without an id.');
	return { id, htmlUrl, updatedAt, version };
}

export async function getGitHubUser(token: string): Promise<{ login: string }> {
	const data = (await githubRequest(token, '/user')) as Record<string, unknown>;
	const login = typeof data.login === 'string' ? data.login : '';
	if (!login) throw new SyncError('GitHub did not return an account name for that token.');
	return { login };
}

export async function createSyncGist(token: string, content: string): Promise<GistMeta> {
	const data = (await githubRequest(token, '/gists', {
		method: 'POST',
		body: JSON.stringify({
			description: SYNC_GIST_DESCRIPTION,
			public: false,
			files: { [SYNC_GIST_FILENAME]: { content } }
		})
	})) as Record<string, unknown>;
	return gistMeta(data);
}

export async function updateSyncGist(token: string, gistId: string, content: string): Promise<GistMeta> {
	const data = (await githubRequest(token, `/gists/${encodeURIComponent(gistId)}`, {
		method: 'PATCH',
		body: JSON.stringify({ files: { [SYNC_GIST_FILENAME]: { content } } })
	})) as Record<string, unknown>;
	return gistMeta(data);
}

export async function fetchSyncGist(token: string, gistId: string): Promise<GistSnapshot> {
	const data = (await githubRequest(token, `/gists/${encodeURIComponent(gistId)}`)) as Record<string, unknown>;
	const files = data.files && typeof data.files === 'object' ? (data.files as Record<string, unknown>) : {};
	const file = files[SYNC_GIST_FILENAME] as Record<string, unknown> | undefined;
	if (!file) throw new SyncError('That gist does not contain a Urth sync file.');
	if (file.truncated === true) throw new SyncError('The sync file is too large for the GitHub API to return in one piece.');
	if (typeof file.content !== 'string') throw new SyncError('The sync file in that gist has no readable content.');
	return { ...gistMeta(data), content: file.content };
}
