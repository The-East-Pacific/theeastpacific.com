/**
 * Urth Folio — portable archive for characters and languages.
 *
 * One JSON payload can be exported as:
 *   - a self-contained, readable .html folio that the workbench can also import;
 *   - a .json backup;
 *   - a compressed restore code ("URTH-FOLIO-1:...") for a forum DM or archive;
 *   - a Discourse-ready forum pack containing that code.
 *
 * Nothing is uploaded. Compression happens in the browser.
 */

import {
	CHARACTER_SECTIONS,
	characterName,
	importCharacter,
	type CharacterRecord
} from './characters';
import {
	ENTRY_KINDS,
	importProject,
	sortedLexicon,
	type LanguageProject
} from './conlang';

export const FOLIO_FORMAT = 'urth-folio';
export const FOLIO_VERSION = 1;

export interface UrthFolio {
	format: typeof FOLIO_FORMAT;
	version: typeof FOLIO_VERSION;
	exportedAt: string;
	characters: CharacterRecord[];
	languages: LanguageProject[];
}

function plain<T>(value: T): T {
	return JSON.parse(JSON.stringify(value)) as T;
}

function isoDateStamp(date: Date): string {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const day = String(date.getDate()).padStart(2, '0');
	return `${year}-${month}-${day}`;
}

export function formatBackupDate(timestamp: number | null): string {
	if (!timestamp) return 'Never exported';
	return new Intl.DateTimeFormat('en-GB', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit'
	}).format(new Date(timestamp));
}

export function createFolio(characters: CharacterRecord[], languages: LanguageProject[]): UrthFolio {
	return {
		format: FOLIO_FORMAT,
		version: FOLIO_VERSION,
		exportedAt: new Date().toISOString(),
		characters: plain(characters),
		languages: plain(languages)
	};
}

/**
 * Validate a decoded folio. By default imported items receive fresh local ids;
 * sync uses `preserveIds: true` so the same archive keeps stable record ids
 * across devices.
 */
export function normalizeFolio(raw: unknown, options: { preserveIds?: boolean } = {}): UrthFolio {
	if (!raw || typeof raw !== 'object') throw new Error('That is not an Urth Folio.');
	const candidate = raw as Record<string, unknown>;
	if (candidate.format !== FOLIO_FORMAT) throw new Error('That file is not an Urth Folio archive.');
	const rawCharacters = Array.isArray(candidate.characters) ? candidate.characters : [];
	const rawLanguages = Array.isArray(candidate.languages) ? candidate.languages : [];
	const characters = rawCharacters.map((item) => {
		const character = importCharacter(item);
		if (options.preserveIds && item && typeof item === 'object') {
			const id = (item as Record<string, unknown>).id;
			if (typeof id === 'string' && id.trim()) character.id = id;
		}
		return character;
	});
	const languages = rawLanguages.map((item) => {
		const language = importProject(item);
		if (options.preserveIds && item && typeof item === 'object') {
			const id = (item as Record<string, unknown>).id;
			if (typeof id === 'string' && id.trim()) language.id = id;
		}
		return language;
	});
	if (!characters.length && !languages.length && (rawCharacters.length || rawLanguages.length)) {
		throw new Error('The folio exists but contains no readable characters or languages.');
	}
	return {
		format: FOLIO_FORMAT,
		version: FOLIO_VERSION,
		exportedAt: typeof candidate.exportedAt === 'string' ? candidate.exportedAt : new Date().toISOString(),
		characters,
		languages
	};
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

async function gzipBytes(bytes: Uint8Array): Promise<Uint8Array | null> {
	if (typeof CompressionStream === 'undefined') return null;
	try {
		const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new CompressionStream('gzip'));
		const buffer = await new Response(stream).arrayBuffer();
		return new Uint8Array(buffer);
	} catch {
		return null;
	}
}

async function gunzipBytes(bytes: Uint8Array): Promise<Uint8Array> {
	if (typeof DecompressionStream === 'undefined') throw new Error('This browser cannot unpack a compressed folio code.');
	const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream('gzip'));
	const buffer = await new Response(stream).arrayBuffer();
	return new Uint8Array(buffer);
}

export async function encodeFolioCode(folio: UrthFolio): Promise<string> {
	const bytes = new TextEncoder().encode(JSON.stringify(folio));
	const compressed = await gzipBytes(bytes);
	if (compressed) return `URTH-FOLIO-1:g:${bytesToBase64Url(compressed)}`;
	return `URTH-FOLIO-1:u:${bytesToBase64Url(bytes)}`;
}

