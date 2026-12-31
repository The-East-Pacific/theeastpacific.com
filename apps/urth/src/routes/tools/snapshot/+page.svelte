<script lang="ts">
	import { onMount } from 'svelte';
	import Seo from '../../../../../../packages/ui/src/components/Seo.svelte';
	import { checkPage } from '../../../lib/checker';
	import { buildSnapshotEntity } from '../../../lib/snapshot-entity';
	import {
		CARD_FORMATS,
		drawSnapshotCard,
		type CardEntity,
		type CardFormat
	} from '../../../lib/snapshot-card';

	interface CheckApiResponse {
		ok: boolean;
		error?: string;
		message?: string;
		title?: string;
		revid?: number;
		timestamp?: string;
		wikitext?: string;
		wikiUrl?: string;
		revisionUrl?: string;
	}

	interface ResultMeta {
		revid: number;
		timestamp: string;
		wikiUrl: string;
		revisionUrl: string;
	}

	const samples = [
		{ label: 'Free Pax States', url: 'https://tep.wiki/wiki/Free_Pax_States' },
		{ label: 'Packilvania', url: 'https://tep.wiki/wiki/Packilvania' },
		{ label: 'Great Morstaybishlia', url: 'https://tep.wiki/wiki/Great_Morstaybishlia' },
		{ label: 'Kuter Kebir', url: 'https://tep.wiki/wiki/Kuter_Kebir' }
	];

	const formatOptions: Array<{ value: CardFormat; label: string; hint: string }> = [
		{ value: 'signature', label: CARD_FORMATS.signature.label, hint: CARD_FORMATS.signature.hint },
		{ value: 'profile', label: CARD_FORMATS.profile.label, hint: CARD_FORMATS.profile.hint }
	];

	let input = $state('');
	let loading = $state(false);
	let error = $state('');
	let entity = $state<CardEntity | null>(null);
	let meta = $state<ResultMeta | null>(null);
	let format = $state<CardFormat>('signature');
	let canvasEl = $state<HTMLCanvasElement | undefined>();
	let iconImage: HTMLImageElement | null = null;
	let ready = $state(false);
	let drawError = $state('');
	let downloadStatus = $state('');

	const selectedFormat = $derived(CARD_FORMATS[format]);

	async function draw() {
		if (!canvasEl || !entity || !entity.available) return;
		drawError = '';
		try {
			await drawSnapshotCard(canvasEl, entity, format, iconImage, 2);
		} catch {
			drawError = 'This browser could not draw the canvas card.';
		}
	}

	onMount(() => {
		const image = new Image();
		image.onload = () => {
			iconImage = image;
			ready = true;
			void draw();
		};
		image.onerror = () => {
			ready = true;
			void draw();
		};
		image.src = '/icons/urth-icon.png';

		void document.fonts.ready.then(() => {
			if (!ready) ready = true;
			void draw();
		});

		const params = new URLSearchParams(window.location.search);
		const shared = params.get('url');
		if (shared) {
			input = shared;
			void runMake(shared);
		}
	});

	$effect(() => {
		void entity;
		void format;
		if (ready && canvasEl) void draw();
	});

	async function runMake(rawInput: string) {
		const value = rawInput.trim();
		error = '';
		downloadStatus = '';
		if (!value) {
			error = 'Paste a TEPwiki article link or page title.';
			entity = null;
			meta = null;
			return;
		}
		loading = true;
		entity = null;
		meta = null;
		try {
			const response = await fetch(`/api/check?url=${encodeURIComponent(value)}`);
			let payload: CheckApiResponse;
			try {
				payload = (await response.json()) as CheckApiResponse;
			} catch {
				throw new Error('The wiki service returned an unreadable response.');
			}
			if (!response.ok || !payload.ok || !payload.title || typeof payload.wikitext !== 'string') {
				error = payload.message || 'Could not read that TEPwiki page.';
				return;
			}
			const checked = checkPage(payload.title, payload.wikitext);
			const wikiUrl =
				payload.wikiUrl ?? `https://tep.wiki/wiki/${encodeURIComponent(payload.title.replaceAll(' ', '_'))}`;
			const nextMeta: ResultMeta = {
				revid: payload.revid ?? 0,
				timestamp: payload.timestamp ?? '',
				wikiUrl: wikiUrl,
				revisionUrl: payload.revisionUrl ?? wikiUrl
			};
			meta = nextMeta;
			entity = buildSnapshotEntity(checked, {
				revid: nextMeta.revid,
				timestamp: nextMeta.timestamp,
				wikiUrl: nextMeta.wikiUrl,
				revisionUrl: nextMeta.revisionUrl
			});
			if (typeof window !== 'undefined') {
				const params = new URLSearchParams(window.location.search);
				params.set('url', nextMeta.wikiUrl);
				window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
			}
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not reach the wiki service. Try again in a moment.';
		} finally {
			loading = false;
		}
	}

	function submit(event: SubmitEvent) {
		event.preventDefault();
		void runMake(input);
	}

	function runSample(url: string) {
		input = url;
		void runMake(url);
	}

	async function downloadCard() {
		if (!canvasEl || !entity || !entity.available) return;
		downloadStatus = '';
		await draw();
		if (drawError) return;
		const filename = `${entity.id}-urth-snapshot-${format}.png`;
		const blob = await new Promise<Blob | null>((resolve) => {
			canvasEl?.toBlob(resolve, 'image/png');
		});
		if (!blob) {
			drawError = 'The browser could not export the PNG.';
			return;
		}
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = filename;
		document.body.appendChild(link);
		link.click();
		link.remove();
		URL.revokeObjectURL(url);
		downloadStatus = `Downloaded ${filename}`;
	}
