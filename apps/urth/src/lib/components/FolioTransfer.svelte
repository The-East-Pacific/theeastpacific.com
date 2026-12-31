<script lang="ts">
	import { onMount } from 'svelte';
	import {
		CHARACTER_SCHEMA_VERSION,
		CHARACTER_STORAGE_KEY,
		type CharacterRecord,
		type CharacterStore
	} from '../characters';
	import {
		CONLANG_SCHEMA_VERSION,
		CONLANG_STORAGE_KEY,
		type ConlangStore,
		type LanguageProject
	} from '../conlang';
	import {
		buildFolioHtml,
		buildForumPack,
		createFolio,
		downloadFolioFile,
		encodeFolioCode,
		folioDateStamp,
		formatBackupDate,
		parseFolioInput,
		type UrthFolio
	} from '../folio';
	import {
		getStorageHealth,
		loadVaultValue,
		requestPersistentStorage,
		writeVaultValue,
		type StorageHealth
	} from '../vault';

	const CHAR_KEY = 'characters.v1';
	const LANG_KEY = 'conlang.v1';
	const META_KEY = 'folio-meta';

	interface FolioMeta {
		lastBackupAt: number | null;
	}

	let {
		characters = null,
		languages = null,
		onImported
	}: {
		characters?: CharacterRecord[] | null;
		languages?: LanguageProject[] | null;
		onImported?: (result: { characters: CharacterRecord[]; languages: LanguageProject[] }) => void;
	} = $props();

	let storedCharacters = $state<CharacterRecord[]>([]);
	let storedLanguages = $state<LanguageProject[]>([]);
	let storedCharActiveId = $state('');
	let storedLangActiveId = $state('');
	let health = $state<StorageHealth>({
		mode: 'indexeddb',
		persistent: false,
		usage: null,
		quota: null,
		supported: false
	});
	let lastBackupAt = $state<number | null>(null);
	let ready = $state(false);
	let busy = $state(false);
	let status = $state('');
	let error = $state('');
	let pasteValue = $state('');
	let fileInput: HTMLInputElement | undefined = $state();

	const currentCharacters = $derived(characters ?? storedCharacters);
	const currentLanguages = $derived(languages ?? storedLanguages);
	const hasData = $derived(currentCharacters.length > 0 || currentLanguages.length > 0);
	const latestUpdate = $derived.by(() => {
		let latest = 0;
		for (const item of currentCharacters) latest = Math.max(latest, item.updatedAt || 0);
		for (const item of currentLanguages) latest = Math.max(latest, item.updatedAt || 0);
		return latest;
	});
	const needsBackup = $derived(hasData && latestUpdate > (lastBackupAt ?? 0));
	const modeLabel = $derived(
		health.mode === 'indexeddb'
			? 'IndexedDB vault'
			: health.mode === 'localstorage'
				? 'localStorage fallback'
				: 'No local storage'
	);
	const usageLabel = $derived(health.usage !== null ? `${formatBytes(health.usage)} used` : '');

	onMount(() => {
		void loadState();
	});

	async function loadState() {
		const [charResult, langResult, metaResult, healthResult] = await Promise.all([
			loadVaultValue<CharacterStore>(CHAR_KEY, CHARACTER_STORAGE_KEY),
			loadVaultValue<ConlangStore>(LANG_KEY, CONLANG_STORAGE_KEY),
			loadVaultValue<FolioMeta>(META_KEY),
			getStorageHealth()
		]);
		storedCharacters = charResult.value?.characters ?? [];
		storedCharActiveId = charResult.value?.activeId ?? '';
		storedLanguages = langResult.value?.projects ?? [];
		storedLangActiveId = langResult.value?.activeId ?? '';
		lastBackupAt = metaResult.value?.lastBackupAt ?? null;
		health = healthResult;
		ready = true;
	}

	function formatBytes(bytes: number): string {
		if (bytes < 1024) return `${bytes} B`;
		if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
		return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
	}

	async function markBackup() {
		const now = Date.now();
		lastBackupAt = now;
		await writeVaultValue(META_KEY, { lastBackupAt: now } satisfies FolioMeta);
	}

	async function copyToClipboard(text: string): Promise<boolean> {
		try {
			if (navigator.clipboard?.writeText) {
				await navigator.clipboard.writeText(text);
			} else {
				const helper = document.createElement('textarea');
				helper.value = text;
				document.body.appendChild(helper);
				helper.select();
				document.execCommand('copy');
				helper.remove();
			}
			return true;
		} catch {
			return false;
		}
	}

	function currentFolio(): UrthFolio {
		return createFolio(currentCharacters, currentLanguages);
	}

	async function exportHtml() {
		busy = true;
		error = '';
		try {
			const folio = currentFolio();
			downloadFolioFile(`urth-folio-${folioDateStamp()}.html`, buildFolioHtml(folio), 'text/html;charset=utf-8');
			await markBackup();
			status = 'Publishable folio downloaded. Open it offline, print it, publish it, or import it back later.';
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not build the folio.';
		} finally {
			busy = false;
		}
	}

	async function exportJson() {
		busy = true;
		error = '';
		try {
			const folio = currentFolio();
			downloadFolioFile(
				`urth-folio-${folioDateStamp()}.json`,
				JSON.stringify(folio, null, 2),
				'application/json;charset=utf-8'
			);
			await markBackup();
			status = 'Backup JSON downloaded. Keep it somewhere safe; it can be imported back with the restore panel.';
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not build the backup.';
		} finally {
			busy = false;
		}
	}

	async function copyCode() {
		busy = true;
		error = '';
		try {
			const folio = currentFolio();
			const code = await encodeFolioCode(folio);
			if (!(await copyToClipboard(code))) throw new Error('The browser would not copy to the clipboard.');
			await markBackup();
			const sizeNote =
				code.length > 16000
					? ' Large archive: some forum posts truncate long messages, so the `.html` or `.json` download is safer.'
					: '';
			status = `Restore code copied (${code.length.toLocaleString()} characters). Paste it into a forum DM, a private note, or back here to restore.${sizeNote}`;
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not create a restore code.';
		} finally {
			busy = false;
		}
	}

	async function copyForumPack() {
		busy = true;
		error = '';
		try {
			const folio = currentFolio();
			const code = await encodeFolioCode(folio);
			const pack = buildForumPack(folio, code);
			if (!(await copyToClipboard(pack))) throw new Error('The browser would not copy to the clipboard.');
			await markBackup();
			const sizeNote =
				code.length > 16000
					? ' Large archive: the forum may truncate this message; download the `.html` or `.json` folio instead.'
					: '';
			status = `Forum DM pack copied (${pack.length.toLocaleString()} characters). Paste it into a message to yourself or a trusted archivist on the forum.${sizeNote}`;
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not create the forum pack.';
		} finally {
			busy = false;
		}
	}

	async function askForPersistence() {
		error = '';
		const granted = await requestPersistentStorage();
		health = await getStorageHealth();
		status = granted
			? 'This browser granted persistent storage for the local vault.'
			: 'The browser did not grant persistent storage. Keep a folio export as your durable copy.';
	}

	function triggerFile() {
		fileInput?.click();
	}

	async function handleFile(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;
		const text = await file.text();
		await restoreFromText(text);
		input.value = '';
	}

	async function restorePasted() {
		const text = pasteValue;
		const ok = await restoreFromText(text);
		if (ok) pasteValue = '';
	}

	async function restoreFromText(text: string): Promise<boolean> {
		busy = true;
		error = '';
		status = 'Opening folio…';
		try {
			const imported = await parseFolioInput(text);
			const existingChars =
				characters ??
				(await loadVaultValue<CharacterStore>(CHAR_KEY, CHARACTER_STORAGE_KEY)).value?.characters ??
				[];
			const existingLangs =
				languages ??
				(await loadVaultValue<ConlangStore>(LANG_KEY, CONLANG_STORAGE_KEY)).value?.projects ?? [];
			const mergedCharacters = [...existingChars, ...imported.characters];
			const mergedLanguages = [...existingLangs, ...imported.languages];
			const charStore: CharacterStore = {
				version: CHARACTER_SCHEMA_VERSION,
				characters: mergedCharacters,
				activeId:
					imported.characters[0]?.id ?? storedCharActiveId ?? existingChars[0]?.id ?? mergedCharacters[0]?.id ?? ''
			};
			const langStore: ConlangStore = {
				version: CONLANG_SCHEMA_VERSION,
				projects: mergedLanguages,
				activeId:
					imported.languages[0]?.id ?? storedLangActiveId ?? existingLangs[0]?.id ?? mergedLanguages[0]?.id ?? ''
			};
			await writeVaultValue(CHAR_KEY, charStore);
			await writeVaultValue(LANG_KEY, langStore);
			storedCharacters = mergedCharacters;
			storedLanguages = mergedLanguages;
			storedCharActiveId = charStore.activeId;
			storedLangActiveId = langStore.activeId;
			onImported?.({ characters: mergedCharacters, languages: mergedLanguages });
			status = `Restored ${imported.characters.length} character${imported.characters.length === 1 ? '' : 's'} and ${imported.languages.length} language${imported.languages.length === 1 ? '' : 's'}. They were added alongside your existing work; nothing was overwritten.`;
			return true;
		} catch (err) {
			status = '';
			error = err instanceof Error ? err.message : 'Could not restore that folio.';
			return false;
		} finally {
			busy = false;
		}
	}