export async function decodeFolioCode(input: string): Promise<UrthFolio> {
	const compact = input.replace(/\s+/g, '');
	const match = compact.match(/URTH-FOLIO-1:([gu]):([A-Za-z0-9_-]+)/);
	if (!match) throw new Error('That does not look like an Urth Folio restore code.');
	try {
		let bytes = base64UrlToBytes(match[2]);
		if (match[1] === 'g') bytes = await gunzipBytes(bytes);
		const parsed = JSON.parse(new TextDecoder().decode(bytes)) as unknown;
		return normalizeFolio(parsed);
	} catch (error) {
		if (error instanceof Error && error.message.includes('Urth Folio')) throw error;
		throw new Error('The restore code could not be unpacked. Check that the whole code was copied.');
	}
}

function extractHtmlPayload(html: string): string | null {
	const match = html.match(/<script\b[^>]*\bid=["']urth-folio-data["'][^>]*>([\s\S]*?)<\/script>/i);
	return match ? match[1] : null;
}

export async function parseFolioInput(text: string): Promise<UrthFolio> {
	const trimmed = text.trim();
	if (!trimmed) throw new Error('Paste a folio code or choose a folio file first.');
	if (trimmed.startsWith('{')) {
		try {
			return normalizeFolio(JSON.parse(trimmed) as unknown);
		} catch (error) {
			if (error instanceof Error) throw error;
			throw new Error('That JSON file is not an Urth Folio.');
		}
	}
	const htmlPayload = extractHtmlPayload(trimmed);
	if (htmlPayload) {
		try {
			return normalizeFolio(JSON.parse(htmlPayload) as unknown);
		} catch (error) {
			if (error instanceof Error) throw error;
			throw new Error('That HTML folio has an unreadable data block.');
		}
	}
	const codeIndex = text.indexOf('URTH-FOLIO-1:');
	if (codeIndex >= 0) return decodeFolioCode(text.slice(codeIndex));
	throw new Error('That does not look like an Urth Folio file or restore code.');
}

function escapeHtml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

function escapeJsonForScript(value: string): string {
	return value.replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

function renderCharacterHtml(character: CharacterRecord): string {
	const sections = CHARACTER_SECTIONS.map((section) => {
		const rows = section.fields
			.filter((field) => field.key !== 'name' && character.fields[field.key]?.trim())
			.map(
				(field) =>
					`<div><dt>${escapeHtml(field.label)}</dt><dd>${escapeHtml(character.fields[field.key].trim())}</dd></div>`
			)
			.join('');
		if (!rows) return '';
		return `<section class="sheet-section"><h3>${escapeHtml(section.title)}</h3><dl>${rows}</dl></section>`;
	})
		.filter(Boolean)
		.join('');
	const nickname = character.fields.nickname?.trim();
	const species = character.fields.species?.trim();
	const occupation = character.fields.occupation?.trim();
	const summary = [
		nickname ? `“${nickname}”` : '',
		species || '',
		occupation || ''
	]
		.filter(Boolean)
		.map(escapeHtml)
		.join(' · ');
	return `<article class="sheet">
		<header class="sheet-head"><p class="kicker">Character sheet</p><h2>${escapeHtml(characterName(character))}</h2>${summary ? `<p class="meta">${summary}</p>` : ''}</header>
		${sections || '<p class="empty">No detail fields filled in.</p>'}
	</article>`;
}

function renderLanguageHtml(language: LanguageProject): string {
	const counts = `${language.lexicon.length} entries`;
	const rules = [
		`Onsets: ${language.onsets.join(', ') || '—'}`,
		`Short vowels: ${language.shortVowels.join(', ') || '—'}`,
		language.longVowels.length ? `Long vowels: ${language.longVowels.join(', ')}` : '',
		`Codas: ${language.codas.join(', ') || '—'}`,
		language.nameEndings.length ? `Place-name endings: ${language.nameEndings.map((ending) => `-${ending}`).join(', ')}` : '',
		`Stress: ${language.stress || '—'}`,
		`Word order: ${language.wordOrder || '—'}`
	]
		.filter(Boolean)
		.map((line) => `<li>${escapeHtml(line)}</li>`)
		.join('');
	const entries = ENTRY_KINDS.map((kind) => {
		const rows = sortedLexicon(language).filter((entry) => entry.kind === kind);
		if (!rows.length) return '';
		const items = rows
			.map((entry) => {
				const bits = [entry.gloss || '(no meaning yet)', entry.partOfSpeech].filter(Boolean);
				const notes = entry.notes ? `<span class="entry-note">${escapeHtml(entry.notes)}</span>` : '';
				const source = entry.sourceLabel
					? `<span class="entry-source">${escapeHtml(entry.sourceLabel)}${entry.sourceRevision ? ` · rev ${escapeHtml(entry.sourceRevision)}` : ''}</span>`
					: '';
				return `<li><strong>${escapeHtml(entry.headword)}</strong> — ${escapeHtml(bits.join(' · '))} <span class="entry-meta">${escapeHtml(entry.status)}</span>${notes}${source}</li>`;
			})
			.join('');
		return `<div class="dict-kind"><h4>${escapeHtml(kind)}s</h4><ul class="dict-list">${items}</ul></div>`;
	})
		.filter(Boolean)
		.join('');
	const notes = [
		language.phonologyNotes ? `<div><h4>Phonology notes</h4><p>${escapeHtml(language.phonologyNotes)}</p></div>` : '',
		language.orthographyNotes ? `<div><h4>Orthography notes</h4><p>${escapeHtml(language.orthographyNotes)}</p></div>` : '',
		language.grammarNotes ? `<div><h4>Grammar notes</h4><p>${escapeHtml(language.grammarNotes)}</p></div>` : ''
	]
		.filter(Boolean)
		.join('');
	return `<article class="language">
		<header class="sheet-head">
			<p class="kicker">Language · ${escapeHtml(counts)}</p>
			<h2>${escapeHtml(language.name || 'Untitled language')}</h2>
			${language.nativeName ? `<p class="native">${escapeHtml(language.nativeName)}</p>` : ''}
			${language.description ? `<p class="meta">${escapeHtml(language.description)}</p>` : ''}
		</header>
		<section class="sheet-section"><h3>Sound rules</h3><ul class="rules">${rules}</ul></section>
		${entries ? `<section class="sheet-section"><h3>Dictionary</h3>${entries}</section>` : '<p class="empty">No dictionary entries yet.</p>'}
		${notes ? `<section class="sheet-section notes">${notes}</section>` : ''}
		${language.sourceLabel ? `<p class="source">Source: ${escapeHtml(language.sourceLabel)}${language.sourceRevision ? ` · revision ${escapeHtml(language.sourceRevision)}` : ''}${language.sourceUrl ? ` · ${escapeHtml(language.sourceUrl)}` : ''}</p>` : ''}
	</article>`;
}

export function buildFolioHtml(folio: UrthFolio): string {
	const date = new Date(folio.exportedAt);
	const dateLabel = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
	const charactersHtml = folio.characters.map(renderCharacterHtml).join('\n');
	const languagesHtml = folio.languages.map(renderLanguageHtml).join('\n');
	const safeJson = escapeJsonForScript(JSON.stringify(folio));
	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Urth Folio — ${escapeHtml(dateLabel)}</title>
<style>
:root { --paper:#F2F2F0; --ink:#281F24; --green:#1A6F34; --yellow:#F5E423; --line:#DCDAD4; --muted:#655E5A; }
* { box-sizing: border-box; }
body { margin:0; background:var(--paper); color:var(--ink); font-family: "Sora", "Segoe UI", system-ui, sans-serif; font-size:14px; line-height:1.65; }
main { width:100%; max-width:920px; margin:0 auto; padding:42px 24px 56px; }
.folio-head { padding-bottom:18px; border-bottom:1px solid var(--ink); }
.kicker { margin:0 0 4px; color:var(--muted); font-size:10px; font-weight:800; letter-spacing:.12em; text-transform:uppercase; }
h1 { margin:0 0 8px; font-family:"League Spartan", "Arial Black", system-ui, sans-serif; font-size:clamp(36px,7vw,58px); font-weight:900; line-height:.95; letter-spacing:-.03em; }
h2 { margin:8px 0 4px; font-family:"League Spartan", "Arial Black", system-ui, sans-serif; font-size:30px; font-weight:900; line-height:1; letter-spacing:-.02em; }
h3 { margin:0 0 8px; font-family:"League Spartan", "Arial Black", system-ui, sans-serif; font-size:20px; font-weight:900; line-height:1.05; letter-spacing:-.015em; }
h4 { margin:0 0 3px; font-size:12px; }
p { margin:0 0 9px; }
.intro { max-width:700px; color:var(--muted); margin-top:12px; }
.part { margin-top:34px; padding-top:16px; border-top:2px solid var(--green); }
.part > h2 { font-size:32px; margin-bottom:14px; }
.sheet, .language { margin-top:22px; padding:22px 24px; border:1px solid var(--line); background:#fff; break-inside:avoid; }
.sheet:first-of-type, .language:first-of-type { margin-top:0; }
.sheet-head { padding-bottom:12px; border-bottom:1px solid var(--ink); }
.sheet-head .meta, .native { color:var(--muted); font-size:12px; margin:0; }
.sheet-section { margin-top:15px; padding-top:13px; border-top:1px solid var(--line); }
dl { margin:0; }
dl > div { display:grid; grid-template-columns:160px minmax(0,1fr); gap:3px 18px; padding:6px 0; border-bottom:1px dotted var(--line); }
dt { color:var(--muted); font-size:10px; font-weight:800; letter-spacing:.08em; text-transform:uppercase; }
dd { margin:0; white-space:pre-wrap; overflow-wrap:anywhere; }
.rules, .dict-list { margin:0; padding:0; list-style:none; }
.rules li { padding:4px 0; border-bottom:1px dotted var(--line); }
.dict-kind { margin-top:11px; }
.dict-list li { padding:6px 0; border-bottom:1px dotted var(--line); overflow-wrap:anywhere; }
.entry-meta { color:var(--green); font-size:10px; font-weight:800; letter-spacing:.05em; text-transform:uppercase; }
.entry-note, .entry-source { display:block; color:var(--muted); font-size:11px; }
.notes > div + div { margin-top:10px; }
.notes p { color:var(--muted); white-space:pre-wrap; }
.source { margin-top:13px; padding-top:9px; border-top:1px solid var(--line); color:var(--muted); font-size:11px; overflow-wrap:anywhere; }
.empty { color:var(--muted); font-size:12px; margin-top:12px; }
.folio-foot { margin-top:34px; padding-top:14px; border-top:1px solid var(--ink); color:var(--muted); font-size:11px; line-height:1.65; }
code { font-family:ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
@media (max-width:640px) { main { padding:26px 16px 40px; } .sheet, .language { padding:16px; } dl > div { grid-template-columns:1fr; } }
@media print { body { background:#fff; } main { max-width:none; padding:0; } .sheet, .language { border:1px solid #ccc; } }
</style>
</head>
<body>
<main>
<header class="folio-head">
<p class="kicker">A TEP community · Urth</p>
<h1>Urth Folio</h1>
<p class="meta">Portable copy · exported ${escapeHtml(dateLabel)} · ${folio.characters.length} character${folio.characters.length === 1 ? '' : 's'} · ${folio.languages.length} language${folio.languages.length === 1 ? '' : 's'}</p>
<p class="intro">This folio is a self-contained reading copy and backup archive. Open it offline, print it or publish it as a document. The same file can be imported back into the Urth workbench at urth.tep.one.</p>
</header>
${charactersHtml ? `<section class="part"><h2>Characters</h2>${charactersHtml}</section>` : ''}
${languagesHtml ? `<section class="part"><h2>Languages</h2>${languagesHtml}</section>` : ''}
${!charactersHtml && !languagesHtml ? '<p class="empty">This folio is empty.</p>' : ''}
<footer class="folio-foot">
<p>To restore: open <strong>urth.tep.one/tools/characters</strong> or <strong>urth.tep.one/tools/conlang-forge</strong>, choose “Restore or receive a folio” and select this file (or paste the restore code from a forum message).</p>
<p>Everything in this file was made by its author in the Urth workbench. No AI model is used by the public workbench, and this file does not phone home.</p>
</footer>
</main>
<script id="urth-folio-data" type="application/json">${safeJson}</script>
</body>
</html>`;
}

export function wrapCode(code: string, width = 76): string {
	const lines: string[] = [];
	for (let index = 0; index < code.length; index += width) lines.push(code.slice(index, index + width));
	return lines.join('\n');
}

export function buildForumPack(folio: UrthFolio, code: string): string {
	const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(
		new Date(folio.exportedAt)
	);
	const characterNames = folio.characters.map((character) => characterName(character)).join(', ');
	const languageNames = folio.languages.map((language) => language.name || 'Untitled language').join(', ');
	return [
		`**Urth Folio backup — ${date}**`,
		'',
		`Contains **${folio.characters.length} character${folio.characters.length === 1 ? '' : 's'}** and **${folio.languages.length} language${folio.languages.length === 1 ? '' : 's'}**.`,
		characterNames ? `- Characters: ${characterNames}` : '- Characters: none',
		languageNames ? `- Languages: ${languageNames}` : '- Languages: none',
		'',
		'Keep this message, or send it to a trusted archivist. To restore, open https://urth.tep.one/tools/characters (or /tools/conlang-forge), open "Restore or receive a folio", and paste the code below. The code is compressed text, not a link; no server stores it.',
		'',
		'[details="Urth Folio restore code"]',
		'',
		'```text',
		wrapCode(code),
		'```',
		'',
		'[/details]'
	].join('\n');
}

export function downloadFolioFile(filename: string, content: string, mimeType: string): void {
	const blob = new Blob([content], { type: mimeType });
	const url = URL.createObjectURL(blob);
	const anchor = document.createElement('a');
	anchor.href = url;
	anchor.download = filename;
	document.body.appendChild(anchor);
	anchor.click();
	anchor.remove();
	URL.revokeObjectURL(url);
}

export function folioDateStamp(date = new Date()): string {
	return isoDateStamp(date);
}
