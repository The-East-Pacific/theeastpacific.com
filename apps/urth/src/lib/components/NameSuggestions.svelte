<script lang="ts">
	import { DEFAULT_NAME_STYLE, NAME_STYLE_GROUPS, findNameStyleLabel } from '../name-suggestions';

	let { onPick }: { onPick: (name: string) => void } = $props();

	let styleId = $state<string>(DEFAULT_NAME_STYLE);
	let gender = $state<string>('any');
	let suggestions = $state<string[]>([]);
	let loading = $state(false);
	let error = $state('');
	let notice = $state('');

	const styleLabel = $derived(findNameStyleLabel(styleId));

	function clearSuggestions() {
		suggestions = [];
		error = '';
		notice = '';
	}

	function choose(name: string) {
		onPick(name);
		notice = `Name set to “${name}”. You can edit it in the Name field.`;
	}

	async function fetchNames() {
		if (loading) return;
		loading = true;
		error = '';
		notice = '';
		suggestions = [];
		const payload: Record<string, unknown> = {
			generatorId: styleId,
			count: 6,
			seed: Math.floor(Math.random() * 999999) + 1
		};
		if (gender !== 'any') payload.gender = gender;
		try {
			const response = await fetch('https://cuename.com/api/generate', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload)
			});
			if (!response.ok) {
				throw new Error(
					response.status === 429
						? 'cuename.com is rate-limiting requests right now. Try again in a minute.'
						: `cuename.com returned an error (${response.status}).`
				);
			}
			const data = (await response.json()) as { names?: unknown };
			const raw = Array.isArray(data.names) ? data.names : [];
			const names: string[] = [];
			const seen = new Set<string>();
			for (const item of raw) {
				const name =
					typeof item === 'string'
						? item
						: item && typeof item === 'object' && typeof (item as { name?: unknown }).name === 'string'
							? (item as { name: string }).name
							: '';
				const clean = name.replace(/\s+/g, ' ').trim();
				if (!clean || seen.has(clean)) continue;
				seen.add(clean);
				names.push(clean);
				if (names.length >= 6) break;
			}
			if (!names.length) throw new Error('cuename.com did not return any names for this style.');
			suggestions = names;
		} catch (err) {
			error =
				err instanceof Error
					? err.message
					: 'Could not get names from cuename.com. Check your connection or type a name manually.';
			if (!error.toLowerCase().includes('cuename')) {
				error = 'Could not get names from cuename.com. Check your connection or type a name manually.';
			}
		} finally {
			loading = false;
		}
	}
</script>