</script>

<Seo
	title="Urth Snapshot — Urth"
	description="Paste a TEPwiki link to make an info card for a nation or territory from its current infobox data."
	url="https://urth.tep.one/tools/snapshot"
/>

<main class="card-page">
	<div class="wrap">
		<header class="page-head">
			<span class="small-caps">Urth Snapshot · Info cards</span>
			<h1 class="display-title">Urth Snapshot</h1>
			<p class="lede">
				Paste any TEPwiki article link or page title to read its current infobox and make an info
				card for a forum signature or profile. Download it as a PNG. Fields flagged high or medium by
				Snapshot Check are left off the card.
			</p>
		</header>

		<div class="maker-grid">
			<form class="controls" onsubmit={submit}>
				<div class="control-field">
					<label for="wiki-url">TEPwiki page or link</label>
					<input
						id="wiki-url"
						type="text"
						bind:value={input}
						placeholder="https://tep.wiki/wiki/Free_Pax_States"
						autocomplete="off"
						spellcheck="false"
					/>
					<button class="btn btn-yellow btn-block" type="submit" disabled={loading}>
						{loading ? 'Reading page…' : 'Make card'}
					</button>
					<p class="samples">
						<span>Try:</span>
						{#each samples as sample, index (sample.url)}
							<button class="sample-link" type="button" onclick={() => runSample(sample.url)}>
								{sample.label}
							</button>
							{#if index < samples.length - 1}<span class="dot">·</span>{/if}
						{/each}
					</p>
				</div>

				<fieldset class="control-field">
					<legend>Format</legend>
					{#each formatOptions as option (option.value)}
						<label class="radio-row">
							<input type="radio" name="card-format" value={option.value} bind:group={format} />
							<span>
								<strong>{option.label}</strong>
								<small>{option.hint}</small>
							</span>
						</label>
					{/each}
				</fieldset>

				<div class="control-actions">
					<button
						class="btn btn-light btn-block"
						type="button"
						onclick={downloadCard}
						disabled={!entity || !entity.available || loading}
					>
						Download PNG
					</button>
				</div>

				{#if downloadStatus}
					<p class="status-msg" role="status">{downloadStatus}</p>
				{/if}
				{#if drawError}
					<p class="status-msg error" role="alert">{drawError}</p>
				{/if}

				{#if entity && meta}
					<div class="source-note">
						<span class="small-caps">Source</span>
						<p>
							<a class="text-link" href={meta.wikiUrl} target="_blank" rel="noopener">
								{entity.wikiTitle} ↗
							</a>
							{#if meta.revid}
								· <a class="text-link" href={meta.revisionUrl} target="_blank" rel="noopener">revision {meta.revid} ↗</a>
							{/if}
							{#if meta.timestamp}<span>· {meta.timestamp.slice(0, 10)}</span>{/if}
						</p>
						<p>
							<a
								class="text-link"
								href={`/tools/snapshot/check?url=${encodeURIComponent(meta.wikiUrl)}`}
							>
								Check this page with Snapshot Check →
							</a>
						</p>
						{#if entity.omittedNotes.length}
							<p class="omitted">
								<strong>Not on the card:</strong>
								{entity.omittedNotes.join(' ')}
							</p>
						{/if}
					</div>
				{/if}
			</form>

			<section class="preview" aria-label="Card preview">
				<div class="preview-head">
					<span class="small-caps">Preview</span>
					<span class="small-caps">{selectedFormat.label} · {selectedFormat.hint}</span>
				</div>

				{#if loading}
					<p class="loading-note" role="status">Reading the current TEPwiki revision…</p>
				{:else if error}
					<p class="status-msg error" role="alert">{error}</p>
				{:else if entity && entity.available}
					<div
						class="canvas-frame"
						class:portrait={format === 'profile'}
						role="img"
						aria-label={`Urth Snapshot card preview for ${entity.name}`}
					>
						<canvas bind:this={canvasEl} width="1200" height="400" aria-hidden="true"></canvas>
					</div>
					<p class="preview-note">
						The PNG downloads at twice the preview size. Missing fields are omitted rather than
						invented.
					</p>
				{:else if entity}
					<div class="preview-empty">
						<p>
							No usable infobox data was found on that page. Snapshot cards need an Infobox
							template with at least one usable field.
						</p>
					</div>
				{:else}
					<div class="preview-empty">
						<p>Paste a TEPwiki article link or page title to make a card.</p>
					</div>
				{/if}
			</section>
		</div>

		<section class="notes-section">
			<h2 class="section-title">Card formats and data</h2>
			<ul class="plain-list">
				<li>
					<strong>Forum signatures.</strong> The signature card is 600 × 200 (downloaded at
					1200 × 400). It fits forum signature blocks that allow images.
				</li>
				<li>
					<strong>Profile cards.</strong> The profile card is 480 × 600 (downloaded at 960 × 1200)
					for profile pages, wiki user pages, or places without a signature limit.
				</li>
				<li>
					<strong>Any page with an Infobox.</strong> Paste any TEPwiki article link or title. Facts
					come from the page’s current Infobox template; fields with high or medium Snapshot Check
					flags are hidden.
				</li>
				<li>
					<strong>Drawn in your browser.</strong> The PNG is generated locally from the page data;
					no image is uploaded or stored.
				</li>
			</ul>
			<p>
				You can inspect the full checks for any page with
				<a class="text-link" href="/tools/snapshot/check">Snapshot Check →</a>
			</p>
		</section>
	</div>
</main>

<style>
	.card-page {
		padding: 32px 0 46px;
	}

	@media (min-width: 800px) {
		.card-page {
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

	.maker-grid {
		display: grid;
		gap: 28px;
		margin-top: 24px;
	}

	@media (min-width: 880px) {
		.maker-grid {
			grid-template-columns: 270px minmax(0, 1fr);
			gap: 36px;
			align-items: start;
		}
	}

	.controls {
		display: flex;
		flex-direction: column;
		gap: 18px;
	}

	.control-field {
		margin: 0;
		padding: 0;
		border: 0;
	}

	.control-field > label,
	.control-field legend {
		display: block;
		margin-bottom: 6px;
		color: var(--muted);
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.control-field input[type='text'] {
		width: 100%;
		min-height: 38px;
		margin-bottom: 8px;
		padding: 0 9px;
		border: 1px solid var(--line);
		border-radius: 2px;
		background: #fff;
		color: var(--ink);
		font: inherit;
		font-size: 12.5px;
	}

	.control-field input[type='text']:focus {
		outline: 2px solid var(--green);
		outline-offset: 1px;
	}

	.btn-block {
		width: 100%;
	}

	.samples {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 6px;
		align-items: baseline;
		margin: 7px 0 0;
		color: var(--muted);
		font-size: 11px;
		line-height: 1.5;
	}

	.sample-link {
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--green);
		font: inherit;
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 2px;
		cursor: pointer;
	}

	.sample-link:hover {
		color: var(--ink);
	}

	.samples .dot {
		color: var(--line);
	}

	.radio-row {
		display: flex;
		gap: 8px;
		align-items: flex-start;
		padding: 8px 0;
		border-bottom: 1px dotted var(--line);
		cursor: pointer;
	}

	.control-field .radio-row {
		margin: 0;
		color: var(--ink);
		font-size: 13px;
		font-weight: 400;
		letter-spacing: 0;
		text-transform: none;
	}

	.radio-row:first-of-type {
		border-top: 1px dotted var(--line);
	}

	.radio-row input {
		margin-top: 3px;
		accent-color: var(--green);
	}

	.radio-row strong {
		display: block;
		font-size: 13px;
		font-weight: 600;
		line-height: 1.3;
	}

	.radio-row small {
		display: block;
		margin-top: 1px;
		color: var(--muted);
		font-size: 10.5px;
		line-height: 1.4;
	}

	.control-actions .btn:disabled {
		opacity: 0.45;
		cursor: not-allowed;
	}

	.status-msg {
		margin: 0;
		padding: 7px 9px;
		border-left: 3px solid var(--green);
		background: #fff;
		color: var(--muted);
		font-size: 11.5px;
		line-height: 1.5;
		overflow-wrap: anywhere;
	}

	.status-msg.error {
		border-left-color: var(--yellow);
		color: var(--ink);
	}

	.loading-note {
		margin: 0;
		padding: 22px 18px;
		border: 1px solid var(--line);
		background: #fff;
		color: var(--muted);
		font-size: 12.5px;
	}

	.preview-empty {
		padding: 24px 18px;
		border: 1px solid var(--line);
		background: #fff;
	}

	.preview-empty p {
		max-width: 460px;
		margin: 0;
		color: var(--muted);
		font-size: 13px;
		line-height: 1.65;
	}

	.source-note {
		padding-top: 12px;
		border-top: 1px solid var(--line);
		color: var(--muted);
		font-size: 11.5px;
		line-height: 1.55;
	}

	.source-note p {
		margin: 5px 0 0;
		overflow-wrap: anywhere;
	}

	.source-note .omitted {
		padding-left: 8px;
		border-left: 2px solid var(--yellow);
	}

	.omitted strong {
		color: var(--ink);
	}

	.preview-head {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 6px 14px;
		margin-bottom: 7px;
	}

	.canvas-frame {
		display: flex;
		justify-content: center;
		padding: 12px;
		border: 1px solid var(--line);
		background: #fff;
	}

	.canvas-frame canvas {
		display: block;
		width: 100%;
		max-width: 600px;
		height: auto;
	}

	.canvas-frame.portrait canvas {
		max-width: 340px;
	}

	.preview-note {
		margin: 8px 0 0;
		color: var(--muted);
		font-size: 11px;
		line-height: 1.55;
	}

	.notes-section {
		margin-top: 32px;
		padding-top: 22px;
		border-top: 1px solid var(--ink);
	}

	.notes-section .plain-list {
		margin-top: 10px;
	}

	.notes-section > p {
		margin: 13px 0 0;
		color: var(--muted);
		font-size: 12.5px;
		line-height: 1.65;
	}

	@media print {
		:global(header.masthead),
		:global(footer.footer),
		.controls,
		.preview-head,
		.preview-note,
		.notes-section {
			display: none !important;
		}

		.maker-grid {
			display: block;
		}

		.canvas-frame {
			border: 0;
			padding: 0;
		}

		.canvas-frame canvas {
			max-width: 600px;
		}
	}
</style>
