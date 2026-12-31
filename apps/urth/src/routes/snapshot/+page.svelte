<script lang="ts">
	import { onMount } from 'svelte';
	import Seo from '../../../../../packages/ui/src/components/Seo.svelte';
	import SiteFooter from '../../../../../packages/ui/src/components/SiteFooter.svelte';
	import UrthHeader from '../../lib/components/UrthHeader.svelte';
	import cardsJson from '../../lib/data/cards.json';
	import {
		CARD_FORMATS,
		drawSnapshotCard,
		type CardDataSet,
		type CardFormat
	} from '../../lib/snapshot-card';

	const cards = cardsJson as unknown as CardDataSet;
	const firstAvailable = cards.entities.find((entity) => entity.available) ?? cards.entities[0];

	const formatOptions: Array<{ value: CardFormat; label: string; hint: string }> = [
		{ value: 'signature', label: CARD_FORMATS.signature.label, hint: CARD_FORMATS.signature.hint },
		{ value: 'profile', label: CARD_FORMATS.profile.label, hint: CARD_FORMATS.profile.hint }
	];

	let entityId = $state(firstAvailable.id);
	let format = $state<CardFormat>('signature');
	let canvasEl = $state<HTMLCanvasElement | undefined>();
	let iconImage: HTMLImageElement | null = null;
	let ready = $state(false);
	let drawError = $state('');
	let downloadStatus = $state('');

	const selectedEntity = $derived(
		cards.entities.find((entity) => entity.id === entityId) ?? firstAvailable
	);
	const selectedFormat = $derived(CARD_FORMATS[format]);
	const selectedIsAvailable = $derived(Boolean(selectedEntity?.available));

	async function draw() {
		if (!canvasEl || !selectedEntity) return;
		drawError = '';
		try {
			await drawSnapshotCard(canvasEl, selectedEntity, format, iconImage, 2);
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
	});

	$effect(() => {
		// Re-draw whenever the selected entity or format changes.
		void entityId;
		void format;
		if (ready && canvasEl) void draw();
	});

	async function downloadCard() {
		if (!canvasEl || !selectedEntity || !selectedEntity.available) return;
		downloadStatus = '';
		await draw();
		const filename = `${selectedEntity.id.replaceAll('_', '-')}-urth-snapshot-${format}.png`;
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
	title="Urth Snapshot — info cards for forum signatures"
	description="Make a downloadable Urth Snapshot info card for a nation or territory from the pilot dataset."
	url="https://urth.tep.one/snapshot"
	noindex={true}
/>

<div class="notice-bar">
	Preview edition · cards use unreviewed pilot data · <a href="/snapshot/review">Open Snapshot Review</a>
</div>

<UrthHeader active="/snapshot" />

<main class="card-page">
	<div class="wrap">
		<header class="page-head">
			<span class="small-caps">Urth Snapshot · Info cards</span>
			<h1 class="display-title">Urth Snapshot cards.</h1>
			<p class="lede">
				Make a small info card for a nation or territory from the pilot dataset, sized for a forum
				signature or a profile. Download it as a PNG and use it wherever signatures are allowed.
				Values come from public TEPwiki pages; fields with unresolved high or medium review flags are
				left off until Snapshot Review clears them.
			</p>
		</header>

		<div class="maker-grid">
			<form class="controls" onsubmit={(event) => event.preventDefault()}>
				<div class="control-field">
					<label for="entity-select">Nation or territory</label>
					<select id="entity-select" bind:value={entityId}>
						{#each cards.entities as entity (entity.id)}
							<option value={entity.id} disabled={!entity.available}>
								{entity.name}{entity.available ? '' : ' — no usable pilot data'}
							</option>
						{/each}
					</select>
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
						class="btn btn-yellow"
						type="button"
						onclick={downloadCard}
						disabled={!ready || !selectedIsAvailable}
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

				<div class="source-note">
					<span class="small-caps">Source</span>
					{#if selectedEntity.wikiUrl}
						<p>
							<a class="text-link" href={selectedEntity.wikiUrl} target="_blank" rel="noopener">
								{selectedEntity.wikiTitle} ↗
							</a>
							· revision {selectedEntity.revisionId}
						</p>
					{/if}
					<p>
						<a class="text-link" href="/snapshot/review#entity-{selectedEntity.id}">
							Check this page in Snapshot Review →
						</a>
					</p>
					{#if selectedEntity.omittedNotes.length}
						<p class="omitted">
							<strong>Not on the card:</strong> {selectedEntity.omittedNotes.join(' ')}
						</p>
					{/if}
				</div>
			</form>

			<section class="preview" aria-label="Card preview">
				<div class="preview-head">
					<span class="small-caps">Preview</span>
					<span class="small-caps">{selectedFormat.label} · {selectedFormat.hint}</span>
				</div>
				<div
					class="canvas-frame"
					class:portrait={format === 'profile'}
					role="img"
					aria-label={`Urth Snapshot card preview for ${selectedEntity.name}`}
				>
					<canvas bind:this={canvasEl} width="1200" height="400" aria-hidden="true"></canvas>
				</div>
				<p class="preview-note">
					The PNG downloads at twice the preview size. Cards use the pilot data and may change after
					review. Missing fields are omitted rather than invented.
				</p>
			</section>
		</div>

		<section class="notes-section">
			<h2 class="section-title">About these cards</h2>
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
					<strong>Pilot data, not canon.</strong> Cards use the same eight-page pilot that Snapshot
					Review is checking. Review flags can hide fields; nothing on a card is an official map
					claim or canon ruling.
				</li>
				<li>
					<strong>Drawn in your browser.</strong> No model and no external image service are used.
					Choosing a card sends no request; the PNG is generated locally from the embedded pilot
					dataset.
				</li>
			</ul>
			<p>
				Want to check the numbers behind a card?
				<a class="text-link" href="/snapshot/review">Open Snapshot Review →</a>
			</p>
		</section>
	</div>
</main>

<SiteFooter />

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
			grid-template-columns: 260px minmax(0, 1fr);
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

	.control-field select {
		width: 100%;
		min-height: 38px;
		padding: 0 8px;
		border: 1px solid var(--line);
		border-radius: 2px;
		background: #fff;
		color: var(--ink);
		font: inherit;
		font-size: 13px;
	}

	.control-field select:focus {
		outline: 2px solid var(--green);
		outline-offset: 1px;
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

	.source-note {
		padding-top: 12px;
		border-top: 1px solid var(--line);
		color: var(--muted);
		font-size: 11.5px;
		line-height: 1.55;
	}

	.source-note p {
		margin: 5px 0 0;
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
		:global(.notice-bar),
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
