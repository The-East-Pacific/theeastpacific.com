/**
 * Urth Courier — client-side zero-knowledge archive crypto + API calls.
 *
 * A Waybill (`URTH-WAY-2:<slot>:<masterKey>`) contains a random master key.
 * The browser derives:
 *   - a capability key sent to the Urth Worker (proves access to the slot);
 *   - an AES-GCM key that never leaves the browser.
 * The Worker verifies the capability, checks the invite-code session, and
 * stores/returns only ciphertext from the community GitHub archive.
 */

import { normalizeFolio, type UrthFolio } from './folio';
import type { CharacterRecord } from './characters';
import type { LanguageProject } from './conlang';

export const COURIER_FORMAT = 'urth-courier';
export const COURIER_VERSION = 2;
export const WAYBILL_PREFIX = 'URTH-WAY-2';

export interface CourierConfig {
	version: 2;
	slot: string;
	masterKey: string;
	lastRemoteVersion: string;
	lastSyncedSignature: string;
	lastSyncedAt: number | null;
	connectedAt: number;
}

export interface CourierStatus {
	ok: boolean;
	inviteConfigured: boolean;
	storageReady: boolean;
	verified: boolean;
	expiresAt: number | null;
	maxBytes: number;
	waybillPrefix: string;
}

export interface CourierEnvelope {
	format: typeof COURIER_FORMAT;
	version: typeof COURIER_VERSION;
	algorithm: 'AES-GCM';
	iv: string;
	ciphertext: string;
}

export interface WaybillParts {
	slot: string;
	masterKey: string;
}

export class CourierApiError extends Error {
	status: number;
	code: string;

	constructor(message: string, status = 0, code = 'courier_error') {
		super(message);
		this.name = 'CourierApiError';
		this.status = status;
		this.code = code;
	}
}