</script>

<section class="folio-panel" aria-labelledby="folio-title">
	<div class="folio-head">
		<div>
			<span class="small-caps">Urth Folio · backup &amp; transfer</span>
			<h2 id="folio-title" class="folio-title">Your work, portable.</h2>
		</div>
		{#if ready}
			<div class="folio-state" aria-live="polite">
				<p>
					<span class="vault-dot" class:ok={health.mode === 'indexeddb'}></span>
					{modeLabel}{#if usageLabel}{' '}·{' '}{usageLabel}{/if}
				</p>
				<p>
					{health.persistent ? 'Browser persistence granted.' : 'Browser may clear local data.'}
					Last folio: <strong>{formatBackupDate(lastBackupAt)}</strong>{#if needsBackup}{' '}·{' '}<span class="backup-flag">backup recommended</span>{/if}
				</p>
			</div>
		{/if}
	</div>

	<p class="folio-note">
		Characters and languages save in this browser’s local vault, but browser storage is not an archive.
		Export a folio often: one self-contained file carries every character and language, opens offline as a
		readable document, and can be imported back. A compact restore code can also be kept in a forum DM or
		trusted archive.
	</p>

	{#if ready && !health.persistent && health.supported}
		<p class="persist-row">
			<button class="link-button" type="button" onclick={askForPersistence}>
				Ask this browser to keep local data
			</button>
			<span>— browsers may still evict local data if storage runs low, so keep an exported folio.</span>
		</p>
	{/if}

	<div class="folio-actions">
		<button class="btn btn-yellow btn-sm" type="button" onclick={exportHtml} disabled={busy}>
			Download publishable folio (.html)
		</button>
		<button class="btn btn-light btn-sm" type="button" onclick={exportJson} disabled={busy}>
			Download backup (.json)
		</button>
		<button class="btn btn-light btn-sm" type="button" onclick={copyCode} disabled={busy}>
			Copy restore code
		</button>
		<button class="btn btn-light btn-sm" type="button" onclick={copyForumPack} disabled={busy}>
			Copy forum DM pack
		</button>
	</div>

	{#if status}
		<p class="folio-status" role="status">{status}</p>
	{/if}
	{#if error}
		<p class="folio-error" role="alert">{error}</p>
	{/if}

	<details class="restore-details">
		<summary>Restore or receive a folio</summary>
		<p class="restore-note">
			Choose a folio file (`.html`, `.json` or `.txt`) or paste a restore code from a forum DM. Restored
			items are added alongside what is already here; nothing is overwritten. Imported entries are local
			copies, not automatic canon.
		</p>
		<div class="restore-actions">
			<button class="btn btn-light btn-sm" type="button" onclick={triggerFile} disabled={busy}>
				Choose folio file
			</button>
			<input
				bind:this={fileInput}
				class="visually-hidden"
				type="file"
				accept=".html,.htm,.json,.txt,.folio,text/html,application/json,text/plain"
				onchange={handleFile}
				aria-label="Import a Urth Folio file"
			/>
		</div>
		<label class="restore-label" for="folio-paste">Or paste a restore code or forum pack</label>
		<textarea
			id="folio-paste"
			class="folio-textarea"
			rows="3"
			bind:value={pasteValue}
			placeholder="URTH-FOLIO-1:g:…"
			spellcheck="false"
		></textarea>
		<button
			class="btn btn-yellow btn-sm"
			type="button"
			onclick={restorePasted}
			disabled={busy || !pasteValue.trim()}
		>
			Restore pasted code
		</button>
	</details>

	<p class="folio-foot">
		After copying a forum pack, open a
		<a class="text-link" href="https://forum.theeastpacific.com/new-message" target="_blank" rel="noopener">new forum message ↗</a>
		and paste it into a message to yourself or a trusted archivist. The folio never leaves this browser until
		you copy or download it; no server stores it and no AI model touches it.
	</p>
</section>

<style>
	.folio-panel {
		margin-top: 14px;
		padding: 15px 18px 14px;
		border: 1px solid var(--line);
		background: #fff;
	}

	.folio-head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: 8px 24px;
	}

	.folio-title {
		margin: 3px 0 0;
		font-family: var(--font-display);
		font-size: 21px;
		font-weight: 900;
		line-height: 1.05;
		letter-spacing: -0.015em;
	}

	.folio-state {
		text-align: right;
	}

	.folio-state p {
		margin: 0;
		color: var(--muted);
		font-size: 11px;
		line-height: 1.6;
	}

	.vault-dot {
		display: inline-block;
		width: 6px;
		height: 6px;
		margin-right: 5px;
		border-radius: 50%;
		background: var(--muted);
		vertical-align: 1px;
	}

	.vault-dot.ok {
		background: var(--green);
	}

	.backup-flag {
		color: #7e1e1e;
		font-weight: 700;
	}

	@media (max-width: 680px) {
		.folio-state {
			text-align: left;
		}
	}

	.folio-note {
		max-width: 860px;
		margin: 9px 0 10px;
		color: var(--muted);
		font-size: 12.5px;
		line-height: 1.65;
	}

	.persist-row {
		margin: 0 0 10px;
		color: var(--muted);
		font-size: 11px;
		line-height: 1.5;
	}

	.link-button {
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--green);
		font: inherit;
		font-size: 11.5px;
		font-weight: 700;
		text-align: left;
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}

	.link-button:hover {
		color: var(--ink);
	}

	.folio-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 7px;
	}

	.folio-status,
	.folio-error {
		margin: 10px 0 0;
		font-size: 11.5px;
		line-height: 1.6;
	}

	.folio-status {
		color: var(--green);
		font-weight: 600;
	}

	.folio-error {
		color: #7e1e1e;
		font-weight: 600;
	}

	.restore-details {
		margin-top: 12px;
		padding-top: 10px;
		border-top: 1px solid var(--line);
	}

	.restore-details summary {
		color: var(--ink);
		font-size: 12px;
		font-weight: 700;
		cursor: pointer;
	}

	.restore-note {
		max-width: 820px;
		margin: 8px 0 9px;
		color: var(--muted);
		font-size: 11.5px;
		line-height: 1.6;
	}

	.restore-actions {
		margin-bottom: 10px;
	}

	.restore-label {
		display: block;
		margin-bottom: 4px;
		color: var(--muted);
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.folio-textarea {
		display: block;
		width: 100%;
		min-height: 64px;
		margin-bottom: 7px;
		padding: 8px 9px;
		border: 1px solid var(--line);
		border-radius: 2px;
		background: #fff;
		color: var(--ink);
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
		font-size: 11px;
		line-height: 1.5;
		resize: vertical;
	}

	.folio-textarea:focus {
		outline: 2px solid var(--green);
		outline-offset: 1px;
	}

	.folio-foot {
		margin: 11px 0 0;
		color: var(--muted);
		font-size: 10.5px;
		line-height: 1.6;
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}

	@media print {
		.folio-panel {
			display: none !important;
		}
	}
</style>
