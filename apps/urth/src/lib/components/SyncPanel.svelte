<script lang="ts">
	import { onMount } from 'svelte';
	import {
		CHARACTER_SCHEMA_VERSION,
		type CharacterRecord,
		type CharacterStore
	} from '../characters';
	import {
		CONLANG_SCHEMA_VERSION,
		type ConlangStore,
		type LanguageProject
	} from '../conlang';
	import { createFolio, type UrthFolio } from '../folio';
	import {
		buildShareCode,
		createSyncGist,
		decryptFolio,
		encryptFolio,
		fetchSyncGist,
		generateShareKey,
		getGitHubUser,
		parseShareCode,
		syncSignature,
		updateSyncGist,
		type GistSnapshot,
		type SyncConfig
	} from '../sync';
	import { loadVaultValue, writeVaultValue } from '../vault';

	const CHAR_KEY = 'characters.v1';
	const LANG_KEY = 'conlang.v1';
	const CONFIG_KEY = 'sync-config';

	interface SyncConflict {
		remoteVersion: string;
		remoteFolio: UrthFolio;
		remoteSignature: string;
	}

	let {
		characters = null,
		languages = null,
		onDataReplaced
	}: {
		characters?: CharacterRecord[] | null;
		languages?: LanguageProject[] | null;
		onDataReplaced?: (result: { characters: CharacterRecord[]; languages: LanguageProject[] }) => void;
	} = $props();

	let ready = $state(false);
	let config = $state<SyncConfig | null>(null);
	let storedCharacters = $state<CharacterRecord[]>([]);
	let storedLanguages = $state<LanguageProject[]>([]);
	let storedCharActiveId = $state('');
	let storedLangActiveId = $state('');
	let tokenInput = $state('');
	let joinCodeInput = $state('');
	let busy = $state(false);
	let syncing = $state(false);
	let status = $state('');
	let error = $state('');
	let conflict = $state<SyncConflict | null>(null);
	let failedSignature = $state('');
	let applyingRemote = $state(false);

	let pollTimer: number | undefined;
	let loadSyncTimer: number | undefined;
	let uploadTimer: number | undefined;

	const currentCharacters = $derived(characters ?? storedCharacters);
	const currentLanguages = $derived(languages ?? storedLanguages);
	const localSignature = $derived(syncSignature(currentCharacters, currentLanguages));
	const shareCode = $derived(config ? buildShareCode(config.gistId, config.shareKey) : '');
	const hasUnsynced = $derived(Boolean(config) && localSignature !== config?.lastSyncedSignature);

	onMount(() => {
		void loadState();
		const handleFocus = () => {
			if (config && !conflict && !syncing && !busy) void syncNow('auto-pull');
		};
		const handleVisibility = () => {
			if (document.visibilityState === 'visible' && config && !conflict && !syncing && !busy) void syncNow('auto-pull');
		};
		window.addEventListener('focus', handleFocus);
		document.addEventListener('visibilitychange', handleVisibility);
		return () => {
			window.removeEventListener('focus', handleFocus);
			document.removeEventListener('visibilitychange', handleVisibility);
			if (pollTimer) window.clearInterval(pollTimer);
			if (loadSyncTimer) window.clearTimeout(loadSyncTimer);
			if (uploadTimer) window.clearTimeout(uploadTimer);
		};
	});

	// Auto-upload a few seconds after local edits stop.
	$effect(() => {
		const signature = localSignature;
		const currentConfig = config;
		const hasConflict = Boolean(conflict);
		const failed = failedSignature;
		const isSyncing = syncing;
		const isApplying = applyingRemote;
		if (!ready || !currentConfig || hasConflict || isApplying) return;
		if (signature === currentConfig.lastSyncedSignature) return;
		if (signature === failed) return;
		if (isSyncing) return;
		if (uploadTimer) window.clearTimeout(uploadTimer);
		uploadTimer = window.setTimeout(() => {
			uploadTimer = undefined;
			if (!config || conflict || syncing) return;
			const latest = syncSignature(currentCharacters, currentLanguages);
			if (latest === config.lastSyncedSignature) return;
			void syncNow('local-change');
		}, 2600);
		return () => {
			if (uploadTimer) {
				window.clearTimeout(uploadTimer);
				uploadTimer = undefined;
			}
		};
	});

	async function loadState() {
		const [charResult, langResult, configResult] = await Promise.all([
			loadVaultValue<CharacterStore>(CHAR_KEY),
			loadVaultValue<ConlangStore>(LANG_KEY),
			loadVaultValue<SyncConfig>(CONFIG_KEY)
		]);
		storedCharacters = charResult.value?.characters ?? [];
		storedCharActiveId = charResult.value?.activeId ?? '';
		storedLanguages = langResult.value?.projects ?? [];
		storedLangActiveId = langResult.value?.activeId ?? '';
		config = configResult.value ?? null;
		ready = true;
		if (config) {
			startPolling();
			loadSyncTimer = window.setTimeout(() => {
				if (config && !conflict) void syncNow('auto-pull');
			}, 900);
		}
	}

	function startPolling() {
		if (pollTimer) window.clearInterval(pollTimer);
		pollTimer = window.setInterval(() => {
			if (document.visibilityState === 'visible' && config && !conflict && !syncing && !busy) {
				void syncNow('auto-pull');
			}
		}, 60_000);
	}

	function stopPolling() {
		if (pollTimer) window.clearInterval(pollTimer);
		pollTimer = undefined;
	}

	async function updateConfig(patch: Partial<SyncConfig>) {
		if (!config) return;
		const next = { ...config, ...patch };
		config = next;
		await writeVaultValue(CONFIG_KEY, next);
	}

	function formatSyncTime(timestamp: number | null): string {
		if (!timestamp) return 'Not yet';
		return new Intl.DateTimeFormat('en-GB', {
			day: 'numeric',
			month: 'short',
			hour: '2-digit',
			minute: '2-digit'
		}).format(new Date(timestamp));
	}

	function characterHasWork(character: CharacterRecord): boolean {
		return Object.values(character.fields).some((value) => value.trim().length > 0);
	}

	function languageHasWork(language: LanguageProject): boolean {
		return language.id !== 'lang-packilvanian-starter' || language.updatedAt !== language.createdAt;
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

	async function createNewSync() {
		const token = tokenInput.trim();
		error = '';
		if (!token) {
			error = 'Paste a GitHub token with gist access first.';
			return;
		}
		busy = true;
		status = 'Checking GitHub token…';
		try {
			const user = await getGitHubUser(token);
			status = 'Encrypting your folio and creating a secret gist…';
			const folio = createFolio(currentCharacters, currentLanguages);
			const signature = syncSignature(currentCharacters, currentLanguages);
			const key = generateShareKey();
			const encrypted = await encryptFolio(key, folio);
			const meta = await createSyncGist(token, encrypted);
			const now = Date.now();
			const next: SyncConfig = {
				version: 1,
				gistId: meta.id,
				gistUrl: meta.htmlUrl,
				shareKey: key,
				token,
				githubLogin: user.login,
				lastRemoteVersion: meta.version,
				lastSyncedSignature: signature,
				lastSyncedAt: now,
				connectedAt: now
			};
			config = next;
			await writeVaultValue(CONFIG_KEY, next);
			tokenInput = '';
			conflict = null;
			failedSignature = '';
			startPolling();
			status = `GitHub sync connected as @${user.login}. Copy the share code below to connect another device.`;
		} catch (err) {
			status = '';
			error = err instanceof Error ? err.message : 'Could not set up GitHub sync.';
		} finally {
			busy = false;
		}
	}

	async function joinSync() {
		const token = tokenInput.trim();
		error = '';
		if (!token) {
			error = 'Paste a GitHub token with gist access first.';
			return;
		}
		let parts;
		try {
			parts = parseShareCode(joinCodeInput);
		} catch (err) {
			error = err instanceof Error ? err.message : 'That share code is not valid.';
			return;
		}
		busy = true;
		status = 'Checking GitHub and unlocking the shared archive…';
		try {
			const user = await getGitHubUser(token);
			const snapshot = await fetchSyncGist(token, parts.gistId);
			const remote = await decryptFolio(parts.key, snapshot.content);
			const goesLocalHaveWork =
				currentCharacters.some(characterHasWork) || currentLanguages.some(languageHasWork);
			if (goesLocalHaveWork) {
				const confirmed = window.confirm(
					`This browser already has local work. Joining will replace it with the GitHub sync archive (${remote.characters.length} characters, ${remote.languages.length} languages). Export a Urth Folio first if you are unsure. Continue?`
				);
				if (!confirmed) {
					status = 'Join cancelled. Local work was kept.';
					return;
				}
			}
			const remoteSignature = syncSignature(remote.characters, remote.languages);
			const now = Date.now();
			const next: SyncConfig = {
				version: 1,
				gistId: snapshot.id,
				gistUrl: snapshot.htmlUrl,
				shareKey: parts.key,
				token,
				githubLogin: user.login,
				lastRemoteVersion: snapshot.version,
				lastSyncedSignature: remoteSignature,
				lastSyncedAt: now,
				connectedAt: now
			};
			await applyRemote(remote, next);
			tokenInput = '';
			joinCodeInput = '';
			conflict = null;
			failedSignature = '';
			startPolling();
			status = `Joined sync as @${user.login}. Loaded ${remote.characters.length} character${remote.characters.length === 1 ? '' : 's'} and ${remote.languages.length} language${remote.languages.length === 1 ? '' : 's'}. Changes will sync automatically.`;
		} catch (err) {
			status = '';
			error = err instanceof Error ? err.message : 'Could not join that sync archive.';
		} finally {
			busy = false;
		}
	}

	async function applyRemote(remote: UrthFolio, nextConfig: SyncConfig) {
		const charStore: CharacterStore = {
			version: CHARACTER_SCHEMA_VERSION,
			characters: remote.characters,
			activeId:
				storedCharActiveId && remote.characters.some((item) => item.id === storedCharActiveId)
					? storedCharActiveId
					: (remote.characters[0]?.id ?? '')
		};
		const langStore: ConlangStore = {
			version: CONLANG_SCHEMA_VERSION,
			projects: remote.languages,
			activeId:
				storedLangActiveId && remote.languages.some((item) => item.id === storedLangActiveId)
					? storedLangActiveId
					: (remote.languages[0]?.id ?? '')
		};
		storedCharacters = remote.characters;
		storedLanguages = remote.languages;
		storedCharActiveId = charStore.activeId;
		storedLangActiveId = langStore.activeId;
		await writeVaultValue(CHAR_KEY, charStore);
		await writeVaultValue(LANG_KEY, langStore);
		config = nextConfig;
		await writeVaultValue(CONFIG_KEY, nextConfig);
		applyingRemote = true;
		onDataReplaced?.({ characters: remote.characters, languages: remote.languages });
		applyingRemote = false;
	}

	async function syncNow(reason: 'manual' | 'auto-pull' | 'local-change') {
		if (!config || syncing || busy) return;
		if (conflict && reason !== 'manual') return;
		if (reason === 'manual') {
			failedSignature = '';
			error = '';
		}
		const activeConfig = config;
		syncing = true;
		try {
			const remote = await fetchSyncGist(activeConfig.token, activeConfig.gistId);
			const localSig = syncSignature(currentCharacters, currentLanguages);
			const remoteChanged = remote.version !== activeConfig.lastRemoteVersion;
			const localChanged = localSig !== activeConfig.lastSyncedSignature;
			if (remoteChanged && localChanged) {
				const remoteFolio = await decryptFolio(activeConfig.shareKey, remote.content);
				conflict = {
					remoteVersion: remote.version,
					remoteFolio,
					remoteSignature: syncSignature(remoteFolio.characters, remoteFolio.languages)
				};
				status = 'Sync conflict: this browser and GitHub both have changes since the last sync. Choose which copy to keep below.';
				return;
			}
			if (remoteChanged && !localChanged) {
				const remoteFolio = await decryptFolio(activeConfig.shareKey, remote.content);
				const remoteSig = syncSignature(remoteFolio.characters, remoteFolio.languages);
				if (remoteSig === localSig) {
					await updateConfig({
						lastRemoteVersion: remote.version,
						gistUrl: remote.htmlUrl || activeConfig.gistUrl,
						lastSyncedAt: Date.now()
					});
				} else {
					const next: SyncConfig = {
						...activeConfig,
						gistUrl: remote.htmlUrl || activeConfig.gistUrl,
						lastRemoteVersion: remote.version,
						lastSyncedSignature: remoteSig,
						lastSyncedAt: Date.now()
					};
					await applyRemote(remoteFolio, next);
					status = `Loaded a newer archive from GitHub (${remoteFolio.characters.length} characters, ${remoteFolio.languages.length} languages).`;
				}
				return;
			}
			if (localChanged && !remoteChanged) {
				await uploadLocal(activeConfig, reason);
				return;
			}
			if (reason === 'manual') status = `Already in sync · ${formatSyncTime(Date.now())}`;
		} catch (err) {
			error = err instanceof Error ? err.message : 'GitHub sync failed.';
			if (reason === 'local-change') {
				failedSignature = syncSignature(currentCharacters, currentLanguages);
			}
		} finally {
			syncing = false;
		}
	}

	async function uploadLocal(activeConfig: SyncConfig, reason: 'manual' | 'auto-pull' | 'local-change') {
		const folio = createFolio(currentCharacters, currentLanguages);
		const signature = syncSignature(currentCharacters, currentLanguages);
		const encrypted = await encryptFolio(activeConfig.shareKey, folio);
		const meta = await updateSyncGist(activeConfig.token, activeConfig.gistId, encrypted);
		await updateConfig({
			gistUrl: meta.htmlUrl || activeConfig.gistUrl,
			lastRemoteVersion: meta.version,
			lastSyncedSignature: signature,
			lastSyncedAt: Date.now()
		});
		failedSignature = '';
		status =
			reason === 'manual'
				? `Synced to GitHub · ${formatSyncTime(Date.now())}`
				: `Auto-saved encrypted folio to GitHub · ${formatSyncTime(Date.now())}`;
	}

	function manualSync() {
		void syncNow('manual');
	}

	async function copyShareCode() {
		error = '';
		if (!shareCode) return;
		if (await copyToClipboard(shareCode)) {
			status = 'Share code copied. Keep it private: it unlocks the encrypted gist.';
		} else {
			error = 'The browser would not copy the share code.';
		}
	}

	async function overwriteRemote() {
		if (!config || !conflict) return;
		error = '';
		busy = true;
		status = 'Encrypting this browser’s archive and updating GitHub…';
		try {
			const activeConfig = config;
			const encrypted = await encryptFolio(
				activeConfig.shareKey,
				createFolio(currentCharacters, currentLanguages)
			);
			const meta = await updateSyncGist(activeConfig.token, activeConfig.gistId, encrypted);
			const signature = syncSignature(currentCharacters, currentLanguages);
			await updateConfig({
				gistUrl: meta.htmlUrl || activeConfig.gistUrl,
				lastRemoteVersion: meta.version,
				lastSyncedSignature: signature,
				lastSyncedAt: Date.now()
			});
			conflict = null;
			failedSignature = '';
			status = `Kept this browser’s archive and overwrote the GitHub sync copy · ${formatSyncTime(Date.now())}`;
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not overwrite the GitHub copy.';
		} finally {
			busy = false;
		}
	}

	async function loadRemoteVersion() {
		if (!config || !conflict) return;
		if (
			!window.confirm(
				'Load the GitHub version into this browser? Local changes made since the last sync will be replaced.'
			)
		) {
			return;
		}
		busy = true;
		error = '';
		try {
			const activeConfig = config;
			const remote = conflict.remoteFolio;
			const next: SyncConfig = {
				...activeConfig,
				lastRemoteVersion: conflict.remoteVersion,
				lastSyncedSignature: conflict.remoteSignature,
				lastSyncedAt: Date.now()
			};
			await applyRemote(remote, next);
			conflict = null;
			failedSignature = '';
			status = `Loaded the GitHub version into this browser · ${formatSyncTime(Date.now())}`;
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not load the GitHub version.';
		} finally {
			busy = false;
		}
	}

	async function disconnectSync() {
		if (!config) return;
		if (
			!window.confirm(
				'Disconnect GitHub sync from this browser? The encrypted gist stays on GitHub; delete it there if you want it gone.'
			)
		) {
			return;
		}
		config = null;
		conflict = null;
		failedSignature = '';
		status = 'GitHub sync disconnected. Local work stays on this device.';
		error = '';
		stopPolling();
		await writeVaultValue(CONFIG_KEY, null);
	}
</script>

<section class="sync-panel" aria-labelledby="sync-title">
	<div class="sync-head">
		<div>
			<span class="small-caps">Urth Sync · GitHub auto-sync</span>
			<h2 id="sync-title" class="sync-title">Keep devices in step.</h2>
		</div>
		{#if ready && config}
			<p class="sync-account">
				Connected as <strong>@{config.githubLogin}</strong> ·
				<a class="text-link" href={config.gistUrl} target="_blank" rel="noopener">Encrypted gist ↗</a>
			</p>
		{/if}
	</div>

	{#if !ready}
		<p class="sync-note">Checking GitHub sync settings…</p>
	{:else if !config}
		<p class="sync-note">
			Save an encrypted copy of your folio in a secret GitHub Gist and sync it automatically across
			your devices. GitHub stores ciphertext; your share code unlocks it. The GitHub token stays in
			this browser and is sent only to api.github.com. Nothing is stored on Urth’s servers.
		</p>
		<details class="sync-details">
			<summary>Set up GitHub auto-sync</summary>
			<div class="sync-field">
				<label for="sync-token">GitHub token with gist access</label>
				<input
					id="sync-token"
					type="password"
					value={tokenInput}
					placeholder="ghp_… or github_pat_…"
					autocomplete="off"
					spellcheck="false"
					oninput={(event) => (tokenInput = event.currentTarget.value)}
				/>
				<p class="sync-hint">
					<a
						class="text-link"
						href="https://github.com/settings/tokens/new?scopes=gist&description=Urth%20Folio%20sync"
						target="_blank"
						rel="noopener">Create a classic token with only the gist scope ↗</a
					>. Revoke it on GitHub at any time. The token is saved in this browser’s local vault only.
				</p>
			</div>
			<div class="sync-actions">
				<button class="btn btn-yellow btn-sm" type="button" onclick={createNewSync} disabled={busy || !tokenInput.trim()}>
					Create new encrypted sync
				</button>
			</div>
			<p class="sync-or">or connect to an existing sync</p>
			<div class="sync-field">
				<label for="sync-join-code">Share code from another device</label>
				<input
					id="sync-join-code"
					type="text"
					value={joinCodeInput}
					placeholder="URTH-SYNC-1:…"
					autocomplete="off"
					spellcheck="false"
					oninput={(event) => (joinCodeInput = event.currentTarget.value)}
				/>
			</div>
			<div class="sync-actions">
				<button
					class="btn btn-light btn-sm"
					type="button"
					onclick={joinSync}
					disabled={busy || !tokenInput.trim() || !joinCodeInput.trim()}
				>
					Join existing sync
				</button>
			</div>
			<p class="sync-hint">
				Joining checks the share code against the gist with your token. If this browser already has
				local work, it asks before replacing it.
			</p>
		</details>
	{:else}
		<p class="sync-note">
			Changes upload automatically a few seconds after you stop typing. This page also checks GitHub
			when it opens, when you return to the tab, every minute, and when you press Sync now.
		</p>
		<div class="sync-state-row">
			<p class="sync-state" aria-live="polite">
				{#if syncing}
					Syncing with GitHub…
				{:else}
					Last sync: <strong>{formatSyncTime(config.lastSyncedAt)}</strong>
				{/if}
				{#if hasUnsynced && !syncing && !conflict}
					<span class="sync-pending"> · changes waiting to upload</span>
				{/if}
			</p>
			<div class="sync-actions">
				<button class="btn btn-yellow btn-sm" type="button" onclick={manualSync} disabled={syncing || busy}>
					Sync now
				</button>
				<button class="btn btn-light btn-sm" type="button" onclick={copyShareCode}>Copy share code</button>
			</div>
		</div>

		{#if conflict}
			<div class="sync-conflict" role="alert">
				<p>
					<strong>Sync conflict.</strong> This browser and GitHub both changed since the last sync.
					Pick one copy; nothing has been overwritten yet.
				</p>
				<p class="sync-conflict-meta">
					This browser: {currentCharacters.length} character{currentCharacters.length === 1 ? '' : 's'},
					{currentLanguages.length} language{currentLanguages.length === 1 ? '' : 's'}.
					GitHub: {conflict.remoteFolio.characters.length} character{conflict.remoteFolio.characters.length === 1 ? '' : 's'},
					{conflict.remoteFolio.languages.length} language{conflict.remoteFolio.languages.length === 1 ? '' : 's'}.
				</p>
				<div class="sync-actions">
					<button class="btn btn-yellow btn-sm" type="button" onclick={overwriteRemote} disabled={busy || syncing}>
						Keep this browser and overwrite GitHub
					</button>
					<button class="btn btn-light btn-sm" type="button" onclick={loadRemoteVersion} disabled={busy || syncing}>
						Load the GitHub version
					</button>
				</div>
				<p class="sync-hint">
					If you are unsure, cancel nothing yet: export a Urth Folio from the panel above first, then
					choose.
				</p>
			</div>
		{/if}

		<details class="sync-details">
			<summary>Share code &amp; connection</summary>
			<div class="sync-field">
				<label for="sync-share-code">Share code (keep private)</label>
				<input id="sync-share-code" class="share-code" type="text" readonly value={shareCode} />
				<p class="sync-hint">
					Anyone with this code and access to the gist can decrypt the archive. Use it on another
					device with a GitHub token to join this sync. Keep it like a password.
				</p>
			</div>
			<div class="sync-actions">
				<button class="btn btn-light btn-sm" type="button" onclick={copyShareCode}>Copy share code</button>
				<button class="btn btn-light btn-sm btn-danger" type="button" onclick={disconnectSync}>Disconnect sync</button>
			</div>
		</details>
	{/if}

	{#if status}
		<p class="sync-status" role="status">{status}</p>
	{/if}
	{#if error}
		<p class="sync-error" role="alert">{error}</p>
	{/if}
</section>

<style>
	.sync-panel {
		margin-top: 10px;
		padding: 15px 18px 14px;
		border: 1px solid var(--line);
		background: #fff;
	}

	.sync-head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: 8px 20px;
	}

	.sync-title {
		margin: 3px 0 0;
		font-family: var(--font-display);
		font-size: 21px;
		font-weight: 900;
		line-height: 1.05;
		letter-spacing: -0.015em;
	}

	.sync-account {
		margin: 0;
		color: var(--muted);
		font-size: 11px;
		line-height: 1.6;
	}

	.sync-account strong {
		color: var(--ink);
	}

	.sync-note {
		max-width: 860px;
		margin: 9px 0 10px;
		color: var(--muted);
		font-size: 12.5px;
		line-height: 1.65;
	}

	.sync-details {
		margin-top: 4px;
		padding-top: 10px;
		border-top: 1px solid var(--line);
	}

	.sync-details summary {
		color: var(--ink);
		font-size: 12px;
		font-weight: 700;
		cursor: pointer;
	}

	.sync-field {
		margin-top: 10px;
	}

	.sync-field label {
		display: block;
		margin-bottom: 4px;
		color: var(--muted);
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.sync-field input {
		width: 100%;
		min-height: 36px;
		padding: 0 9px;
		border: 1px solid var(--line);
		border-radius: 2px;
		background: #fff;
		color: var(--ink);
		font: inherit;
		font-size: 12.5px;
	}

	.sync-field input.share-code {
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
		font-size: 11px;
	}

	.sync-field input:focus {
		outline: 2px solid var(--green);
		outline-offset: 1px;
	}

	.sync-hint {
		margin: 5px 0 0;
		color: var(--muted);
		font-size: 10.5px;
		line-height: 1.6;
	}

	.sync-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 7px;
		margin-top: 10px;
	}

	.sync-or {
		margin: 14px 0 0;
		padding-top: 11px;
		border-top: 1px dotted var(--line);
		color: var(--muted);
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.sync-state-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 8px 16px;
		padding-top: 2px;
	}

	.sync-state {
		margin: 0;
		color: var(--muted);
		font-size: 11.5px;
		line-height: 1.5;
	}

	.sync-state strong {
		color: var(--ink);
	}

	.sync-pending {
		color: #7e1e1e;
		font-weight: 600;
	}

	.sync-state-row .sync-actions {
		margin-top: 0;
	}

	.sync-conflict {
		margin-top: 12px;
		padding: 11px 12px;
		border: 1px solid var(--ink);
		background: var(--paper);
	}

	.sync-conflict p {
		margin: 0 0 5px;
		font-size: 12px;
		line-height: 1.6;
	}

	.sync-conflict .sync-conflict-meta {
		color: var(--muted);
		font-size: 11px;
	}

	.sync-conflict .sync-actions {
		margin-top: 8px;
	}

	.sync-conflict .sync-hint {
		margin-top: 8px;
	}

	.btn-danger {
		color: #7e1e1e;
	}

	.sync-status,
	.sync-error {
		margin: 10px 0 0;
		font-size: 11.5px;
		line-height: 1.6;
	}

	.sync-status {
		color: var(--green);
		font-weight: 600;
	}

	.sync-error {
		color: #7e1e1e;
		font-weight: 600;
	}

	@media (max-width: 640px) {
		.sync-account {
			text-align: left;
		}
	}

	@media print {
		.sync-panel {
			display: none !important;
		}
	}
</style>