function encodeBase64Url(bytes: Uint8Array): string {
	let binary = '';
	const chunk = 0x8000;
	for (let index = 0; index < bytes.length; index += chunk) {
		binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
	}
	return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function decodeBase64Url(value: string): Uint8Array {
	let base64 = value.replace(/-/g, '+').replace(/_/g, '/');
	while (base64.length % 4) base64 += '=';
	const binary = atob(base64);
	const bytes = new Uint8Array(binary.length);
	for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
	return bytes;
}

const utf8 = new TextEncoder();
const utf8Decoder = new TextDecoder();

export function generateMasterKey(): string {
	const bytes = new Uint8Array(32);
	crypto.getRandomValues(bytes);
	return encodeBase64Url(bytes);
}

export function buildWaybill(slot: string, masterKey: string): string {
	return `${WAYBILL_PREFIX}:${slot}:${masterKey}`;
}

export function parseWaybill(value: string): WaybillParts {
	const compact = value.replace(/\s+/g, '');
	const match = compact.match(/URTH-WAY-2:([A-Za-z0-9_-]{43}):([A-Za-z0-9_-]{43})/);
	if (!match) throw new Error('That does not look like a Courier Waybill (URTH-WAY-2:…).');
	return { slot: match[1], masterKey: match[2] };
}

async function deriveCourierKeys(masterKey: string): Promise<{
	authKey: string;
	slot: string;
	encryptionKey: CryptoKey;
}> {
	let masterBytes: Uint8Array;
	try {
		masterBytes = decodeBase64Url(masterKey);
	} catch {
		throw new Error('The Waybill key is not valid.');
	}
	if (masterBytes.byteLength !== 32) throw new Error('The Waybill key is not valid.');
	const base = await crypto.subtle.importKey('raw', masterBytes as BufferSource, 'HKDF', false, ['deriveBits']);
	const salt = utf8.encode('urth-courier-v2');
	const authBits = await crypto.subtle.deriveBits(
		{ name: 'HKDF', hash: 'SHA-256', salt: salt as BufferSource, info: utf8.encode('urth-courier-auth') as BufferSource },
		base,
		256
	);
	const encBits = await crypto.subtle.deriveBits(
		{ name: 'HKDF', hash: 'SHA-256', salt: salt as BufferSource, info: utf8.encode('urth-courier-encrypt') as BufferSource },
		base,
		256
	);
	const authKey = encodeBase64Url(new Uint8Array(authBits));
	const slotDigest = await crypto.subtle.digest('SHA-256', utf8.encode(authKey));
	const slot = encodeBase64Url(new Uint8Array(slotDigest));
	const encryptionKey = await crypto.subtle.importKey('raw', encBits, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
	return { authKey, slot, encryptionKey };
}

/** Derive the public slot and client-side keys without exposing the master key. */
export async function courierKeysForMaster(masterKey: string): Promise<{ slot: string; authKey: string }> {
	const { slot, authKey } = await deriveCourierKeys(masterKey);
	return { slot, authKey };
}

export async function encryptFolioForCourier(masterKey: string, folio: UrthFolio): Promise<CourierEnvelope> {
	const { encryptionKey } = await deriveCourierKeys(masterKey);
	const iv = new Uint8Array(12);
	crypto.getRandomValues(iv);
	const plaintext = utf8.encode(JSON.stringify(folio));
	const ciphertext = await crypto.subtle.encrypt(
		{ name: 'AES-GCM', iv: iv as BufferSource },
		encryptionKey,
		plaintext as BufferSource
	);
	return {
		format: COURIER_FORMAT,
		version: COURIER_VERSION,
		algorithm: 'AES-GCM',
		iv: encodeBase64Url(iv),
		ciphertext: encodeBase64Url(new Uint8Array(ciphertext))
	};
}

export async function decryptCourierEnvelope(masterKey: string, envelope: CourierEnvelope): Promise<UrthFolio> {
	if (
		!envelope ||
		envelope.format !== COURIER_FORMAT ||
		envelope.version !== COURIER_VERSION ||
		envelope.algorithm !== 'AES-GCM' ||
		typeof envelope.iv !== 'string' ||
		typeof envelope.ciphertext !== 'string'
	) {
		throw new Error('That does not look like a Courier archive envelope.');
	}
	try {
		const { encryptionKey } = await deriveCourierKeys(masterKey);
		const iv = decodeBase64Url(envelope.iv);
		const ciphertext = decodeBase64Url(envelope.ciphertext);
		const plaintext = await crypto.subtle.decrypt(
			{ name: 'AES-GCM', iv: iv as BufferSource },
			encryptionKey,
			ciphertext as BufferSource
		);
		const parsed = JSON.parse(utf8Decoder.decode(plaintext)) as unknown;
		return normalizeFolio(parsed, { preserveIds: true });
	} catch (error) {
		if (error instanceof Error && error.message.includes('Urth Folio')) throw error;
		throw new Error('That Waybill does not unlock this community archive.');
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
export function courierSignature(characters: CharacterRecord[], languages: LanguageProject[]): string {
	const text = JSON.stringify(canonicalize({ characters, languages }));
	let hash = 2166136261;
	for (let index = 0; index < text.length; index += 1) {
		hash ^= text.charCodeAt(index);
		hash = Math.imul(hash, 16777619);
	}
	return `${text.length}:${(hash >>> 0).toString(16)}`;
}

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
	let response: Response;
	try {
		response = await fetch(path, {
			...init,
			credentials: 'same-origin',
			headers: {
				Accept: 'application/json',
				...(init.body ? { 'Content-Type': 'application/json' } : {}),
				...(init.headers as Record<string, string> | undefined)
			}
		});
	} catch {
		throw new CourierApiError('Could not reach the Courier service. Check your connection and try again.');
	}
	let data: Record<string, unknown> = {};
	try {
		data = (await response.json()) as Record<string, unknown>;
	} catch {
		// fall through with an empty error object
	}
	if (!response.ok) {
		const message =
			typeof data.message === 'string' ? data.message : `The Courier service returned an error (${response.status}).`;
		const code = typeof data.error === 'string' ? data.error : 'request_failed';
		throw new CourierApiError(message, response.status, code);
	}
	return data as T;
}

export async function getCourierStatus(): Promise<CourierStatus> {
	return await apiRequest<CourierStatus>('/api/courier/status');
}

export async function verifyCourierInvite(code: string): Promise<{
	ok: boolean;
	verified: boolean;
	expiresAt: number;
	storageReady: boolean;
}> {
	return await apiRequest('/api/courier/auth', {
		method: 'POST',
		body: JSON.stringify({ code })
	});
}

export async function logoutCourier(): Promise<void> {
	await apiRequest('/api/courier/logout', { method: 'POST' });
}

export async function getCourierArchive(
	authKey: string,
	slot: string
): Promise<{ envelope: CourierEnvelope; version: string }> {
	return await apiRequest(`/api/courier/archive/${encodeURIComponent(slot)}`, {
		method: 'GET',
		headers: { 'X-Urth-Auth': authKey }
	});
}

export async function putCourierArchive(
	authKey: string,
	slot: string,
	envelope: CourierEnvelope
): Promise<{ version: string }> {
	return await apiRequest(`/api/courier/archive/${encodeURIComponent(slot)}`, {
		method: 'PUT',
		headers: { 'X-Urth-Auth': authKey },
		body: JSON.stringify({ envelope })
	});
}

export async function deleteCourierArchive(authKey: string, slot: string): Promise<{ deleted: boolean }> {
	return await apiRequest(`/api/courier/archive/${encodeURIComponent(slot)}`, {
		method: 'DELETE',
		headers: { 'X-Urth-Auth': authKey }
	});
}