<section class="name-suggestions" aria-labelledby="name-suggestions-title">
	<div class="suggest-head">
		<div>
			<span class="small-caps">Name suggestions</span>
			<h3 id="name-suggestions-title">Real-world name styles</h3>
		</div>
		<span class="suggest-source">cuename.com · procedural, not AI</span>
	</div>
	<p class="suggest-note">
		Optional. Choose a name style and an optional gender, then pick a name to fill the Name field.
		Only the style, count and optional gender are sent to cuename.com; no character details leave
		this browser.
	</p>
	<div class="suggest-controls">
		<div class="suggest-field grow">
			<label for="name-suggest-style">Name style</label>
			<select id="name-suggest-style" bind:value={styleId} onchange={clearSuggestions}>
				{#each NAME_STYLE_GROUPS as group (group.label)}
					<optgroup label={group.label}>
						{#each group.styles as style (style.id)}
							<option value={style.id}>{style.label}</option>
						{/each}
					</optgroup>
				{/each}
			</select>
		</div>
		<div class="suggest-field gender-field">
			<label for="name-suggest-gender">Gender</label>
			<select id="name-suggest-gender" bind:value={gender} onchange={clearSuggestions}>
				<option value="any">Any</option>
				<option value="female">Female</option>
				<option value="male">Male</option>
				<option value="neutral">Neutral</option>
			</select>
		</div>
		<button class="btn btn-light btn-sm" type="button" onclick={fetchNames} disabled={loading}>
			{loading ? 'Getting names…' : 'Suggest names'}
		</button>
	</div>

	{#if error}
		<p class="suggest-error" role="alert">{error}</p>
	{/if}

	{#if suggestions.length}
		<div class="suggest-results">
			<p class="suggest-results-label" role="status">
				{styleLabel} suggestions — choose one to use:
			</p>
			<ul class="suggest-list">
				{#each suggestions as name (name)}
					<li>
						<button class="suggest-name" type="button" onclick={() => choose(name)}>{name}</button>
					</li>
				{/each}
			</ul>
		</div>
	{/if}

	{#if notice}
		<p class="suggest-notice" role="status">{notice}</p>
	{/if}

	<p class="suggest-credit">
		Name data from <a href="https://cuename.com" target="_blank" rel="noopener">cuename.com ↗</a>. If
		the service is unavailable, type a name manually.
	</p>
</section>

<style>
	.name-suggestions {
		margin-bottom: 16px;
		padding: 13px 15px 12px;
		border: 1px solid var(--line);
		background: #fff;
	}

	.suggest-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 4px 16px;
	}

	.suggest-head h3 {
		margin: 3px 0 0;
		font-family: var(--font-display);
		font-size: 19px;
		font-weight: 900;
		line-height: 1.05;
		letter-spacing: -0.01em;
	}

	.suggest-source {
		color: var(--muted);
		font-size: 10px;
	}

	.suggest-note {
		max-width: 760px;
		margin: 8px 0 10px;
		color: var(--muted);
		font-size: 11.5px;
		line-height: 1.6;
	}

	.suggest-controls {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 9px 12px;
	}

	.suggest-field {
		display: flex;
		flex-direction: column;
		gap: 4px;
		min-width: 0;
	}

	.suggest-field.grow {
		flex: 1 1 220px;
	}

	.suggest-field.gender-field {
		flex: 0 1 115px;
	}

	.suggest-field label {
		color: var(--muted);
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.suggest-field select {
		width: 100%;
		min-height: 34px;
		padding: 0 8px;
		border: 1px solid var(--line);
		border-radius: 2px;
		background: #fff;
		color: var(--ink);
		font: inherit;
		font-size: 12.5px;
	}

	.suggest-field select:focus {
		outline: 2px solid var(--green);
		outline-offset: 1px;
	}

	.suggest-error,
	.suggest-notice {
		margin: 9px 0 0;
		font-size: 11.5px;
		line-height: 1.6;
	}

	.suggest-error {
		color: #7e1e1e;
		font-weight: 600;
	}

	.suggest-notice {
		color: var(--green);
		font-weight: 600;
	}

	.suggest-results {
		margin-top: 11px;
		padding-top: 9px;
		border-top: 1px solid var(--line);
	}

	.suggest-results-label {
		margin: 0 0 4px;
		color: var(--muted);
		font-size: 10.5px;
	}

	.suggest-list {
		display: grid;
		grid-template-columns: 1fr;
		gap: 0 22px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	@media (min-width: 620px) {
		.suggest-list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	.suggest-list li {
		border-bottom: 1px dotted var(--line);
	}

	.suggest-name {
		display: block;
		width: 100%;
		padding: 7px 0;
		border: 0;
		background: transparent;
		color: var(--ink);
		font-family: var(--font-display);
		font-size: 18px;
		font-weight: 900;
		line-height: 1.1;
		letter-spacing: -0.01em;
		text-align: left;
		overflow-wrap: anywhere;
		cursor: pointer;
	}

	.suggest-name:hover {
		color: var(--green);
	}

	.suggest-name:focus-visible {
		outline: 2px solid var(--green);
		outline-offset: 2px;
	}

	.suggest-credit {
		margin: 9px 0 0;
		color: var(--muted);
		font-size: 10.5px;
		line-height: 1.5;
	}

	.suggest-credit a {
		color: var(--green);
		text-decoration: underline;
		text-underline-offset: 2px;
	}
</style>
