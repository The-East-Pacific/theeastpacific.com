<script lang="ts">
	import { onMount } from 'svelte';
	import Seo from '../../../../../packages/ui/src/components/Seo.svelte';
	import SiteFooter from '../../../../../packages/ui/src/components/SiteFooter.svelte';
	import UrthHeader from '../../lib/components/UrthHeader.svelte';
	import FolioTransfer from '../../lib/components/FolioTransfer.svelte';
	import CourierPanel from '../../lib/components/CourierPanel.svelte';
	import {
		CHARACTER_FIELDS,
		CHARACTER_SCHEMA_VERSION,
		CHARACTER_SECTIONS,
		CHARACTER_STORAGE_KEY,
		characterFilledCount,
		characterFilename,
		characterMarkdown,
		characterName,
		createBlankCharacter,
		downloadJsonFile,
		duplicateCharacter,
		exportCharacterEnvelope,
		importCharacter,
		sectionFilledCount,
		type CharacterRecord,
		type CharacterStore
	} from '../../lib/characters';
	import { loadVaultValue, writeVaultValue, type VaultMode } from '../../lib/vault';

	let loaded = $state(false);
	let characters = $state<CharacterRecord[]>([]);
	let activeId = $state('');
	let view = $state<'edit' | 'sheet'>('edit');
	let sectionId = $state('information');
	let saveFailed = $state(false);
	let storageMode = $state<VaultMode>('indexeddb');
	let notice = $state('');
	let noticeTimer: number | undefined;
	let importError = $state('');
	let copied = $state(false);
	let importFileInput: HTMLInputElement | undefined = $state();

	const active = $derived(characters.find((character) => character.id === activeId) ?? characters[0] ?? null);
	const section = $derived(CHARACTER_SECTIONS.find((item) => item.id === sectionId) ?? CHARACTER_SECTIONS[0]);
	const filledCount = $derived(active ? characterFilledCount(active) : 0);
	const totalFields = CHARACTER_FIELDS.length;
	const sheetSections = $derived(
		active
			? CHARACTER_SECTIONS.map((item) => ({
					...item,
					filled: item.fields.filter(
						(field) => field.key !== 'name' && Boolean(active.fields[field.key]?.trim())
					)
				})).filter((item) => item.filled.length > 0)
			: []
	);
	const hasSheetDetail = $derived(sheetSections.length > 0);

	onMount(() => {
		void initialize();
	});

	async function initialize() {
		const result = await loadVaultValue<CharacterStore>('characters.v1', CHARACTER_STORAGE_KEY);
		if (result.value?.characters?.length) {
			characters = result.value.characters;
			activeId = result.value.activeId || characters[0]?.id || '';
		} else {
			const blank = createBlankCharacter();
			characters = [blank];
			activeId = blank.id;
		}
		storageMode = result.mode;
		loaded = true;
	}

	$effect(() => {
		if (!loaded) return;
		const snapshot = $state.snapshot({
			version: CHARACTER_SCHEMA_VERSION,
			characters,
			activeId
		}) as CharacterStore;
		void writeVaultValue('characters.v1', snapshot).then((mode) => {
			storageMode = mode;
			saveFailed = mode === 'unavailable';
		});
	});

	function handleFolioImport(result: { characters: CharacterRecord[] }) {
		const previousIds = new Set(characters.map((character) => character.id));
		characters = result.characters;
		const imported = result.characters.find((character) => !previousIds.has(character.id));
		if (imported) {
			activeId = imported.id;
			view = 'edit';
			sectionId = 'information';
		} else if (!characters.some((character) => character.id === activeId) && characters.length) {
			activeId = characters[0].id;
		}
	}

	function handleSyncReplace(result: { characters: CharacterRecord[] }) {
		characters = result.characters;
		if (!characters.some((character) => character.id === activeId)) {
			activeId = characters[0]?.id ?? '';
			view = 'edit';
			sectionId = 'information';
		}
	}

	const storageLabel = $derived(
		storageMode === 'indexeddb'
			? 'IndexedDB vault'
			: storageMode === 'localstorage'
				? 'localStorage fallback'
				: 'local storage'
	);

	function notify(message: string) {
		notice = message;
		if (noticeTimer) window.clearTimeout(noticeTimer);
		noticeTimer = window.setTimeout(() => {
			notice = '';
		}, 3200);
	}

	function switchCharacter(id: string) {
		activeId = id;
		view = 'edit';
		sectionId = 'information';
		copied = false;
		importError = '';
	}

	function updateField(key: string, value: string) {
		const index = characters.findIndex((character) => character.id === activeId);
		if (index === -1) return;
		const current = characters[index];
		characters[index] = {
			...current,
			fields: { ...current.fields, [key]: value },
			updatedAt: Date.now()
		};
	}

	function createCharacter() {
		const character = createBlankCharacter();
		characters.push(character);
		activeId = character.id;
		view = 'edit';
		sectionId = 'information';
		importError = '';
		notify('New character sheet created.');
	}

	function duplicateActive() {
		if (!active) return;
		const copy = duplicateCharacter(active);
		characters.push(copy);
		activeId = copy.id;
		view = 'edit';
		sectionId = 'information';
		notify('Character duplicated. The copy is yours to edit.');
	}

	function deleteActive() {
		if (!active) return;
		if (
			!window.confirm(
				`Delete “${characterName(active)}” from this browser? Export the sheet first if you want a backup.`
			)
		) {
			return;
		}
		characters = characters.filter((character) => character.id !== active.id);
		if (!characters.length) characters = [createBlankCharacter()];
		activeId = characters[0].id;
		view = 'edit';
		sectionId = 'information';
		notify('Character deleted from this browser.');
	}

	function chooseSection(id: string) {
		sectionId = id;
	}

	function stepSection(delta: number) {
		const index = CHARACTER_SECTIONS.findIndex((item) => item.id === sectionId);
		const next = Math.min(CHARACTER_SECTIONS.length - 1, Math.max(0, index + delta));
		sectionId = CHARACTER_SECTIONS[next].id;
	}

	function openSheet() {
		view = 'sheet';
		copied = false;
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

	async function copySheet() {
		if (!active) return;
		if (await copyToClipboard(characterMarkdown(active))) {
			copied = true;
			notify('Character sheet copied as Markdown.');
			window.setTimeout(() => (copied = false), 2200);
		}
	}

	function downloadCharacter() {
		if (!active) return;
		downloadJsonFile(characterFilename(active), JSON.stringify(exportCharacterEnvelope(active), null, 2));
		notify('Character JSON downloaded.');
	}

	function triggerImport() {
		importFileInput?.click();
	}

	async function handleImport(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;
		importError = '';
		try {
			const parsed = JSON.parse(await file.text()) as unknown;
			const character = importCharacter(parsed);
			characters.push(character);
			activeId = character.id;
			view = 'edit';
			sectionId = 'information';
			notify(`Imported “${characterName(character)}”.`);
		} catch (error) {
			importError = error instanceof Error ? error.message : 'Could not read that character file.';
		} finally {
			input.value = '';
		}
	}
</script>

<Seo
	title="Character Builder — people of Urth"
	description="A local character sheet for Urth: identity, appearance, personality, gear, history and connections. Export as JSON or Markdown."
	url="https://urth.tep.one/characters"
/>

<UrthHeader active="/characters" />

<main class="characters-page">
	<div class="wrap">
		<header class="page-head">
			<span class="small-caps">Character Builder · Urth</span>
			<h1 class="display-title">People of Urth.</h1>
			<p class="lede">
				A character sheet rebuilt for the site: keep as many people as you like, fill in only what
				the story needs, and carry a clean sheet into the forum or a scene. Everything saves in this
				browser; nothing is sent anywhere and no AI writes for you.
			</p>
		</header>

		{#if !loaded}
			<p class="loading-note">Opening your character shelf…</p>
		{:else if active}
			<div class="workbar">
				<div class="workbar-field">
					<label for="character-select">Character</label>
					<select
						id="character-select"
						value={activeId}
						onchange={(event) => switchCharacter(event.currentTarget.value)}
					>
						{#each characters as item (item.id)}
							<option value={item.id}>{characterName(item)}</option>
						{/each}
					</select>
				</div>
				<div class="workbar-actions">
					<button class="btn btn-yellow btn-sm" type="button" onclick={createCharacter}>New character</button>
					<button class="btn btn-light btn-sm" type="button" onclick={duplicateActive}>Duplicate</button>
					<button class="btn btn-light btn-sm" type="button" onclick={downloadCharacter}>Export JSON</button>
					<button class="btn btn-light btn-sm" type="button" onclick={triggerImport}>Import</button>
					<button class="btn btn-light btn-sm" type="button" onclick={deleteActive}>Delete</button>
				</div>
				<p class="save-note" role="status">
					{#if saveFailed}
						Could not save to this browser — download a Urth Folio below before closing.
					{:else if notice}
						{notice}
					{:else}
						Saved in {storageLabel}{' '}· download a Urth Folio below for a durable copy.
					{/if}
				</p>
			</div>
			<input
				bind:this={importFileInput}
				class="visually-hidden"
				type="file"
				accept=".json,application/json"
				onchange={handleImport}
				aria-label="Import a character JSON file"
			/>

			{#if importError}
				<p class="inline-error" role="alert">{importError}</p>
			{/if}

			<FolioTransfer characters={characters} onImported={handleFolioImport} />
			<CourierPanel characters={characters} onDataReplaced={handleSyncReplace} />

			<div class="character-titlebar">
				<div>
					<span class="small-caps">Character sheet</span>
					<h2 class="character-name">{characterName(active)}</h2>
					<p class="fill-line">{filledCount} of {totalFields} fields filled</p>
				</div>
				<div class="mode-switch" role="group" aria-label="Character builder mode">
					<button
						class="mode-button"
						class:active={view === 'edit'}
						type="button"
						aria-pressed={view === 'edit'}
						onclick={() => (view = 'edit')}
					>
						Edit sheet
					</button>
					<button
						class="mode-button"
						class:active={view === 'sheet'}
						type="button"
						aria-pressed={view === 'sheet'}
						onclick={openSheet}
					>
						Preview sheet
					</button>
				</div>
			</div>

			{#if view === 'edit'}
				<div class="edit-layout">
					<aside class="section-rail" aria-label="Character sections">
						<span class="small-caps">Sections</span>
						<nav class="section-list">
							{#each CHARACTER_SECTIONS as item (item.id)}
								{@const count = sectionFilledCount(active, item)}
								<button
									class="section-button"
									class:active={sectionId === item.id}
									type="button"
									aria-current={sectionId === item.id ? 'true' : undefined}
									onclick={() => chooseSection(item.id)}
								>
									<span class="section-roman">{item.roman}</span>
									<span class="section-label">{item.label}</span>
									<span class="section-count">{count}/{item.fields.length}</span>
								</button>
							{/each}
						</nav>
						<p class="rail-note">
							Filled fields save as you type. Empty fields are simply left off the preview and
							copied sheet.
						</p>
					</aside>

					<section class="form-section" aria-labelledby="section-heading">
						<header class="form-head">
							<span class="small-caps">Section {section.roman} of VI</span>
							<h3 id="section-heading" class="section-title">{section.title}</h3>
							<p class="section-intro">{section.intro}</p>
						</header>
						<div class="field-list">
							{#each section.fields as field (field.key)}
								<div class="char-field" class:wide={field.multiline}>
									<label for={`field-${field.key}`}>
										{field.label}{#if field.optional}<span>optional</span>{/if}
									</label>
									{#if field.hint}
										<p class="field-hint">{field.hint}</p>
									{/if}
									{#if field.multiline}
										<textarea
											id={`field-${field.key}`}
											rows={field.key === 'background' ? 5 : 2}
											value={active.fields[field.key] ?? ''}
											placeholder={field.placeholder ?? ''}
											oninput={(event) => updateField(field.key, event.currentTarget.value)}
										></textarea>
									{:else}
										<input
											id={`field-${field.key}`}
											type="text"
											value={active.fields[field.key] ?? ''}
											placeholder={field.placeholder ?? ''}
											autocomplete="off"
											oninput={(event) => updateField(field.key, event.currentTarget.value)}
										/>
									{/if}
								</div>
							{/each}
						</div>
						<div class="form-nav">
							<button
								class="btn btn-light btn-sm"
								type="button"
								disabled={sectionId === CHARACTER_SECTIONS[0].id}
								onclick={() => stepSection(-1)}
							>
								← Previous section
							</button>
							{#if sectionId === CHARACTER_SECTIONS[CHARACTER_SECTIONS.length - 1].id}
								<button class="btn btn-yellow btn-sm" type="button" onclick={openSheet}>Preview sheet</button>
							{:else}
								<button class="btn btn-yellow btn-sm" type="button" onclick={() => stepSection(1)}>
									Next section →
								</button>
							{/if}
						</div>
					</section>
				</div>
			{:else}
				<div class="sheet-toolbar">
					<button class="btn btn-light btn-sm" type="button" onclick={() => (view = 'edit')}>← Back to editor</button>
					<button class="btn btn-yellow btn-sm" type="button" onclick={copySheet}>{copied ? 'Copied' : 'Copy Markdown'}</button>
					<button class="btn btn-light btn-sm" type="button" onclick={downloadCharacter}>Download JSON</button>
					<button class="btn btn-light btn-sm" type="button" onclick={() => window.print()}>Print / Save PDF</button>
				</div>

				<article class="sheet-paper">
					<header class="sheet-head">
						<span class="small-caps">Character sheet · Urth</span>
						<h2>{characterName(active)}</h2>
						{#if active.fields.nickname?.trim() || active.fields.species?.trim() || active.fields.occupation?.trim()}
							<p class="sheet-summary">
								{[active.fields.nickname?.trim() ? `“${active.fields.nickname.trim()}”` : '', active.fields.species?.trim(), active.fields.occupation?.trim()]
									.filter(Boolean)
									.join(' · ')}
							</p>
						{/if}
					</header>

					{#if hasSheetDetail}
						{#each sheetSections as item (item.id)}
							<section class="sheet-section">
								<h3>{item.title}</h3>
								<dl class="sheet-fields">
									{#each item.filled as field (field.key)}
										<div>
											<dt>{field.label}</dt>
											<dd>{active.fields[field.key].trim()}</dd>
										</div>
									{/each}
								</dl>
							</section>
						{/each}
					{:else}
						<p class="sheet-empty">
							No details filled in yet. Add a few fields in the editor — they will appear here as a
							clean sheet.
						</p>
					{/if}
				</article>
			{/if}
		{:else}
			<div class="empty-state">
				<p>No characters are open.</p>
				<button class="btn btn-yellow" type="button" onclick={createCharacter}>Start a new character</button>
			</div>
		{/if}

		<p class="source-note">
			Character sheets live in this browser’s local vault (IndexedDB with localStorage fallback) until
			you export them. The fields follow the community’s forum character form, with a few optional
			additions. No AI model is used to write, change or score a character.
		</p>
	</div>
</main>

<SiteFooter />

<style>
	.characters-page {
		padding: 32px 0 46px;
	}

	@media (min-width: 800px) {
		.characters-page {
			padding: 42px 0 56px;
		}
	}

	.page-head {
		padding-bottom: 18px;
		border-bottom: 1px solid var(--line);
	}

	.page-head .display-title {
		margin-top: 8px;
	}

	.loading-note {
		margin: 28px 0;
		color: var(--muted);
		font-size: 13px;
	}

	.workbar {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 10px 14px;
		padding: 16px 0 10px;
		border-bottom: 1px solid var(--line);
	}

	.workbar-field {
		display: flex;
		flex-direction: column;
		gap: 5px;
		min-width: min(100%, 230px);
	}

	.workbar-field label,
	.char-field label {
		color: var(--muted);
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.workbar-field select {
		min-height: 34px;
		padding: 0 8px;
		border: 1px solid var(--line);
		border-radius: 2px;
		background: #fff;
		color: var(--ink);
		font: inherit;
		font-size: 13px;
	}

	.workbar-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.save-note {
		flex: 1 1 260px;
		margin: 0;
		color: var(--muted);
		font-size: 11px;
		line-height: 1.5;
		text-align: right;
	}

	@media (max-width: 720px) {
		.save-note {
			text-align: left;
			flex-basis: 100%;
		}
	}

	.inline-error {
		margin: 10px 0;
		color: #7e1e1e;
		font-size: 12.5px;
		font-weight: 600;
		line-height: 1.5;
	}

	.character-titlebar {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 12px 24px;
		padding: 18px 0 14px;
		border-bottom: 1px solid var(--ink);
	}

	@media (max-width: 520px) {
		.character-titlebar {
			flex-direction: column;
			align-items: flex-start;
		}
	}

	.character-name {
		margin: 3px 0 2px;
		font-family: var(--font-display);
		font-size: clamp(26px, 3.6vw, 34px);
		font-weight: 900;
		line-height: 1.05;
		letter-spacing: -0.025em;
		overflow-wrap: anywhere;
	}

	.fill-line {
		margin: 0;
		color: var(--muted);
		font-size: 11.5px;
	}

	.mode-switch {
		display: flex;
		gap: 16px;
	}

	.mode-button {
		padding: 5px 0 4px;
		border: 0;
		border-bottom: 2px solid transparent;
		background: transparent;
		color: var(--muted);
		font: inherit;
		font-size: 12px;
		font-weight: 700;
		cursor: pointer;
	}

	.mode-button:hover {
		color: var(--ink);
	}

	.mode-button.active {
		border-bottom-color: var(--green);
		color: var(--ink);
	}

	.mode-button:focus-visible,
	.section-button:focus-visible,
	.btn:focus-visible {
		outline: 2px solid var(--green);
		outline-offset: 2px;
	}

	.edit-layout {
		display: grid;
		grid-template-columns: 1fr;
		gap: 22px;
		margin-top: 20px;
		align-items: start;
	}

	@media (min-width: 840px) {
		.edit-layout {
			grid-template-columns: 210px minmax(0, 1fr);
			gap: 38px;
		}
	}

	.section-rail {
		min-width: 0;
	}

	@media (min-width: 840px) {
		.section-rail {
			position: sticky;
			top: 18px;
		}
	}

	.section-list {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0 16px;
		margin-top: 7px;
		border-top: 1px solid var(--line);
	}

	@media (min-width: 840px) {
		.section-list {
			grid-template-columns: 1fr;
		}
	}

	.section-button {
		display: flex;
		align-items: baseline;
		gap: 7px;
		width: 100%;
		padding: 8px 0;
		border: 0;
		border-bottom: 1px solid var(--line);
		background: transparent;
		color: var(--muted);
		font: inherit;
		font-size: 12px;
		text-align: left;
		cursor: pointer;
	}

	.section-button:hover {
		color: var(--ink);
	}

	.section-button.active {
		color: var(--ink);
	}

	.section-button.active .section-label {
		color: var(--green);
		font-weight: 700;
	}

	.section-roman {
		flex: 0 0 22px;
		color: var(--green);
		font-size: 9.5px;
		font-weight: 800;
		letter-spacing: 0.06em;
	}

	.section-label {
		flex: 1;
	}

	.section-count {
		flex: 0 0 auto;
		font-size: 10px;
		font-variant-numeric: tabular-nums;
	}

	.rail-note {
		margin: 12px 0 0;
		color: var(--muted);
		font-size: 10.5px;
		line-height: 1.6;
	}

	.form-section {
		min-width: 0;
	}

	.form-head {
		margin-bottom: 14px;
		padding-bottom: 12px;
		border-bottom: 1px solid var(--line);
	}

	.form-head .section-title {
		margin-top: 4px;
	}

	.section-intro {
		max-width: 620px;
		margin: 0;
		color: var(--muted);
		font-size: 12.5px;
		line-height: 1.65;
	}

	.field-list {
		display: grid;
		grid-template-columns: 1fr;
		gap: 13px 20px;
	}

	@media (min-width: 700px) {
		.field-list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.char-field.wide {
			grid-column: 1 / -1;
		}
	}

	.char-field {
		display: flex;
		flex-direction: column;
		gap: 4px;
		min-width: 0;
	}

	.char-field label {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 6px;
	}

	.char-field label span {
		font-weight: 600;
		letter-spacing: 0.03em;
		text-transform: none;
	}

	.field-hint {
		margin: 0;
		color: var(--muted);
		font-size: 11px;
		line-height: 1.5;
	}

	.char-field input,
	.char-field textarea {
		width: 100%;
		border: 1px solid var(--line);
		border-radius: 2px;
		background: #fff;
		color: var(--ink);
		font: inherit;
		font-size: 13px;
	}

	.char-field input {
		min-height: 36px;
		padding: 0 9px;
	}

	.char-field textarea {
		min-height: 58px;
		padding: 8px 9px;
		line-height: 1.55;
		resize: vertical;
	}

	.char-field input:focus,
	.char-field textarea:focus,
	.workbar-field select:focus {
		outline: 2px solid var(--green);
		outline-offset: 1px;
	}

	.form-nav {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 8px;
		margin-top: 20px;
		padding-top: 14px;
		border-top: 1px solid var(--line);
	}

	.form-nav .btn:disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}

	.sheet-toolbar {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 18px 0 14px;
	}

	.sheet-paper {
		padding: 22px 24px 26px;
		border: 1px solid var(--line);
		background: #fff;
	}

	@media (min-width: 800px) {
		.sheet-paper {
			padding: 30px 38px 34px;
		}
	}

	.sheet-head {
		padding-bottom: 14px;
		border-bottom: 1px solid var(--ink);
	}

	.sheet-head h2 {
		margin: 5px 0 4px;
		font-family: var(--font-display);
		font-size: clamp(30px, 4.5vw, 42px);
		font-weight: 900;
		line-height: 1;
		letter-spacing: -0.025em;
		overflow-wrap: anywhere;
	}

	.sheet-summary {
		margin: 0;
		color: var(--muted);
		font-size: 12.5px;
		line-height: 1.5;
	}

	.sheet-section {
		padding-top: 16px;
		margin-top: 16px;
		border-top: 1px solid var(--line);
	}

	.sheet-section:first-of-type {
		border-top: 0;
	}

	.sheet-section h3 {
		margin: 0 0 7px;
		font-family: var(--font-display);
		font-size: 21px;
		font-weight: 900;
		line-height: 1.05;
		letter-spacing: -0.015em;
	}

	.sheet-fields {
		margin: 0;
	}

	.sheet-fields > div {
		display: grid;
		grid-template-columns: 1fr;
		gap: 2px 20px;
		padding: 7px 0;
		border-bottom: 1px dotted var(--line);
	}

	@media (min-width: 680px) {
		.sheet-fields > div {
			grid-template-columns: 150px minmax(0, 1fr);
		}
	}

	.sheet-fields dt {
		color: var(--muted);
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.08em;
		line-height: 1.55;
		text-transform: uppercase;
	}

	.sheet-fields dd {
		margin: 0;
		font-size: 13px;
		line-height: 1.6;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.sheet-empty {
		margin: 18px 0 0;
		color: var(--muted);
		font-size: 13px;
		line-height: 1.65;
	}

	.empty-state {
		margin-top: 22px;
		padding: 18px;
		border: 1px solid var(--line);
		background: #fff;
	}

	.empty-state p {
		margin: 0 0 10px;
		color: var(--muted);
		font-size: 13px;
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}

	.source-note {
		margin-top: 30px;
		padding-top: 13px;
		border-top: 1px solid var(--line);
		color: var(--muted);
		font-size: 11.5px;
		line-height: 1.65;
	}

	@media print {
		:global(header.masthead),
		:global(footer.footer),
		.workbar,
		.character-titlebar,
		.sheet-toolbar,
		.source-note,
		.page-head {
			display: none !important;
		}

		.sheet-paper {
			padding: 0;
			border: 0;
		}

		.characters-page {
			padding: 0;
		}
	}
</style>
