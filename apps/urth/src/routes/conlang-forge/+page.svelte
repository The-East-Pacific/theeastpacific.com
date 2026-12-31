<script lang="ts">
	import { onMount } from 'svelte';
	import Seo from '../../../../../packages/ui/src/components/Seo.svelte';
	import SiteFooter from '../../../../../packages/ui/src/components/SiteFooter.svelte';
	import UrthHeader from '../../lib/components/UrthHeader.svelte';
	import FolioTransfer from '../../lib/components/FolioTransfer.svelte';
	import CourierPanel from '../../lib/components/CourierPanel.svelte';
	import {
		CONLANG_SCHEMA_VERSION,
		CONLANG_STORAGE_KEY,
		DICTIONARY_BLUEPRINT,
		ENTRY_KINDS,
		ENTRY_KIND_HELP,
		ENTRY_STATUSES,
		ENTRY_STATUS_HELP,
		PARTS_OF_SPEECH,
		WORD_ORDERS,
		createBlankProject,
		createLexiconEntry,
		createPackilvanianStarter,
		defaultConlangStore,
		dictionaryCsv,
		dictionaryMarkdown,
		downloadTextFile,
		duplicateProject,
		exportProjectEnvelope,
		generateNames,
		importProject,
		listToText,
		newSeed,
		parseEndingList,
		parseSoundList,
		projectWordCounts,
		slugifyFilename,
		sortedLexicon,
		type ConlangStore,
		type EntryKind,
		type EntryStatus,
		type LanguageProject,
		type LexiconEntry
	} from '../../lib/conlang';
	import { loadVaultValue, writeVaultValue, type VaultMode } from '../../lib/vault';

	type Tab = 'desk' | 'sounds' | 'dictionary' | 'grammar' | 'names' | 'export';
	type ListField = 'onsets' | 'shortVowels' | 'longVowels' | 'codas' | 'nameEndings';

	const TABS: Array<{ id: Tab; label: string }> = [
		{ id: 'desk', label: 'Desk' },
		{ id: 'sounds', label: 'Sounds & spelling' },
		{ id: 'dictionary', label: 'Dictionary' },
		{ id: 'grammar', label: 'Grammar & notes' },
		{ id: 'names', label: 'Name forge' },
		{ id: 'export', label: 'Export & blueprint' }
	];

	let loaded = $state(false);
	let projects = $state<LanguageProject[]>([]);
	let activeId = $state('');
	let tab = $state<Tab>('desk');
	let saveFailed = $state(false);
	let storageMode = $state<VaultMode>('indexeddb');
	let notice = $state('');
	let noticeTimer: number | undefined;
	let importError = $state('');
	let importFileInput: HTMLInputElement | undefined = $state();

	let entryDraft = $state<LexiconEntry | null>(null);
	let editingId = $state<string | null>(null);
	let entryError = $state('');
	let dictionarySearch = $state('');
	let kindFilter = $state<'all' | EntryKind>('all');
	let statusFilter = $state<'all' | EntryStatus>('all');

	let nameKind = $state<'place' | 'person'>('place');
	let nameEnding = $state('');
	let nameSyllables = $state(3);
	let generatedNames = $state<string[]>([]);
	let nameWarning = $state<string | null>(null);
	let namesCopied = $state(false);

	const active = $derived(projects.find((project) => project.id === activeId) ?? projects[0] ?? null);
	const counts = $derived(
		active ? projectWordCounts(active) : { total: 0, draft: 0, 'source-backed': 0, reviewed: 0 }
	);

	const visibleEntries = $derived.by(() => {
		if (!active) return [];
		const needle = dictionarySearch.trim().toLowerCase();
		return sortedLexicon(active).filter((entry) => {
			if (kindFilter !== 'all' && entry.kind !== kindFilter) return false;
			if (statusFilter !== 'all' && entry.status !== statusFilter) return false;
			if (!needle) return true;
			return [entry.headword, entry.gloss, entry.notes, entry.romanization, entry.ipa, entry.partOfSpeech, entry.sourceLabel]
				.join(' ')
				.toLowerCase()
				.includes(needle);
		});
	});

	onMount(() => {
		void initialize();
	});

	async function initialize() {
		const result = await loadVaultValue<ConlangStore>('conlang.v1', CONLANG_STORAGE_KEY);
		if (result.value?.projects?.length) {
			projects = result.value.projects;
			activeId = result.value.activeId || projects[0]?.id || '';
		} else {
			const store = defaultConlangStore();
			projects = store.projects;
			activeId = store.activeId;
		}
		nameEnding = projects.find((project) => project.id === activeId)?.nameEndings[0] ?? '';
		storageMode = result.mode;
		loaded = true;
	}

	$effect(() => {
		if (!loaded) return;
		const snapshot = $state.snapshot({
			version: CONLANG_SCHEMA_VERSION,
			projects,
			activeId
		}) as ConlangStore;
		void writeVaultValue('conlang.v1', snapshot).then((mode) => {
			storageMode = mode;
			saveFailed = mode === 'unavailable';
		});
	});

	function handleFolioImport(result: { languages: LanguageProject[] }) {
		const previousIds = new Set(projects.map((project) => project.id));
		projects = result.languages;
		const imported = result.languages.find((project) => !previousIds.has(project.id));
		if (imported) {
			switchProject(imported.id);
			tab = 'desk';
		} else if (!projects.some((project) => project.id === activeId) && projects.length) {
			switchProject(projects[0].id);
		}
	}

	function handleSyncReplace(result: { languages: LanguageProject[] }) {
		const previousActive = activeId;
		projects = result.languages;
		resetTransient();
		const current = projects.find((project) => project.id === previousActive) ?? projects[0] ?? null;
		activeId = current?.id ?? '';
		nameEnding = current?.nameEndings[0] ?? '';
		if (!current) tab = 'desk';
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

	function resetTransient() {
		entryDraft = null;
		editingId = null;
		entryError = '';
		dictionarySearch = '';
		kindFilter = 'all';
		statusFilter = 'all';
		generatedNames = [];
		nameWarning = null;
		namesCopied = false;
		importError = '';
	}

	function switchProject(id: string) {
		activeId = id;
		resetTransient();
		const project = projects.find((item) => item.id === id);
		nameEnding = project?.nameEndings[0] ?? '';
	}

	function selectTab(next: Tab) {
		tab = next;
		if (next === 'names') {
			if (!active) return;
			if (!active.nameEndings.includes(nameEnding)) nameEnding = active.nameEndings[0] ?? '';
			if (!generatedNames.length && !nameWarning) forgeNames();
		}
	}

	function createProject() {
		const project = createBlankProject(Date.now(), `New language ${projects.length + 1}`);
		projects.push(project);
		activeId = project.id;
		resetTransient();
		nameEnding = '';
		tab = 'desk';
		notify('New language project created.');
	}

	function duplicateActive() {
		if (!active) return;
		const copy = duplicateProject(active);
		projects.push(copy);
		activeId = copy.id;
		resetTransient();
		nameEnding = copy.nameEndings[0] ?? '';
		tab = 'desk';
		notify('Language duplicated. The copy is yours to edit.');
	}

	function deleteActive() {
		if (!active) return;
		if (
			!window.confirm(
				`Delete “${active.name || 'this language'}” and its dictionary from this browser? Export it first if you want a backup.`
			)
		) {
			return;
		}
		projects = projects.filter((project) => project.id !== active.id);
		if (!projects.length) {
			const replacement = createBlankProject(Date.now(), 'Untitled language');
			projects = [replacement];
		}
		activeId = projects[0].id;
		resetTransient();
		nameEnding = projects[0].nameEndings[0] ?? '';
		tab = 'desk';
		notify('Language deleted from this browser.');
	}

	function restoreStarter() {
		const existing = projects.find((project) => project.id === 'lang-packilvanian-starter');
		if (existing) {
			switchProject(existing.id);
			notify('Packilvanian starter opened.');
			return;
		}
		const starter = createPackilvanianStarter();
		projects.push(starter);
		switchProject(starter.id);
		tab = 'desk';
		notify('Packilvanian starter added.');
	}

	function patchActive(patch: Partial<LanguageProject>) {
		const index = projects.findIndex((project) => project.id === activeId);
		if (index === -1) return;
		projects[index] = { ...projects[index], ...patch, updatedAt: Date.now() };
	}

	function setListField(field: ListField, value: string) {
		const parsed = field === 'nameEndings' ? parseEndingList(value) : parseSoundList(value);
		const patch: Partial<LanguageProject> = {};
		patch[field] = parsed;
		patchActive(patch);
	}

	function setDraft(patch: Partial<LexiconEntry>) {
		if (!entryDraft) return;
		entryDraft = { ...entryDraft, ...patch };
	}

	function openNewEntry() {
		if (!active) return;
		editingId = null;
		entryError = '';
		entryDraft = createLexiconEntry({
			status: 'draft',
			sourceLabel: active.sourceLabel,
			sourceUrl: active.sourceUrl,
			sourceRevision: active.sourceRevision
		});
	}

	function openEditEntry(entry: LexiconEntry) {
		editingId = entry.id;
		entryError = '';
		entryDraft = { ...entry };
	}

	function closeEntryEditor() {
		entryDraft = null;
		editingId = null;
		entryError = '';
	}

	function saveEntry() {
		if (!active || !entryDraft) return;
		const headword = entryDraft.headword.trim();
		const gloss = entryDraft.gloss.trim();
		if (!headword) {
			entryError = 'Add a headword before saving.';
			return;
		}
		if (!gloss) {
			entryError = 'Add at least one meaning or gloss before saving.';
			return;
		}
		const wasEditing = editingId !== null;
		const saved: LexiconEntry = {
			...entryDraft,
			headword,
			gloss,
			romanization: entryDraft.romanization.trim(),
			ipa: entryDraft.ipa.trim(),
			partOfSpeech: entryDraft.partOfSpeech.trim(),
			notes: entryDraft.notes.trim(),
			example: entryDraft.example.trim(),
			exampleTranslation: entryDraft.exampleTranslation.trim(),
			sourceLabel: entryDraft.sourceLabel.trim(),
			sourceUrl: entryDraft.sourceUrl.trim(),
			sourceRevision: entryDraft.sourceRevision.trim(),
			updatedAt: Date.now()
		};
		const lexicon = wasEditing
			? active.lexicon.map((item) => (item.id === editingId ? saved : item))
			: [...active.lexicon, saved];
		patchActive({ lexicon });
		closeEntryEditor();
		notify(wasEditing ? 'Dictionary entry updated.' : 'Word added to the dictionary.');
	}

	function deleteEntry() {
		if (!active || !entryDraft || !editingId) return;
		if (!window.confirm(`Delete “${entryDraft.headword || 'this entry'}” from the dictionary?`)) return;
		patchActive({ lexicon: active.lexicon.filter((item) => item.id !== editingId) });
		closeEntryEditor();
		notify('Dictionary entry deleted.');
	}

	function forgeNames() {
		if (!active) return;
		const result = generateNames(active, {
			kind: nameKind,
			ending: nameKind === 'place' ? nameEnding : '',
			syllables: nameSyllables,
			seed: newSeed()
		});
		generatedNames = result.names;
		nameWarning = result.warning;
		namesCopied = false;
	}

	function isNameKept(name: string): boolean {
		if (!active) return false;
		return active.lexicon.some((entry) => entry.headword.toLowerCase() === name.toLowerCase());
	}

	function keepName(name: string) {
		if (!active) return;
		if (isNameKept(name)) {
			notify(`“${name}” is already in the dictionary.`);
			return;
		}
		const entry = createLexiconEntry({
			headword: name,
			kind: 'name',
			partOfSpeech: 'proper noun',
			gloss: nameKind === 'place' ? 'Place name' : 'Personal name',
			notes: 'Kept from the Name forge; generated from this language’s sound rules.',
			status: 'draft',
			sourceLabel: active.sourceLabel,
			sourceUrl: active.sourceUrl,
			sourceRevision: active.sourceRevision
		});
		patchActive({ lexicon: [...active.lexicon, entry] });
		notify(`“${name}” kept as a draft name entry.`);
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

	async function copyGeneratedNames() {
		if (!generatedNames.length) return;
		if (await copyToClipboard(generatedNames.join('\n'))) {
			namesCopied = true;
			window.setTimeout(() => (namesCopied = false), 2200);
		}
	}

	async function copyDictionaryMarkdown() {
		if (!active) return;
		if (await copyToClipboard(dictionaryMarkdown(active))) notify('Dictionary copied as Markdown.');
	}

	function baseFilename(): string {
		return active ? slugifyFilename(active.name) : 'language';
	}

	function downloadProject() {
		if (!active) return;
		downloadTextFile(
			`${baseFilename()}-project.json`,
			JSON.stringify(exportProjectEnvelope(active), null, 2),
			'application/json;charset=utf-8'
		);
		notify('Project JSON downloaded.');
	}

	function downloadCsv() {
		if (!active) return;
		downloadTextFile(`${baseFilename()}-dictionary.csv`, dictionaryCsv(active), 'text/csv;charset=utf-8');
		notify('Dictionary CSV downloaded.');
	}

	function downloadMarkdown() {
		if (!active) return;
		downloadTextFile(`${baseFilename()}-dictionary.md`, dictionaryMarkdown(active), 'text/markdown;charset=utf-8');
		notify('Dictionary Markdown downloaded.');
	}

	function triggerImport() {
		importFileInput?.click();
	}

	async function handleProjectImport(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;
		importError = '';
		try {
			const parsed = JSON.parse(await file.text()) as unknown;
			const project = importProject(parsed);
			projects.push(project);
			activeId = project.id;
			resetTransient();
			nameEnding = project.nameEndings[0] ?? '';
			tab = 'desk';
			notify(`Imported “${project.name}”.`);
		} catch (error) {
			importError = error instanceof Error ? error.message : 'Could not read that language project file.';
		} finally {
			input.value = '';
		}
	}

	const ENDING_NONE = '(no ending)';
</script>

<Seo
	title="Conlang Forge — language workbench"
	description="Build a language for Urth: sound rules, grammar notes, a personal dictionary and a procedural name forge. Saves in your browser."
	url="https://urth.tep.one/conlang-forge"
/>

<UrthHeader active="/conlang-forge" />

<main class="forge-page">
	<div class="wrap">
		<header class="page-head">
			<span class="small-caps">Conlang Forge · Language workbench</span>
			<h1 class="display-title">A workbench for languages.</h1>
			<p class="lede">
				Shape a language for Urth: set out its sounds and spelling, keep a dictionary of words and
				meanings, note its grammar, and forge names that follow your own rules. Begin with a blank
				language or use the source-backed Packilvanian starter. Everything saves in this browser;
				no AI model runs here and nothing is sent anywhere.
			</p>
		</header>

		{#if !loaded}
			<p class="loading-note">Opening your language desk…</p>
		{:else if active}
			<div class="workbar">
				<div class="workbar-field">
					<label for="language-select">Language</label>
					<select
						id="language-select"
						value={activeId}
						onchange={(event) => switchProject(event.currentTarget.value)}
					>
						{#each projects as project (project.id)}
							<option value={project.id}>{project.name || 'Untitled language'}</option>
						{/each}
					</select>
				</div>
				<div class="workbar-actions">
					<button class="btn btn-yellow btn-sm" type="button" onclick={createProject}>New language</button>
					<button class="btn btn-light btn-sm" type="button" onclick={duplicateActive}>Duplicate</button>
					<button class="btn btn-light btn-sm" type="button" onclick={deleteActive}>Delete</button>
					{#if active.id !== 'lang-packilvanian-starter' && !projects.some((project) => project.id === 'lang-packilvanian-starter')}
						<button class="btn btn-light btn-sm" type="button" onclick={restoreStarter}>Add Packilvanian starter</button>
					{/if}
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

			{#if importError}
				<p class="inline-error" role="alert">{importError}</p>
			{/if}

			<FolioTransfer languages={projects} onImported={handleFolioImport} />
			<CourierPanel languages={projects} onDataReplaced={handleSyncReplace} />

			<nav class="tabs" aria-label="Workbench sections">
				{#each TABS as item (item.id)}
					<button
						class="tab-button"
						class:active={tab === item.id}
						type="button"
						aria-current={tab === item.id ? 'page' : undefined}
						onclick={() => selectTab(item.id)}
					>
						{item.label}{#if item.id === 'dictionary'}{' '}<span class="tab-count">({counts.total})</span>{/if}
					</button>
				{/each}
			</nav>

			{#if tab === 'desk'}
				<section class="panel-section">
					<header class="panel-head">
						<span class="small-caps">Language profile</span>
						<h2 class="section-title">The language at a glance</h2>
					</header>
					<p class="panel-note">
						Keep the name, purpose and source of this language here. The other tabs hold the working
						parts: sounds, dictionary, grammar notes, name forge and exports.
					</p>
					<div class="form-grid">
						<div class="work-field">
							<label for="lang-name">Language name</label>
							<input
								id="lang-name"
								type="text"
								value={active.name}
								placeholder="Name of the language"
								autocomplete="off"
								oninput={(event) => patchActive({ name: event.currentTarget.value })}
							/>
						</div>
						<div class="work-field">
							<label for="lang-native">Name in the language <span>optional</span></label>
							<input
								id="lang-native"
								type="text"
								value={active.nativeName}
								placeholder="e.g. luTamuk luBakhilfaniya"
								autocomplete="off"
								oninput={(event) => patchActive({ nativeName: event.currentTarget.value })}
							/>
						</div>
						<div class="work-field wide">
							<label for="lang-description">Description or purpose</label>
							<textarea
								id="lang-description"
								rows="3"
								value={active.description}
								placeholder="Who speaks it, where it is used, what you want it to feel like…"
								oninput={(event) => patchActive({ description: event.currentTarget.value })}
							></textarea>
						</div>
						<div class="work-field">
							<label for="lang-source-label">Source label <span>if documented elsewhere</span></label>
							<input
								id="lang-source-label"
								type="text"
								value={active.sourceLabel}
								placeholder="e.g. TEPwiki page title"
								autocomplete="off"
								oninput={(event) => patchActive({ sourceLabel: event.currentTarget.value })}
							/>
						</div>
						<div class="work-field">
							<label for="lang-source-url">Source URL <span>optional</span></label>
							<input
								id="lang-source-url"
								type="url"
								value={active.sourceUrl}
								placeholder="https://tep.wiki/wiki/…"
								autocomplete="off"
								oninput={(event) => patchActive({ sourceUrl: event.currentTarget.value })}
							/>
						</div>
						<div class="work-field">
							<label for="lang-source-rev">Source revision <span>optional</span></label>
							<input
								id="lang-source-rev"
								type="text"
								value={active.sourceRevision}
								placeholder="e.g. 86085"
								autocomplete="off"
								oninput={(event) => patchActive({ sourceRevision: event.currentTarget.value })}
							/>
						</div>
					</div>
				</section>

				<div class="overview-grid">
					<section class="overview-item">
						<span class="small-caps">Sounds</span>
						<h2 class="section-title">{active.onsets.length} onsets · {active.shortVowels.length} vowels</h2>
						<p>
							{active.longVowels.length ? `${active.longVowels.length} long vowels · ` : ''}{active.codas.length} codas
							· {active.nameEndings.length} place-name endings.
						</p>
						<button class="link-button" type="button" onclick={() => selectTab('sounds')}>Open sound rules →</button>
					</section>
					<section class="overview-item">
						<span class="small-caps">Dictionary</span>
						<h2 class="section-title">{counts.total} entries</h2>
						<p>
							{counts['source-backed']} source-backed · {counts.reviewed} reviewed · {counts.draft} draft.
							Keep words, phrases, affixes and names here.
						</p>
						<button class="link-button" type="button" onclick={() => selectTab('dictionary')}>Open dictionary →</button>
					</section>
					<section class="overview-item">
						<span class="small-caps">Names &amp; grammar</span>
						<h2 class="section-title">{active.wordOrder || 'No word order set'}</h2>
						<p>
							{active.stress || 'No stress rule yet'} · {active.grammarNotes.trim() ? 'grammar notes started' : 'no grammar notes yet'}.
						</p>
						<button class="link-button" type="button" onclick={() => selectTab('grammar')}>Open grammar &amp; notes →</button>
					</section>
				</div>
			{:else if tab === 'sounds'}
				<section class="panel-section">
					<header class="panel-head">
						<span class="small-caps">Sounds &amp; spelling</span>
						<h2 class="section-title">The sound rules</h2>
					</header>
					<p class="panel-note">
						The Name forge uses these lists to build new names. Separate sounds with commas or spaces;
						digraphs such as <em>sh</em> or <em>th</em> count as one item. These are working rules for
						your language, not a claim about real-world linguistics.
					</p>
					<div class="form-grid">
						<div class="work-field">
							<label for="sound-onsets">Onsets <span>sounds that begin a syllable</span></label>
							<textarea
								id="sound-onsets"
								rows="3"
								value={listToText(active.onsets)}
								onchange={(event) => setListField('onsets', event.currentTarget.value)}
							></textarea>
						</div>
						<div class="work-field">
							<label for="sound-short">Short vowels</label>
							<textarea
								id="sound-short"
								rows="3"
								value={listToText(active.shortVowels)}
								onchange={(event) => setListField('shortVowels', event.currentTarget.value)}
							></textarea>
						</div>
						<div class="work-field">
							<label for="sound-long">Long vowels <span>optional</span></label>
							<textarea
								id="sound-long"
								rows="3"
								value={listToText(active.longVowels)}
								placeholder="e.g. aa, ee, oo"
								onchange={(event) => setListField('longVowels', event.currentTarget.value)}
							></textarea>
						</div>
						<div class="work-field">
							<label for="sound-codas">Codas <span>sounds that end a syllable</span></label>
							<textarea
								id="sound-codas"
								rows="3"
								value={listToText(active.codas)}
								onchange={(event) => setListField('codas', event.currentTarget.value)}
							></textarea>
						</div>
						<div class="work-field wide">
							<label for="sound-endings">Place-name endings <span>optional</span></label>
							<textarea
								id="sound-endings"
								rows="2"
								value={listToText(active.nameEndings)}
								placeholder="e.g. han, esh, iya, ar, yat"
								onchange={(event) => setListField('nameEndings', event.currentTarget.value)}
							></textarea>
							<small>Write them with or without a leading hyphen; the hyphen is removed when saved.</small>
						</div>
					</div>
					<div class="rule-checks">
						<label class="check-row">
							<input
								type="checkbox"
								checked={active.noNasalBeforeConsonant}
								onchange={(event) => patchActive({ noNasalBeforeConsonant: event.currentTarget.checked })}
							/>
							<span>
								<strong>No nasal before another consonant</strong>
								<small>Keeps m, n, ng, ny and similar nasal codas out of the middle of generated names.</small>
							</span>
						</label>
						<label class="check-row">
							<input
								type="checkbox"
								checked={active.longVowelsNotFinal}
								onchange={(event) => patchActive({ longVowelsNotFinal: event.currentTarget.checked })}
							/>
							<span>
								<strong>Long vowels do not end a word</strong>
								<small>The generator only uses long vowels in non-final syllables.</small>
							</span>
						</label>
					</div>
				</section>
			{:else if tab === 'dictionary'}
				<section class="panel-section">
					<header class="panel-head">
						<span class="small-caps">Dictionary</span>
						<h2 class="section-title">Words and meanings</h2>
					</header>
					<p class="panel-note">
						Keep the language’s vocabulary here: words, phrases, affixes and names you want to
						remember. Source-backed entries cite a page and revision; drafts are your own notes;
						reviewed entries have been checked by a conlanger. Nothing here is automatic canon.
					</p>

					<div class="dict-toolbar">
						<div class="work-field grow">
							<label for="dict-search">Search dictionary</label>
							<input
								id="dict-search"
								type="search"
								bind:value={dictionarySearch}
								placeholder="Headword, meaning, note…"
								autocomplete="off"
							/>
						</div>
						<div class="work-field">
							<label for="dict-kind-filter">Kind</label>
							<select id="dict-kind-filter" bind:value={kindFilter}>
								<option value="all">All kinds</option>
								{#each ENTRY_KINDS as kind (kind)}
									<option value={kind}>{kind}</option>
								{/each}
							</select>
						</div>
						<div class="work-field">
							<label for="dict-status-filter">Status</label>
							<select id="dict-status-filter" bind:value={statusFilter}>
								<option value="all">All statuses</option>
								{#each ENTRY_STATUSES as status (status)}
									<option value={status}>{status}</option>
								{/each}
							</select>
						</div>
						<div class="toolbar-action">
							<button class="btn btn-yellow btn-sm" type="button" onclick={openNewEntry}>Add word</button>
						</div>
					</div>

					{#if entryDraft}
						<section class="entry-editor" aria-label={editingId ? 'Edit dictionary entry' : 'New dictionary entry'}>
							<header class="entry-editor-head">
								<div>
									<span class="small-caps">{editingId ? 'Edit entry' : 'New entry'}</span>
									<h3>{entryDraft.headword || 'Untitled entry'}</h3>
								</div>
								<button class="btn btn-light btn-sm" type="button" onclick={closeEntryEditor}>Close</button>
							</header>
							<div class="form-grid">
								<div class="work-field">
									<label for="entry-headword">Headword <span>word, phrase or name</span></label>
									<input
										id="entry-headword"
										type="text"
										value={entryDraft.headword}
										placeholder="e.g. hamiy"
										autocomplete="off"
										oninput={(event) => setDraft({ headword: event.currentTarget.value })}
									/>
								</div>
								<div class="work-field">
									<label for="entry-kind">Kind</label>
									<select id="entry-kind" value={entryDraft.kind} onchange={(event) => setDraft({ kind: event.currentTarget.value as EntryKind })}>
										{#each ENTRY_KINDS as kind (kind)}
											<option value={kind}>{kind}</option>
										{/each}
									</select>
									<small>{ENTRY_KIND_HELP[entryDraft.kind]}</small>
								</div>
								<div class="work-field wide">
									<label for="entry-gloss">Meaning or gloss <span>separate senses with semicolons</span></label>
									<textarea
										id="entry-gloss"
										rows="2"
										value={entryDraft.gloss}
										placeholder="e.g. blood; life-force"
										oninput={(event) => setDraft({ gloss: event.currentTarget.value })}
									></textarea>
								</div>
								<div class="work-field">
									<label for="entry-pos">Part of speech <span>optional</span></label>
									<input
										id="entry-pos"
										type="text"
										list="entry-pos-options"
										value={entryDraft.partOfSpeech}
										placeholder="noun, verb, particle…"
										autocomplete="off"
										oninput={(event) => setDraft({ partOfSpeech: event.currentTarget.value })}
									/>
									<datalist id="entry-pos-options">
										{#each PARTS_OF_SPEECH as pos (pos)}
											<option value={pos}></option>
										{/each}
									</datalist>
								</div>
								<div class="work-field">
									<label for="entry-status">Status</label>
									<select
										id="entry-status"
										value={entryDraft.status}
										onchange={(event) => setDraft({ status: event.currentTarget.value as EntryStatus })}
									>
										{#each ENTRY_STATUSES as status (status)}
											<option value={status}>{status}</option>
										{/each}
									</select>
									<small>{ENTRY_STATUS_HELP[entryDraft.status]}</small>
								</div>
								<div class="work-field">
									<label for="entry-romanization">Romanization <span>optional</span></label>
									<input
										id="entry-romanization"
										type="text"
										value={entryDraft.romanization}
										placeholder="If different from the headword"
										autocomplete="off"
										oninput={(event) => setDraft({ romanization: event.currentTarget.value })}
									/>
								</div>
								<div class="work-field">
									<label for="entry-ipa">IPA or pronunciation <span>optional</span></label>
									<input
										id="entry-ipa"
										type="text"
										value={entryDraft.ipa}
										placeholder="e.g. ha.mij"
										autocomplete="off"
										oninput={(event) => setDraft({ ipa: event.currentTarget.value })}
									/>
								</div>
								<div class="work-field wide">
									<label for="entry-notes">Usage, etymology or notes <span>optional</span></label>
									<textarea
										id="entry-notes"
										rows="2"
										value={entryDraft.notes}
										placeholder="Where the word comes from, register, dialect, warnings…"
										oninput={(event) => setDraft({ notes: event.currentTarget.value })}
									></textarea>
								</div>
								<div class="work-field">
									<label for="entry-example">Example <span>optional</span></label>
									<textarea
										id="entry-example"
										rows="2"
										value={entryDraft.example}
										placeholder="A sentence or line using the entry"
										oninput={(event) => setDraft({ example: event.currentTarget.value })}
									></textarea>
								</div>
								<div class="work-field">
									<label for="entry-example-translation">Example translation <span>optional</span></label>
									<textarea
										id="entry-example-translation"
										rows="2"
										value={entryDraft.exampleTranslation}
										placeholder="What the example means in Staynish"
										oninput={(event) => setDraft({ exampleTranslation: event.currentTarget.value })}
									></textarea>
								</div>
								<div class="work-field">
									<label for="entry-source-label">Source label <span>optional</span></label>
									<input
										id="entry-source-label"
										type="text"
										value={entryDraft.sourceLabel}
										placeholder="e.g. TEPwiki page title"
										autocomplete="off"
										oninput={(event) => setDraft({ sourceLabel: event.currentTarget.value })}
									/>
								</div>
								<div class="work-field">
									<label for="entry-source-url">Source URL <span>optional</span></label>
									<input
										id="entry-source-url"
										type="url"
										value={entryDraft.sourceUrl}
										placeholder="https://tep.wiki/wiki/…"
										autocomplete="off"
										oninput={(event) => setDraft({ sourceUrl: event.currentTarget.value })}
									/>
								</div>
								<div class="work-field">
									<label for="entry-source-rev">Source revision <span>optional</span></label>
									<input
										id="entry-source-rev"
										type="text"
										value={entryDraft.sourceRevision}
										placeholder="e.g. 86085"
										autocomplete="off"
										oninput={(event) => setDraft({ sourceRevision: event.currentTarget.value })}
									/>
								</div>
							</div>
							{#if entryError}
								<p class="inline-error" role="alert">{entryError}</p>
							{/if}
							<div class="editor-actions">
								<button class="btn btn-yellow" type="button" onclick={saveEntry}>Save entry</button>
								<button class="btn btn-light" type="button" onclick={closeEntryEditor}>Cancel</button>
								{#if editingId}
									<button class="btn btn-light btn-danger" type="button" onclick={deleteEntry}>Delete entry</button>
								{/if}
							</div>
						</section>
					{/if}

					<div class="dict-meta">
						<p role="status">
							Showing {visibleEntries.length} of {active.lexicon.length} entries.
						</p>
						{#if active.lexicon.length}
							<button class="link-button" type="button" onclick={() => selectTab('export')}>Export dictionary →</button>
						{/if}
					</div>

					{#if active.lexicon.length === 0}
						<div class="empty-state">
							<p>This dictionary is empty. Add a word, phrase, affix or name to begin.</p>
							<button class="btn btn-yellow btn-sm" type="button" onclick={openNewEntry}>Add first word</button>
						</div>
					{:else if visibleEntries.length === 0}
						<p class="empty-note">No entries match those filters.</p>
					{:else}
						<ul class="dict-list">
							{#each visibleEntries as entry (entry.id)}
								<li class="dict-row">
									<div class="dict-word">
										<strong>{entry.headword}</strong>
										{#if entry.romanization || entry.ipa}
											<small>{[entry.romanization, entry.ipa].filter(Boolean).join(' · ')}</small>
										{/if}
									</div>
									<div class="dict-kind">
										<span>{entry.kind}</span>
										<small>{entry.partOfSpeech || '—'}</small>
									</div>
									<div class="dict-meaning">
										<p>{entry.gloss}</p>
										{#if entry.notes}<small>{entry.notes}</small>{/if}
									</div>
									<div class="dict-status">
										<span class={`status status-${entry.status}`}>{entry.status}</span>
										{#if entry.sourceLabel || entry.sourceRevision}
											<small>
												{entry.sourceLabel || 'Source'}{#if entry.sourceRevision} · rev {entry.sourceRevision}{/if}
											</small>
										{/if}
									</div>
									<div class="dict-actions">
										<button class="link-button" type="button" onclick={() => openEditEntry(entry)}>Edit</button>
									</div>
								</li>
							{/each}
						</ul>
					{/if}
				</section>
			{:else if tab === 'grammar'}
				<section class="panel-section">
					<header class="panel-head">
						<span class="small-caps">Grammar &amp; notes</span>
						<h2 class="section-title">How the language fits together</h2>
					</header>
					<p class="panel-note">
						A few starters for the shape of the language. Keep notes short or long; this is your
						working notebook, not a finished reference grammar.
					</p>
					<div class="form-grid">
						<div class="work-field">
							<label for="grammar-word-order">Basic word order</label>
							<input
								id="grammar-word-order"
								type="text"
								list="word-order-options"
								value={active.wordOrder}
								placeholder="e.g. SVO"
								autocomplete="off"
								oninput={(event) => patchActive({ wordOrder: event.currentTarget.value })}
							/>
							<datalist id="word-order-options">
								{#each WORD_ORDERS as order (order)}
									<option value={order}></option>
								{/each}
							</datalist>
						</div>
						<div class="work-field">
							<label for="grammar-stress">Stress rule</label>
							<input
								id="grammar-stress"
								type="text"
								value={active.stress}
								placeholder="Where does stress usually fall?"
								autocomplete="off"
								oninput={(event) => patchActive({ stress: event.currentTarget.value })}
							/>
						</div>
						<div class="work-field wide">
							<label for="grammar-phonology">Phonology notes <span>optional</span></label>
							<textarea
								id="grammar-phonology"
								rows="4"
								value={active.phonologyNotes}
								placeholder="Sound changes, accents, rules the Name forge does not capture…"
								oninput={(event) => patchActive({ phonologyNotes: event.currentTarget.value })}
							></textarea>
						</div>
						<div class="work-field wide">
							<label for="grammar-orthography">Spelling &amp; orthography notes <span>optional</span></label>
							<textarea
								id="grammar-orthography"
								rows="4"
								value={active.orthographyNotes}
								placeholder="Scripts, digraphs, capitalization, punctuation…"
								oninput={(event) => patchActive({ orthographyNotes: event.currentTarget.value })}
							></textarea>
						</div>
						<div class="work-field wide">
							<label for="grammar-notes">Grammar notes <span>optional</span></label>
							<textarea
								id="grammar-notes"
								rows="6"
								value={active.grammarNotes}
								placeholder="Noun classes, cases, verb endings, pronouns, word order examples…"
								oninput={(event) => patchActive({ grammarNotes: event.currentTarget.value })}
							></textarea>
						</div>
					</div>
				</section>
			{:else if tab === 'names'}
				<section class="panel-section">
					<header class="panel-head">
						<span class="small-caps">Name forge</span>
						<h2 class="section-title">Names in this language’s shape</h2>
					</header>
					<p class="panel-note">
						Procedural names assembled from this language’s onset, vowel, coda and ending rules.
						They are suggestions, not attested words or canon; keep one as a draft dictionary entry
						if it fits.
					</p>
					<div class="names-layout">
						<div class="name-controls">
							<fieldset class="radio-fieldset">
								<legend>Name kind</legend>
								<label class="radio-row">
									<input type="radio" name="name-kind" value="place" bind:group={nameKind} onchange={forgeNames} />
									<span><strong>Place name</strong><small>Region, city or land</small></span>
								</label>
								<label class="radio-row">
									<input type="radio" name="name-kind" value="person" bind:group={nameKind} onchange={forgeNames} />
									<span><strong>Person name</strong><small>Given or personal name</small></span>
								</label>
							</fieldset>
							{#if nameKind === 'place'}
								<div class="work-field">
									<label for="name-ending">Place-name ending</label>
									<select
										id="name-ending"
										value={nameEnding}
										onchange={(event) => {
											nameEnding = event.currentTarget.value;
											forgeNames();
										}}
									>
										<option value="">{ENDING_NONE}</option>
										{#each active.nameEndings as ending (ending)}
											<option value={ending}>-{ending}</option>
										{/each}
									</select>
								</div>
							{/if}
							<div class="work-field">
								<label for="name-syllables">Syllables</label>
								<select
									id="name-syllables"
									bind:value={nameSyllables}
									onchange={forgeNames}
								>
									<option value={2}>2</option>
									<option value={3}>3</option>
									<option value={4}>4</option>
									<option value={5}>5</option>
								</select>
							</div>
							<button class="btn btn-yellow" type="button" onclick={forgeNames}>Forge names</button>
						</div>
						<div class="name-output">
							<div class="name-output-head">
								<div>
									<span class="small-caps">Suggested names</span>
									<span class="name-tag">Rules-based · not attested</span>
								</div>
								<button
									class="btn btn-light btn-sm"
									type="button"
									onclick={copyGeneratedNames}
									disabled={!generatedNames.length}
								>
									{namesCopied ? 'Copied' : 'Copy all'}
								</button>
							</div>
							{#if nameWarning}
								<p class="name-warning">{nameWarning}</p>
							{/if}
							{#if generatedNames.length}
								<ul class="name-list">
									{#each generatedNames as name (name)}
										<li>
											<span class="name-text">{name}</span>
											<button
												class="link-button keep-button"
												type="button"
												disabled={isNameKept(name)}
												onclick={() => keepName(name)}
											>
												{isNameKept(name) ? 'Kept' : 'Keep'}
											</button>
										</li>
									{/each}
								</ul>
							{:else}
								<p class="empty-note">Forge a batch to see suggestions.</p>
							{/if}
							<p class="name-footnote">
								Names follow the rules on the Sounds tab. They are not checked against TEPwiki, and
								generated names are not dictionary entries until you keep them.
							</p>
						</div>
					</div>
				</section>
			{:else if tab === 'export'}
				<section class="panel-section">
					<header class="panel-head">
						<span class="small-caps">Export, import &amp; blueprint</span>
						<h2 class="section-title">Keep and move your words</h2>
					</header>
					<p class="panel-note">
						These exports cover this language project: JSON includes the profile and full dictionary,
						while CSV and Markdown are for reading, sharing or moving words into a spreadsheet. For one
						archive of every character and language, use the Urth Folio panel above.
					</p>
					<div class="export-actions">
						<button class="btn btn-yellow" type="button" onclick={downloadProject}>Download project JSON</button>
						<button class="btn btn-light" type="button" onclick={downloadCsv}>Download dictionary CSV</button>
						<button class="btn btn-light" type="button" onclick={downloadMarkdown}>Download dictionary Markdown</button>
						<button class="btn btn-light" type="button" onclick={copyDictionaryMarkdown}>Copy dictionary Markdown</button>
						<button class="btn btn-light" type="button" onclick={triggerImport}>Import project JSON</button>
						<button class="btn btn-light" type="button" onclick={() => window.print()}>Print</button>
					</div>
					<input
						bind:this={importFileInput}
						class="visually-hidden"
						type="file"
						accept=".json,application/json"
						onchange={handleProjectImport}
						aria-label="Import a language project JSON file"
					/>
					{#if importError}
						<p class="inline-error" role="alert">{importError}</p>
					{/if}

					<section class="blueprint-section">
						<h3 class="blueprint-title">Dictionary blueprint</h3>
						<p class="panel-note">
							Every entry in the Dictionary tab uses the same fields, whether you type it, import
							it or later have a backstage recipe propose a source-backed row for review.
						</p>
						<div class="table-scroll">
							<table class="plain-table blueprint-table">
								<thead>
									<tr>
										<th scope="col">Field</th>
										<th scope="col">Required</th>
										<th scope="col">What goes in it</th>
									</tr>
								</thead>
								<tbody>
									{#each DICTIONARY_BLUEPRINT as row (row.field)}
										<tr>
											<td><strong>{row.field}</strong></td>
											<td>{row.required ? 'Yes' : 'No'}</td>
											<td>{row.note}</td>
										</tr>
									{/each}
								</tbody>
							</table>
						</div>

						<div class="blueprint-columns">
							<div>
								<h4>Statuses</h4>
								<ul class="blueprint-list">
									{#each ENTRY_STATUSES as status (status)}
										<li><strong>{status}</strong> — {ENTRY_STATUS_HELP[status]}</li>
									{/each}
								</ul>
							</div>
							<div>
								<h4>Entry kinds</h4>
								<ul class="blueprint-list">
									{#each ENTRY_KINDS as kind (kind)}
										<li><strong>{kind}</strong> — {ENTRY_KIND_HELP[kind]}</li>
									{/each}
								</ul>
							</div>
						</div>
						<p class="blueprint-footnote">
							Source-backed entries carry a page label, URL and revision. Drafts are the user’s own
							working words. No AI runs in this workbench; a future backstage extraction task only
							proposes rows with exact quotes for a conlanger to review. The written blueprint
							lives in <code>apps/urth/docs/conlang-dictionary-blueprint.md</code>.
						</p>
					</section>
				</section>
			{/if}
		{:else}
			<div class="empty-state">
				<p>No language projects are open.</p>
				<button class="btn btn-yellow" type="button" onclick={createProject}>Start a new language</button>
			</div>
		{/if}

		<p class="source-note">
			Built-in starter source:
			<a class="text-link" href="https://tep.wiki/wiki/Packilvanian_language" target="_blank" rel="noopener">
				Packilvanian language on TEPwiki, revision 86085 ↗
			</a>. Starter entries are public wiki notes, not automatic canon. User-created words stay in
			this browser’s local vault (IndexedDB with localStorage fallback) until you export a Urth Folio.
		</p>
	</div>
</main>

<SiteFooter />

<style>
	.forge-page {
		padding: 32px 0 46px;
	}

	@media (min-width: 800px) {
		.forge-page {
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
	.work-field label {
		color: var(--muted);
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.work-field label span {
		font-weight: 600;
		letter-spacing: 0.03em;
		text-transform: none;
	}

	.workbar-field select,
	.work-field input,
	.work-field select,
	.work-field textarea {
		width: 100%;
		border: 1px solid var(--line);
		border-radius: 2px;
		background: #fff;
		color: var(--ink);
		font: inherit;
		font-size: 13px;
	}

	.workbar-field select {
		min-height: 34px;
		padding: 0 8px;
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

	.tabs {
		display: flex;
		flex-wrap: wrap;
		gap: 2px 19px;
		margin-top: 0;
		border-bottom: 1px solid var(--ink);
	}

	.tab-button {
		padding: 10px 0 8px;
		border: 0;
		border-bottom: 2px solid transparent;
		background: transparent;
		color: var(--muted);
		font: inherit;
		font-size: 12.5px;
		font-weight: 700;
		cursor: pointer;
	}

	.tab-button:hover {
		color: var(--ink);
	}

	.tab-button.active {
		border-bottom-color: var(--green);
		color: var(--ink);
	}

	.tab-count {
		font-variant-numeric: tabular-nums;
	}

	.tab-button:focus-visible,
	.link-button:focus-visible,
	.btn:focus-visible {
		outline: 2px solid var(--green);
		outline-offset: 2px;
	}

	.panel-section {
		margin-top: 24px;
	}

	.panel-head {
		margin-bottom: 10px;
	}

	.panel-head .section-title {
		margin-top: 4px;
	}

	.panel-note {
		max-width: 820px;
		margin: 0 0 14px;
		color: var(--muted);
		font-size: 13px;
		line-height: 1.7;
	}

	.form-grid {
		display: grid;
		grid-template-columns: 1fr;
		gap: 13px 20px;
	}

	@media (min-width: 700px) {
		.form-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.work-field.wide {
			grid-column: 1 / -1;
		}
	}

	.work-field {
		display: flex;
		flex-direction: column;
		gap: 5px;
		min-width: 0;
	}

	.work-field input,
	.work-field select {
		min-height: 36px;
		padding: 0 9px;
	}

	.work-field textarea {
		min-height: 60px;
		padding: 8px 9px;
		line-height: 1.55;
		resize: vertical;
	}

	.work-field input:focus,
	.work-field select:focus,
	.work-field textarea:focus,
	.workbar-field select:focus {
		outline: 2px solid var(--green);
		outline-offset: 1px;
	}

	.work-field small {
		color: var(--muted);
		font-size: 10.5px;
		line-height: 1.5;
	}

	.overview-grid {
		display: grid;
		grid-template-columns: 1fr;
		gap: 22px;
		margin-top: 28px;
		padding-top: 20px;
		border-top: 1px solid var(--ink);
	}

	@media (min-width: 760px) {
		.overview-grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: 30px;
		}
	}

	.overview-item p {
		margin: 4px 0 7px;
		color: var(--muted);
		font-size: 12px;
		line-height: 1.65;
	}

	.overview-item .section-title {
		font-size: 19px;
	}

	.link-button {
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--green);
		font: inherit;
		font-size: 12px;
		font-weight: 700;
		text-align: left;
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}

	.link-button:hover {
		color: var(--ink);
	}

	.link-button:disabled {
		color: var(--muted);
		text-decoration: none;
		cursor: default;
	}

	.rule-checks {
		display: grid;
		gap: 10px;
		margin-top: 18px;
		max-width: 700px;
	}

	.check-row {
		display: flex;
		align-items: flex-start;
		gap: 9px;
		cursor: pointer;
	}

	.check-row input {
		width: 15px;
		height: 15px;
		margin: 3px 0 0;
		accent-color: var(--green);
		flex: 0 0 auto;
	}

	.check-row strong {
		display: block;
		font-size: 12.5px;
		line-height: 1.4;
	}

	.check-row small {
		display: block;
		color: var(--muted);
		font-size: 11px;
		line-height: 1.5;
	}

	.dict-toolbar {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 10px 14px;
		padding: 12px 0 14px;
		border-top: 1px solid var(--ink);
		border-bottom: 1px solid var(--line);
	}

	.dict-toolbar .work-field.grow {
		flex: 1 1 220px;
	}

	.dict-toolbar .work-field {
		flex: 0 1 150px;
	}

	.toolbar-action {
		margin-left: auto;
	}

	.entry-editor {
		margin-top: 16px;
		padding: 16px 18px 18px;
		border: 1px solid var(--line);
		background: #fff;
	}

	.entry-editor-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 13px;
		padding-bottom: 10px;
		border-bottom: 1px solid var(--line);
	}

	.entry-editor-head h3 {
		margin: 3px 0 0;
		font-family: var(--font-display);
		font-size: 22px;
		font-weight: 900;
		line-height: 1.05;
		letter-spacing: -0.015em;
		overflow-wrap: anywhere;
	}

	.editor-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 14px;
	}

	.btn-danger {
		color: #7e1e1e;
	}

	.inline-error {
		margin: 10px 0;
		color: #7e1e1e;
		font-size: 12.5px;
		font-weight: 600;
		line-height: 1.5;
	}

	.dict-meta {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 8px 16px;
		padding: 9px 0;
	}

	.dict-meta p {
		margin: 0;
		color: var(--muted);
		font-size: 11.5px;
	}

	.dict-list {
		margin: 0;
		padding: 0;
		list-style: none;
		border-top: 1px solid var(--line);
	}

	.dict-row {
		display: grid;
		grid-template-columns: 1fr;
		gap: 4px 16px;
		padding: 11px 0 12px;
		border-bottom: 1px solid var(--line);
	}

	@media (min-width: 820px) {
		.dict-row {
			grid-template-columns: minmax(140px, 1.1fr) 105px minmax(0, 2.1fr) 150px 42px;
			align-items: baseline;
		}
	}

	.dict-word strong {
		font-family: var(--font-display);
		font-size: 18px;
		font-weight: 900;
		line-height: 1.1;
		letter-spacing: -0.01em;
		overflow-wrap: anywhere;
	}

	.dict-word small,
	.dict-kind small,
	.dict-meaning small,
	.dict-status small {
		display: block;
		margin-top: 2px;
		color: var(--muted);
		font-size: 10.5px;
		line-height: 1.45;
	}

	.dict-kind span {
		font-size: 11px;
		font-weight: 700;
	}

	.dict-meaning p {
		margin: 0;
		font-size: 12.5px;
		line-height: 1.55;
	}

	.status {
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.05em;
		text-transform: uppercase;
	}

	.status-draft {
		color: var(--muted);
	}

	.status-source-backed {
		color: var(--green);
	}

	.status-reviewed {
		color: var(--ink);
	}

	.dict-actions {
		text-align: left;
	}

	@media (min-width: 820px) {
		.dict-actions {
			text-align: right;
		}
	}

	.empty-state {
		margin-top: 4px;
		padding: 18px;
		border: 1px solid var(--line);
		background: #fff;
	}

	.empty-state p {
		margin: 0 0 10px;
		color: var(--muted);
		font-size: 13px;
	}

	.empty-note {
		margin: 16px 0 0;
		color: var(--muted);
		font-size: 13px;
	}

	.names-layout {
		display: grid;
		grid-template-columns: 1fr;
		gap: 20px;
		align-items: start;
	}

	@media (min-width: 840px) {
		.names-layout {
			grid-template-columns: 250px minmax(0, 1fr);
			gap: 28px;
		}
	}

	.name-controls {
		display: flex;
		flex-direction: column;
		gap: 15px;
		padding: 16px;
		border: 1px solid var(--line);
		background: #fff;
	}

	.radio-fieldset {
		margin: 0;
		padding: 0;
		border: 0;
	}

	.radio-fieldset legend {
		margin-bottom: 5px;
		color: var(--muted);
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.radio-row {
		display: flex;
		align-items: flex-start;
		gap: 8px;
		padding: 8px 0;
		border-bottom: 1px dotted var(--line);
		cursor: pointer;
	}

	.radio-row:first-of-type {
		border-top: 1px dotted var(--line);
	}

	.radio-row input {
		margin-top: 2px;
		accent-color: var(--green);
	}

	.radio-row strong {
		display: block;
		font-size: 12.5px;
		line-height: 1.3;
	}

	.radio-row small {
		display: block;
		color: var(--muted);
		font-size: 10.5px;
		line-height: 1.4;
	}

	.name-output {
		min-width: 0;
		padding: 16px 18px;
		border: 1px solid var(--line);
		background: #fff;
	}

	.name-output-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		padding-bottom: 10px;
		border-bottom: 1px solid var(--line);
	}

	.name-tag {
		margin-left: 8px;
		color: var(--muted);
		font-size: 10.5px;
	}

	.name-warning {
		margin: 10px 0 0;
		color: #7e1e1e;
		font-size: 12px;
		line-height: 1.5;
	}

	.name-list {
		display: grid;
		grid-template-columns: 1fr;
		gap: 0 28px;
		margin: 8px 0 10px;
		padding: 0;
		list-style: none;
	}

	@media (min-width: 620px) {
		.name-list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	.name-list li {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 8px;
		padding: 9px 0 8px;
		border-bottom: 1px dotted var(--line);
	}

	.name-text {
		font-family: var(--font-display);
		font-size: 22px;
		font-weight: 900;
		line-height: 1.05;
		letter-spacing: -0.015em;
		overflow-wrap: anywhere;
	}

	.keep-button {
		flex: 0 0 auto;
		font-size: 10.5px;
	}

	.name-footnote {
		margin: 8px 0 0;
		color: var(--muted);
		font-size: 11px;
		line-height: 1.6;
	}

	.export-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		padding-bottom: 16px;
		border-bottom: 1px solid var(--line);
	}

	.blueprint-section {
		margin-top: 24px;
		padding-top: 18px;
		border-top: 1px solid var(--ink);
	}

	.blueprint-title {
		margin: 0 0 7px;
		font-family: var(--font-display);
		font-size: 22px;
		font-weight: 900;
		line-height: 1.1;
		letter-spacing: -0.015em;
	}

	.table-scroll {
		overflow-x: auto;
	}

	.plain-table {
		width: 100%;
		border-collapse: collapse;
		font-size: 12px;
		line-height: 1.55;
	}

	.plain-table th {
		padding: 7px 12px 7px 0;
		border-bottom: 1px solid var(--ink);
		color: var(--ink);
		font-size: 9.5px;
		font-weight: 800;
		letter-spacing: 0.09em;
		text-align: left;
		text-transform: uppercase;
	}

	.plain-table td {
		padding: 8px 12px 8px 0;
		border-bottom: 1px solid var(--line);
		color: var(--muted);
		vertical-align: top;
	}

	.plain-table td:first-child {
		color: var(--ink);
		width: 20%;
	}

	.plain-table td:nth-child(2) {
		width: 12%;
	}

	.blueprint-columns {
		display: grid;
		grid-template-columns: 1fr;
		gap: 18px 32px;
		margin-top: 18px;
	}

	@media (min-width: 680px) {
		.blueprint-columns {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	.blueprint-columns h4 {
		margin: 0 0 5px;
		font-family: var(--font-body);
		font-size: 12px;
		font-weight: 700;
	}

	.blueprint-list {
		margin: 0;
		padding-left: 1.1rem;
		color: var(--muted);
		font-size: 11.5px;
		line-height: 1.6;
	}

	.blueprint-list strong {
		color: var(--ink);
	}

	.blueprint-footnote {
		margin: 16px 0 0;
		color: var(--muted);
		font-size: 11px;
		line-height: 1.6;
	}

	.blueprint-footnote code {
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
		font-size: 10.5px;
		color: var(--ink);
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
		.tabs,
		.export-actions {
			display: none !important;
		}
	}
</style>
