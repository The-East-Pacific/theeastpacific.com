#!/usr/bin/env node
/**
 * Generate Urth Courier maintainer invite codes and their SHA-256 hashes.
 *
 *   node scripts/courier-invite.mjs
 *   node scripts/courier-invite.mjs --count 5
 *
 * Give the plaintext codes to members through a private channel. Put only the
 * comma-separated hashes in the Worker secret COURIER_INVITE_HASHES, e.g.
 *
 *   npx wrangler secret put COURIER_INVITE_HASHES
 *
 * The Worker normalises codes as trim + uppercase + remove whitespace/hyphens,
 * so the hash below is SHA-256(normalized code) in lowercase hex.
 */

import { createHash, randomInt } from 'node:crypto';

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const GROUPS = 6;
const GROUP_SIZE = 4;

function argValue(name, fallback) {
	const index = process.argv.indexOf(name);
	if (index === -1) return fallback;
	return process.argv[index + 1] ?? fallback;
}

function generateCode() {
	const groups = [];
	for (let group = 0; group < GROUPS; group += 1) {
		let chunk = '';
		for (let index = 0; index < GROUP_SIZE; index += 1) {
			chunk += ALPHABET[randomInt(ALPHABET.length)];
		}
		groups.push(chunk);
	}
	return `URTH-INV-${groups.join('-')}`;
}

function normalizeCode(code) {
	return String(code).trim().toUpperCase().replace(/[\s-]+/g, '');
}

function hashCode(code) {
	return createHash('sha256').update(normalizeCode(code), 'utf8').digest('hex');
}

const rawCount = Number(argValue('--count', '1'));
const count = Number.isFinite(rawCount) ? Math.min(20, Math.max(1, Math.floor(rawCount))) : 1;
const rows = [];
for (let index = 0; index < count; index += 1) {
	const code = generateCode();
	rows.push({ code, hash: hashCode(code) });
}

console.log('Urth Courier invite code(s)');
console.log('Give these to members privately. Do not commit them or paste them publicly.');
console.log('');
for (const row of rows) {
	console.log(`  ${row.code}`);
}
console.log('');
console.log('Hashes for the Worker secret COURIER_INVITE_HASHES:');
console.log('');
console.log(rows.map((row) => row.hash).join(','));
console.log('');
console.log('From apps/urth, set or replace the secret:');
console.log('  npx wrangler secret put COURIER_INVITE_HASHES');
console.log('  (paste the comma-separated hash line above)');
console.log('');
console.log('To add a code later while keeping existing ones, combine all hashes in the secret.');
console.log('To revoke a code, remove its hash; existing sessions using it stop working immediately.');
