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
	import {
		CourierApiError,
		buildWaybill,
		courierKeysForMaster,
		courierSignature,
		decryptCourierEnvelope,
		deleteCourierArchive,
		encryptFolioForCourier,
		generateMasterKey,
		getCourierArchive,
		getCourierStatus,
		logoutCourier,
		parseWaybill,
		putCourierArchive,
		verifyCourierInvite,
		type CourierConfig,
		type CourierEnvelope,
		type CourierStatus
	} from '../courier';
	import { createFolio, type UrthFolio } from '../folio';
	import { loadVaultValue, writeVaultValue } from '../vault';

	const CHAR_KEY = 'characters.v1';
	const LANG_KEY = 'conlang.v1';
	const CONFIG_KEY = 'courier-config';

	interface CourierConflict {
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
	let statusInfo = $state<CourierStatus | null>(null);
	let config = $state<CourierConfig | null>(null);
	let storedCharacters = $state<CharacterRecord[]>([]);
	let storedLanguages = $state<LanguageProject[]>([]);
	let storedCharActiveId = $state('');
	let storedLangActiveId = $state('');
	let inviteCode = $state('');
	let joinWaybill = $state('');
	let busy = $state(false);
	let syncing = $state(false);
	let status = $state('');
	let error = $state('');
	let conflict = $state<CourierConflict | null>(null);
	let failedSignature = $state('');
	let applyingRemote = $state(false);

	let pollTimer: number | undefined;
	let loadTimer: number | undefined;
	let uploadTimer: number | undefined;

	const currentCharacters = $derived(characters ?? storedCharacters);
	const currentLanguages = $derived(languages ?? storedLanguages);
	const localSignature = $derived(courierSignature(currentCharacters, currentLanguages));
	const verified = $derived(Boolean(statusInfo?.verified));
	const storageReady = $derived(Boolean(statusInfo?.storageReady));
	const waybill = $derived(config ? buildWaybill(config.slot, config.masterKey) : '');
	const hasUnsynced = $derived(Boolean(config) && localSignature !== config?.lastSyncedSignature);

	onMount(() => {
		void loadState();
		const handleFocus = () => {
			if (config && verified && !conflict && !syncing && !busy) void syncNow('auto-pull');
		};
		const handleVisibility = () => {
			if (document.visibilityState === 'visible' && config && verified && !conflict && !syncing && !busy) {
				void syncNow('auto-pull');
			}
		};
		window.addEventListener('focus', handleFocus);
		document.addEventListener('visibilitychange', handleVisibility);
		return () => {
			window.removeEventListener('focus', handleFocus);
			document.removeEventListener('visibilitychange', handleVisibility);
			if (pollTimer) window.clearInterval(pollTimer);
			if (loadTimer) window.clearTimeout(loadTimer);
			if (uploadTimer) window.clearTimeout(uploadTimer);
		};
	});

	$effect(() => {
		const signature = localSignature;
		const currentConfig = config;
		const hasConflict = Boolean(conflict);
		const failed = failedSignature;
		const isSyncing = syncing;
		const isApplying = applyingRemote;
		const isVerified = verified;
		const canStore = storageReady;
		if (!ready || !currentConfig || hasConflict || isApplying || !isVerified || !canStore) return;
		if (signature === currentConfig.lastSyncedSignature) return;
		if (signature === failed) return;
		if (isSyncing) return;
		if (uploadTimer) window.clearTimeout(uploadTimer);
		uploadTimer = window.setTimeout(() => {
			uploadTimer = undefined;
			if (!config || conflict || syncing || !statusInfo?.verified) return;
			const latest = courierSignature(currentCharacters, currentLanguages);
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
			loadVaultValue<CourierConfig>(CONFIG_KEY)
		]);
		storedCharacters = charResult.value?.characters ?? [];
		storedCharActiveId = charResult.value?.activeId ?? '';
		storedLanguages = langResult.value?.projects ?? [];
		storedLangActiveId = langResult.value?.activeId ?? '';
		config = configResult.value ?? null;
		// Retire the earlier personal GitHub token record if one is still present.
		void writeVaultValue('sync-config', null);
		await refreshStatus(false);
		ready = true;
		if (config) {
			startPolling();
			loadTimer = window.setTimeout(() => {
				if (config && statusInfo?.verified && !conflict) void syncNow('auto-pull');
			}, 900);
		}
	}

	async function refreshStatus(showError = true): Promise<boolean> {
		try {
			statusInfo = await getCourierStatus();
			return true;
		} catch (err) {
			if (showError) error = err instanceof Error ? err.message : 'Could not check Courier status.';
			return false;
		}
	}

	function startPolling() {
		if (pollTimer) window.clearInterval(pollTimer);
		pollTimer = window.setInterval(() => {
			if (document.visibilityState === 'visible' && config && statusInfo?.verified && !conflict && !syncing && !busy) {
				void syncNow('auto-pull');
			}
		}, 60_000);
	}

	function stopPolling() {
		if (pollTimer) window.clearInterval(pollTimer);
		pollTimer = undefined;
	}

	function formatTime(timestamp: number | null): string {
		if (!timestamp) return 'Not yet';
		return new Intl.DateTimeFormat('en-GB', {
			day: 'numeric',
			month: 'short',
			hour: '2-digit',
			minute: '2-digit'
		}).format(new Date(timestamp));
	}

	function formatExpiry(seconds: number | null): string {
		if (!seconds) return '';
		return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(
			new Date(seconds * 1000)
		);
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

	async function verifyInvite() {
		busy = true;
		error = '';
		status = 'Checking invite code…';
		try {
			await verifyCourierInvite(inviteCode);
			await refreshStatus();
			inviteCode = '';
			status = config
				? 'Verified. Resuming community saving…'
				: 'Verified member. You can now create or join a Courier archive.';
			if (config) void syncNow('manual');
		} catch (err) {
			status = '';
			error = err instanceof Error ? err.message : 'Could not verify that invite code.';
		} finally {
			busy = false;
		}
	}

	async function signOut() {
		busy = true;
		error = '';
		try {
			await logoutCourier();
			await refreshStatus();
			status = 'Signed out of Courier verification. Local work stays in this browser.';
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not sign out.';
		} finally {
			busy = false;
		}
	}

	async function createArchive() {
		if (!statusInfo?.verified) {
			error = 'Verify with a maintainer invite code first.';
			return;
		}
		busy = true;
		error = '';
		status = 'Encrypting your folio and sending it to the community archive…';
		try {
			const masterKey = generateMasterKey();
			const { slot, authKey } = await courierKeysForMaster(masterKey);
			const signature = courierSignature(currentCharacters, currentLanguages);
			const envelope = await encryptFolioForCourier(masterKey, createFolio(currentCharacters, currentLanguages));
			const { version } = await putCourierArchive(authKey, slot, envelope);
			const now = Date.now();
			const next: CourierConfig = {
				version: 2,
				slot,
				masterKey,
				lastRemoteVersion: version,
				lastSyncedSignature: signature,
				lastSyncedAt: now,
				connectedAt: now
			};
			config = next;
			await writeVaultValue(CONFIG_KEY, next);
			conflict = null;
			failedSignature = '';
			startPolling();
			status = 'Community archive created. Copy the Waybill below to connect another device.';
		} catch (err) {
			await handleCourierError(err, 'Could not create the community archive.');
		} finally {
			busy = false;
		}
	}

	async function joinArchive() {
		if (!statusInfo?.verified) {
			error = 'Verify with a maintainer invite code first.';
			return;
		}
		busy = true;
		error = '';
		status = 'Checking the Waybill and unlocking the community archive…';
		try {
			const parts = parseWaybill(joinWaybill);
			const { slot, authKey } = await courierKeysForMaster(parts.masterKey);
			if (slot !== parts.slot) throw new Error('That Waybill does not match its archive slot. Check that it was copied completely.');
			const remote = await getCourierArchive(authKey, parts.slot);
			const remoteFolio = await decryptCourierEnvelope(parts.masterKey, remote.envelope as CourierEnvelope);
			const localHasWork =
				currentCharacters.some(characterHasWork) || currentLanguages.some(languageHasWork);
			if (localHasWork) {
				const confirmed = window.confirm(
					`This browser already has local work. Joining will replace it with the Courier archive (${remoteFolio.characters.length} characters, ${remoteFolio.languages.length} languages). Export a Urth Folio first if you are unsure. Continue?`
				);
				if (!confirmed) {
					status = 'Join cancelled. Local work was kept.';
					return;
				}
			}
			const remoteSignature = courierSignature(remoteFolio.characters, remoteFolio.languages);
			const now = Date.now();
			const next: CourierConfig = {
				version: 2,
				slot: parts.slot,
				masterKey: parts.masterKey,
				lastRemoteVersion: remote.version,
				lastSyncedSignature: remoteSignature,
				lastSyncedAt: now,
				connectedAt: now
			};
			await applyRemote(remoteFolio, next);
			joinWaybill = '';
			conflict = null;
			failedSignature = '';
			startPolling();
			status = `Joined the Courier archive. Loaded ${remoteFolio.characters.length} character${remoteFolio.characters.length === 1 ? '' : 's'} and ${remoteFolio.languages.length} language${remoteFolio.languages.length === 1 ? '' : 's'}. Changes save automatically.`;
		} catch (err) {
			await handleCourierError(err, 'Could not join that Courier archive.');
		} finally {
			busy = false;
		}
	}

	async function applyRemote(remote: UrthFolio, nextConfig: CourierConfig) {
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

	async function handleCourierError(err: unknown, fallback: string) {
		if (err instanceof CourierApiError && err.status === 401) {
			await refreshStatus(false);
			error = 'Verification expired or was revoked. Enter a maintainer invite code again to resume community saving.';
			return;
		}
		error = err instanceof Error ? err.message : fallback;
	}

	async function syncNow(reason: 'manual' | 'auto-pull' | 'local-change') {
		if (!config || syncing || busy || !statusInfo?.verified) return;
		if (conflict && reason !== 'manual') return;
		if (reason === 'manual') {
			failedSignature = '';
			error = '';
		}
		const activeConfig = config;
		syncing = true;
		try {
			const { authKey } = await courierKeysForMaster(activeConfig.masterKey);
			const remote = await getCourierArchive(authKey, activeConfig.slot);
			const localSig = courierSignature(currentCharacters, currentLanguages);
			const remoteChanged = remote.version !== activeConfig.lastRemoteVersion;
			const localChanged = localSig !== activeConfig.lastSyncedSignature;
			if (remoteChanged && localChanged) {
				const remoteFolio = await decryptCourierEnvelope(activeConfig.masterKey, remote.envelope as CourierEnvelope);
				conflict = {
					remoteVersion: remote.version,
					remoteFolio,
					remoteSignature: courierSignature(remoteFolio.characters, remoteFolio.languages)
				};
				status = 'Courier conflict: this browser and the community archive both have changes since the last save. Choose which copy to keep below.';
				return;
			}
			if (remoteChanged && !localChanged) {
				const remoteFolio = await decryptCourierEnvelope(activeConfig.masterKey, remote.envelope as CourierEnvelope);
				const remoteSig = courierSignature(remoteFolio.characters, remoteFolio.languages);
				if (remoteSig === localSig) {
					const next = { ...activeConfig, lastRemoteVersion: remote.version, lastSyncedAt: Date.now() };
					config = next;
					await writeVaultValue(CONFIG_KEY, next);
				} else {
					const next: CourierConfig = {
						...activeConfig,
						lastRemoteVersion: remote.version,
						lastSyncedSignature: remoteSig,
						lastSyncedAt: Date.now()
					};
					await applyRemote(remoteFolio, next);
					status = `Loaded a newer copy from the community archive (${remoteFolio.characters.length} characters, ${remoteFolio.languages.length} languages).`;
				}
				return;
			}
			if (localChanged && !remoteChanged) {
				await uploadLocal(activeConfig, reason);
				return;
			}
			if (reason === 'manual') status = `Already in step with the community archive · ${formatTime(Date.now())}`;
		} catch (err) {
			await handleCourierError(err, 'Community saving failed.');
			if (reason === 'local-change') {
				failedSignature = courierSignature(currentCharacters, currentLanguages);
			}
		} finally {
			syncing = false;
		}
	}

	async function uploadLocal(activeConfig: CourierConfig, reason: 'manual' | 'auto-pull' | 'local-change') {
		const folio = createFolio(currentCharacters, currentLanguages);
		const signature = courierSignature(currentCharacters, currentLanguages);
		const { authKey } = await courierKeysForMaster(activeConfig.masterKey);
		const envelope = await encryptFolioForCourier(activeConfig.masterKey, folio);
		const { version } = await putCourierArchive(authKey, activeConfig.slot, envelope);
		const next: CourierConfig = {
			...activeConfig,
			lastRemoteVersion: version,
			lastSyncedSignature: signature,
			lastSyncedAt: Date.now()
		};
		config = next;
		await writeVaultValue(CONFIG_KEY, next);
		failedSignature = '';
		status =
			reason === 'manual'
				? `Saved to the community archive · ${formatTime(Date.now())}`
				: `Auto-saved to the community archive · ${formatTime(Date.now())}`;
	}

	function manualSync() {
		void syncNow('manual');
	}

	async function copyWaybill() {
		error = '';
		if (!waybill) return;
		if (await copyToClipboard(waybill)) {
			status = 'Waybill copied. Keep it private: it unlocks the archive for verified members.';
		} else {
			error = 'The browser would not copy the Waybill.';
		}
	}

	async function overwriteRemote() {
		if (!config || !conflict) return;
		error = '';
		busy = true;
		status = 'Encrypting this browser’s archive and updating the community copy…';
		try {
			const activeConfig = config;
			const { authKey } = await courierKeysForMaster(activeConfig.masterKey);
			const signature = courierSignature(currentCharacters, currentLanguages);
			const envelope = await encryptFolioForCourier(activeConfig.masterKey, createFolio(currentCharacters, currentLanguages));
			const { version } = await putCourierArchive(authKey, activeConfig.slot, envelope);
			const next: CourierConfig = {
				...activeConfig,
				lastRemoteVersion: version,
				lastSyncedSignature: signature,
				lastSyncedAt: Date.now()
			};
			config = next;
			await writeVaultValue(CONFIG_KEY, next);
			conflict = null;
			failedSignature = '';
			status = `Kept this browser’s archive and updated the community copy · ${formatTime(Date.now())}`;
		} catch (err) {
			await handleCourierError(err, 'Could not overwrite the community copy.');
		} finally {
			busy = false;
		}
	}

	async function loadRemoteVersion() {
		if (!config || !conflict) return;
		if (
			!window.confirm(
				'Load the community archive copy into this browser? Local changes made since the last save will be replaced.'
			)
		) {
			return;
		}
		busy = true;
		error = '';
		try {
			const activeConfig = config;
			const remote = conflict.remoteFolio;
			const next: CourierConfig = {
				...activeConfig,
				lastRemoteVersion: conflict.remoteVersion,
				lastSyncedSignature: conflict.remoteSignature,
				lastSyncedAt: Date.now()
			};
			await applyRemote(remote, next);
			conflict = null;
			failedSignature = '';
			status = `Loaded the community copy · ${formatTime(Date.now())}`;
		} catch (err) {
			await handleCourierError(err, 'Could not load the community copy.');
		} finally {
			busy = false;
		}
	}

	async function deleteArchive() {
		if (!config) return;
		const confirmed = window.confirm(
			'Delete the community archive for this Waybill? Other devices using it will lose the remote copy. Your local copy stays in this browser. GitHub history may keep earlier encrypted versions.'
		);
		if (!confirmed) return;
		busy = true;
		error = '';
		try {
			const activeConfig = config;
			const { authKey } = await courierKeysForMaster(activeConfig.masterKey);
			await deleteCourierArchive(authKey, activeConfig.slot);
			config = null;
			conflict = null;
			failedSignature = '';
			await writeVaultValue(CONFIG_KEY, null);
			stopPolling();
			status = 'Community archive deleted. Local work stays in this browser.';
		} catch (err) {
			await handleCourierError(err, 'Could not delete the community archive.');
		} finally {
			busy = false;
		}
	}

	async function disconnectLocal() {
		if (!config) return;
		if (
			!window.confirm(
				'Disconnect this browser from the community archive? The remote copy stays in the community archive and can be rejoined with the Waybill.'
			)
		) {
			return;
		}
		config = null;
		conflict = null;
		failedSignature = '';
		stopPolling();
		await writeVaultValue(CONFIG_KEY, null);
		status = 'This browser is disconnected from the community archive. Local work stays here.';
	}
</script>

<section class="courier-panel" aria-labelledby="courier-title">
	<div class="courier-head">
		<div>
			<span class="small-caps">Urth Courier · community saving</span>
			<h2 id="courier-title" class="courier-title">Keep it in the community archive.</h2>
		</div>
		{#if ready && statusInfo}
			<p class="courier-account">
				{#if verified}
					<span class="courier-dot ok"></span>Verified member{#if statusInfo.expiresAt}{' '}· until {formatExpiry(statusInfo.expiresAt)}{/if}
				{:else}
					<span class="courier-dot"></span>Verification required to save
				{/if}
			</p>
		{/if}
	</div>

	<p class="courier-note">
		Urth Courier keeps an encrypted copy of your Folio in the community GitHub archive and syncs it across
		your devices. Only members verified by a maintainer invite code can save. Everyone can still use the
		local tools and export a Urth Folio. The archive never sees your Waybill key or plaintext.
	</p>

	{#if !ready}
		<p class="courier-note">Checking Courier setup…</p>
	{:else if !statusInfo}
		<p class="courier-error" role="alert">{error || 'Courier status is unavailable.'}</p>
		<div class="courier-actions">
			<button class="btn btn-light btn-sm" type="button" onclick={() => void refreshStatus()}>Try again</button>
		</div>
	{:else}
		{#if !statusInfo.inviteConfigured && !verified}
			<p class="courier-warning">
				Invite-code verification is not configured on this deployment yet. Local tools and exports still
				work.
			</p>
		{/if}

		{#if !verified}
			<div class="courier-verify">
				<label for="courier-invite-code">Maintainer invite code</label>
				<div class="courier-input-row">
					<input
						id="courier-invite-code"
						type="password"
						value={inviteCode}
						placeholder="URTH-INV-…"
						autocomplete="off"
						spellcheck="false"
						disabled={!statusInfo.inviteConfigured || busy}
						oninput={(event) => (inviteCode = event.currentTarget.value)}
					/>
					<button
						class="btn btn-yellow btn-sm"
						type="button"
						onclick={verifyInvite}
						disabled={!statusInfo.inviteConfigured || busy || !inviteCode.trim()}
					>
						Verify invite code
					</button>
				</div>
				<p class="courier-hint">
					Invite codes are issued by Urth maintainers. Verification lasts for this browser session; you
					can sign out at any time.
				</p>
			</div>
		{:else if !config}
			<p class="courier-note courier-verified-note">
				You are verified. Create a new community archive or join an existing one with a Waybill.
			</p>
			{#if !storageReady}
				<p class="courier-warning">
					Community archive storage is not switched on yet. A maintainer still needs to finish the
					community GitHub setup.
				</p>
			{/if}
			<div class="courier-start">
				<div class="courier-start-block">
					<h3>New archive</h3>
					<p>Encrypt this browser’s Folio and send it to the community archive. You will get a Waybill.</p>
					<button
						class="btn btn-yellow btn-sm"
						type="button"
						onclick={createArchive}
						disabled={busy || !storageReady}
					>
						Create community archive
					</button>
				</div>
				<div class="courier-start-block">
					<h3>Join with a Waybill</h3>
					<p>Already have a Waybill from another device? Unlock the archive here.</p>
					<label for="courier-join-waybill">Waybill</label>
					<input
						id="courier-join-waybill"
						type="text"
						value={joinWaybill}
						placeholder="URTH-WAY-2:…"
						autocomplete="off"
						spellcheck="false"
						oninput={(event) => (joinWaybill = event.currentTarget.value)}
					/>
					<button
						class="btn btn-light btn-sm"
						type="button"
						onclick={joinArchive}
						disabled={busy || !storageReady || !joinWaybill.trim()}
					>
						Join Courier archive
					</button>
				</div>
			</div>
		{:else}
			<p class="courier-note">
				Changes save automatically a few seconds after you stop typing. This page also checks the
				community archive on load, on focus, every minute, and when you press Sync now.
			</p>
			<div class="courier-state-row">
				<p class="courier-state" aria-live="polite">
					{#if syncing}
						Checking the community archive…
					{:else}
						Last saved: <strong>{formatTime(config.lastSyncedAt)}</strong>
					{/if}
					{#if hasUnsynced && !syncing && !conflict}
						<span class="courier-pending"> · changes waiting to save</span>
					{/if}
				</p>
				<div class="courier-actions">
					<button class="btn btn-yellow btn-sm" type="button" onclick={manualSync} disabled={syncing || busy}>
						Sync now
					</button>
					<button class="btn btn-light btn-sm" type="button" onclick={copyWaybill}>Copy Waybill</button>
				</div>
			</div>

			{#if conflict}
				<div class="courier-conflict" role="alert">
					<p>
						<strong>Courier conflict.</strong> This browser and the community archive both changed since
						the last save. Pick one copy; nothing has been overwritten yet.
					</p>
					<p class="courier-conflict-meta">
						This browser: {currentCharacters.length} character{currentCharacters.length === 1 ? '' : 's'},
						{currentLanguages.length} language{currentLanguages.length === 1 ? '' : 's'}.
						Community archive: {conflict.remoteFolio.characters.length} character{conflict.remoteFolio.characters.length === 1 ? '' : 's'},
						{conflict.remoteFolio.languages.length} language{conflict.remoteFolio.languages.length === 1 ? '' : 's'}.
					</p>
					<div class="courier-actions">
						<button class="btn btn-yellow btn-sm" type="button" onclick={overwriteRemote} disabled={busy || syncing}>
							Keep this browser and update the archive
						</button>
						<button class="btn btn-light btn-sm" type="button" onclick={loadRemoteVersion} disabled={busy || syncing}>
							Load the community copy
						</button>
					</div>
					<p class="courier-hint">
						If you are unsure, export a Urth Folio from the panel above before choosing.
					</p>
				</div>
			{/if}

			<details class="courier-details">
				<summary>Waybill &amp; connection</summary>
				<div class="courier-field">
					<label for="courier-waybill">Waybill (keep private)</label>
					<input id="courier-waybill" class="waybill" type="text" readonly value={waybill} />
					<p class="courier-hint">
						A verified member with this Waybill can open this archive on another device. Keep it like a
						password. Lose it and the archive cannot be decrypted; export a Urth Folio as a backup too.
					</p>
				</div>
				<div class="courier-actions">
					<button class="btn btn-light btn-sm" type="button" onclick={copyWaybill}>Copy Waybill</button>
					<button class="btn btn-light btn-sm btn-danger" type="button" onclick={deleteArchive} disabled={busy}>
						Delete community archive
					</button>
					<button class="btn btn-light btn-sm" type="button" onclick={disconnectLocal} disabled={busy}>
						Disconnect this browser
					</button>
				</div>
				<p class="courier-hint">
					Deleting removes the current archive from GitHub; earlier encrypted versions may remain in Git
					history. Disconnecting leaves the archive for other devices.
				</p>
			</details>

			<div class="courier-signout">
				<button class="courier-link" type="button" onclick={signOut} disabled={busy}>Sign out of verification</button>
			</div>
		{/if}

		{#if verified && !config}
			<div class="courier-signout">
				<button class="courier-link" type="button" onclick={signOut} disabled={busy}>Sign out of verification</button>
			</div>
		{/if}
	{/if}

	{#if status}
		<p class="courier-status" role="status">{status}</p>
	{/if}
	{#if error}
		<p class="courier-error" role="alert">{error}</p>
	{/if}
</section>

<style>
	.courier-panel {
		margin-top: 10px;
		padding: 15px 18px 14px;
		border: 1px solid var(--line);
		background: #fff;
	}

	.courier-head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: 8px 20px;
	}

	.courier-title {
		margin: 3px 0 0;
		font-family: var(--font-display);
		font-size: 21px;
		font-weight: 900;
		line-height: 1.05;
		letter-spacing: -0.015em;
	}

	.courier-account {
		display: flex;
		align-items: center;
		gap: 5px;
		margin: 0;
		color: var(--muted);
		font-size: 11px;
		line-height: 1.6;
	}

	.courier-dot {
		display: inline-block;
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--muted);
	}

	.courier-dot.ok {
		background: var(--green);
	}

	.courier-note {
		max-width: 860px;
		margin: 9px 0 10px;
		color: var(--muted);
		font-size: 12.5px;
		line-height: 1.65;
	}

	.courier-verified-note {
		color: var(--ink);
	}

	.courier-warning {
		max-width: 820px;
		margin: 0 0 10px;
		color: #7e1e1e;
		font-size: 11.5px;
		font-weight: 600;
		line-height: 1.6;
	}

	.courier-verify {
		padding-top: 2px;
	}

	.courier-verify label,
	.courier-field label,
	.courier-start-block label {
		display: block;
		margin-bottom: 4px;
		color: var(--muted);
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.courier-input-row {
		display: flex;
		flex-wrap: wrap;
		gap: 7px;
		align-items: stretch;
	}

	.courier-verify input,
	.courier-start-block input,
	.courier-field input {
		flex: 1 1 260px;
		width: 100%;
		min-height: 34px;
		padding: 0 9px;
		border: 1px solid var(--line);
		border-radius: 2px;
		background: #fff;
		color: var(--ink);
		font: inherit;
		font-size: 12.5px;
	}

	.courier-field input.waybill {
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
		font-size: 11px;
	}

	.courier-verify input:focus,
	.courier-start-block input:focus,
	.courier-field input:focus {
		outline: 2px solid var(--green);
		outline-offset: 1px;
	}

	.courier-hint {
		margin: 5px 0 0;
		color: var(--muted);
		font-size: 10.5px;
		line-height: 1.6;
	}

	.courier-start {
		display: grid;
		grid-template-columns: 1fr;
		gap: 15px 26px;
	}

	@media (min-width: 760px) {
		.courier-start {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	.courier-start-block {
		padding-top: 11px;
		border-top: 1px solid var(--line);
	}

	.courier-start-block h3 {
		margin: 0 0 4px;
		font-family: var(--font-display);
		font-size: 18px;
		font-weight: 900;
		line-height: 1.05;
		letter-spacing: -0.01em;
	}

	.courier-start-block p {
		margin: 0 0 9px;
		color: var(--muted);
		font-size: 11.5px;
		line-height: 1.6;
	}

	.courier-start-block input {
		margin-bottom: 7px;
	}

	.courier-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 7px;
		margin-top: 10px;
	}

	.courier-state-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 8px 16px;
		padding-top: 2px;
	}

	.courier-state {
		margin: 0;
		color: var(--muted);
		font-size: 11.5px;
		line-height: 1.5;
	}

	.courier-state strong {
		color: var(--ink);
	}

	.courier-pending {
		color: #7e1e1e;
		font-weight: 600;
	}

	.courier-state-row .courier-actions {
		margin-top: 0;
	}

	.courier-conflict {
		margin-top: 12px;
		padding: 11px 12px;
		border: 1px solid var(--ink);
		background: var(--paper);
	}

	.courier-conflict p {
		margin: 0 0 5px;
		font-size: 12px;
		line-height: 1.6;
	}

	.courier-conflict .courier-conflict-meta {
		color: var(--muted);
		font-size: 11px;
	}

	.courier-conflict .courier-actions {
		margin-top: 8px;
	}

	.courier-conflict .courier-hint {
		margin-top: 8px;
	}

	.courier-details {
		margin-top: 12px;
		padding-top: 10px;
		border-top: 1px solid var(--line);
	}

	.courier-details summary {
		color: var(--ink);
		font-size: 12px;
		font-weight: 700;
		cursor: pointer;
	}

	.courier-field {
		margin-top: 10px;
	}

	.courier-signout {
		margin-top: 10px;
	}

	.courier-link {
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--muted);
		font: inherit;
		font-size: 11px;
		text-decoration: underline;
		text-underline-offset: 2px;
		cursor: pointer;
	}

	.courier-link:hover {
		color: var(--ink);
	}

	.btn-danger {
		color: #7e1e1e;
	}

	.courier-status,
	.courier-error {
		margin: 10px 0 0;
		font-size: 11.5px;
		line-height: 1.6;
	}

	.courier-status {
		color: var(--green);
		font-weight: 600;
	}

	.courier-error {
		color: #7e1e1e;
		font-weight: 600;
	}

	@media (max-width: 680px) {
		.courier-account {
			text-align: left;
		}
	}

	@media print {
		.courier-panel {
			display: none !important;
		}
	}
</style>
