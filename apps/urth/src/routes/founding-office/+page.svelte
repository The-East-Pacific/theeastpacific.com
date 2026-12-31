<script lang="ts">
	import Seo from '../../../../../packages/ui/src/components/Seo.svelte';
	import SiteFooter from '../../../../../packages/ui/src/components/SiteFooter.svelte';
	import UrthHeader from '../../lib/components/UrthHeader.svelte';
	import foundingJson from '../../lib/data/founding.json';

	interface Comparator {
		name: string;
		wikiUrl: string;
		revisionUrl: string;
		revisionId: number;
		government: string;
		areaKm2: number;
		population: number;
		populationYear: number;
		densityKm2: number;
		gdpPerCapita: number;
		gdpUnit: string;
		currency: string;
	}

	interface FoundingData {
		note: string;
		comparators: Comparator[];
	}

	const data = foundingJson as unknown as FoundingData;
	const comparators = data.comparators;
	const governmentOptions = [...new Set(comparators.map((item) => item.government))];

	const checklist = [
		{
			title: 'Measure the area.',
			detail:
				'Draw the tentative borders with Urth Atlas and note the area in square kilometres. The atlas measurement is the shared reference.'
		},
		{
			title: 'Read the map and registration guides.',
			detail:
				'Check the TEP forum’s map-claim thread and TEPwiki’s Urth pages for current rules, reserved areas and the registration format.'
		},
		{
			title: 'Look at the neighbours.',
			detail:
				'Read the wiki pages of at least two nearby nations or the closest existing claims. Note their scale, government and history before posting.'
		},
		{
			title: 'Keep the numbers defensible.',
			detail:
				'Compare population, density and GDP per capita with the comparator table, and be ready to explain any outlier.'
		},
		{
			title: 'Sketch the page before the claim.',
			detail:
				'Know what will go in your infobox — name, government, capital, area, population, currency. If a page already exists, run its link through Snapshot Check.'
		},
		{
			title: 'Post the claim with the Cartographers.',
			detail:
				'Claims, borders and canon belong to the Cartographers and wiki editors. This brief is a starting sheet, not an application or an approval.'
		}
	];

	let workingName = $state('');
	let areaInput = $state<number | undefined>(150000);
	let populationInput = $state<number | undefined>(undefined);
	let government = $state('');
	let currency = $state('');
	let selected = $state<string[]>(comparators.map((item) => item.name));
	let benchmark = $state('South Hills');
	let copied = $state(false);

	function onComparatorChange() {
		if (selected.length && !selected.includes(benchmark)) benchmark = selected[0];
	}

	function selectAll() {
		selected = comparators.map((item) => item.name);
		if (!selected.includes(benchmark)) benchmark = selected[0];
	}

	function clearComparators() {
		selected = [];
	}

	function formatNumber(value: number, digits = 0): string {
		return new Intl.NumberFormat('en-US', {
			minimumFractionDigits: digits,
			maximumFractionDigits: digits
		}).format(value);
	}

	function formatCompact(value: number): string {
		return new Intl.NumberFormat('en-US', {
			notation: 'compact',
			maximumFractionDigits: 2
		}).format(value);
	}

	function formatUnit(value: number, unit: string): string {
		const amount = formatNumber(value, 0);
		return unit === '$' ? `$${amount}` : `${amount} ${unit}`;
	}

	function formatUnitCompact(value: number, unit: string): string {
		const amount = formatCompact(value);
		return unit === '$' ? `$${amount}` : `${amount} ${unit}`;
	}

	const area = $derived(
		typeof areaInput === 'number' && Number.isFinite(areaInput) && areaInput > 0 ? areaInput : null
	);
	const population = $derived(
		typeof populationInput === 'number' && Number.isFinite(populationInput) && populationInput > 0
			? populationInput
			: null
	);
	const selectedComparators = $derived(comparators.filter((item) => selected.includes(item.name)));

	const densityStats = $derived.by(() => {
		const densities = selectedComparators
			.map((item) => item.densityKm2)
			.filter((value) => typeof value === 'number' && Number.isFinite(value) && value > 0)
			.sort((a, b) => a - b);
		if (!densities.length) return null;
		const middle = Math.floor(densities.length / 2);
		const median =
			densities.length % 2 === 1 ? densities[middle] : (densities[middle - 1] + densities[middle]) / 2;
		return {
			min: densities[0],
			median,
			max: densities[densities.length - 1],
			count: densities.length
		};
	});

	const populationRange = $derived(
		area && densityStats
			? {
					low: area * densityStats.min,
					typical: area * densityStats.median,
					high: area * densityStats.max
				}
			: null
	);

	const currentDensity = $derived(area && population ? population / area : null);

	const densityPlacement = $derived.by(() => {
		if (!currentDensity || !densityStats) return '';
		if (currentDensity < densityStats.min) {
			return `Below the selected band: the sparsest comparator is ${formatNumber(densityStats.min, 2)} per km².`;
		}
		if (currentDensity > densityStats.max) {
			return `Above the selected band: the densest comparator is ${formatNumber(densityStats.max, 2)} per km².`;
		}
		return 'Within the band spanned by the selected comparators.';
	});

	const effectiveBenchmark = $derived(
		selectedComparators.find((item) => item.name === benchmark) ?? selectedComparators[0] ?? null
	);
	const scalePopulation = $derived(population ?? populationRange?.typical ?? null);
	const impliedGdp = $derived(
		effectiveBenchmark && scalePopulation ? scalePopulation * effectiveBenchmark.gdpPerCapita : null
	);

	const selectedNames = $derived(selectedComparators.map((item) => item.name).join(', '));

	function buildBrief(): string {
		const lines: string[] = [];
		lines.push('# Founding Office brief');
		lines.push('');
		lines.push('_Planning worksheet — not a claim, approval or canon._');
		lines.push('');
		lines.push('## Sketch');
		lines.push(`- Working name: ${workingName.trim() || '(not yet named)'}`);
		lines.push(`- Government (as sketched): ${government.trim() || '(not yet decided)'}`);
		lines.push(`- Currency (as sketched): ${currency.trim() || '(not yet decided)'}`);
		if (area) {
			lines.push(
				`- Tentative area: ${formatNumber(area)} km² (${formatNumber(area * 0.38610215855)} sq mi)`
			);
		} else {
			lines.push('- Tentative area: (not entered)');
		}
		if (population) {
			lines.push(`- Expected population: ${formatNumber(population)}`);
		} else {
			lines.push('- Expected population: (not entered)');
		}
		if (currentDensity) {
			lines.push(`- Implied density: ${formatNumber(currentDensity, 2)} people / km²`);
			if (densityPlacement) lines.push(`- Placement: ${densityPlacement}`);
		}
		lines.push('');
		lines.push('## Density comparators');
		if (selectedComparators.length) {
			lines.push(`- Selected nations: ${selectedNames}`);
		} else {
			lines.push('- Selected nations: none');
		}
		if (densityStats) {
			lines.push(
				`- Comparator densities: ${formatNumber(densityStats.min, 2)}–${formatNumber(densityStats.max, 2)} per km²; median ${formatNumber(densityStats.median, 2)}.`
			);
		} else {
			lines.push('- Comparator densities: no valid density selected.');
		}
		if (populationRange) {
			lines.push(
				`- Population at this area: low ${formatNumber(populationRange.low)} · typical ${formatNumber(populationRange.typical)} · high ${formatNumber(populationRange.high)}`
			);
			lines.push(
				'  Derived from the minimum, median and maximum density of the selected comparators; a sanity-check sketch, not a rule.'
			);
		} else {
			lines.push('- Population at this area: enter a tentative area and select at least one comparator.');
		}
		lines.push('');
		lines.push('## GDP scale');
		if (effectiveBenchmark && impliedGdp) {
			lines.push(
				`- Benchmark: ${effectiveBenchmark.name} — ${formatNumber(effectiveBenchmark.gdpPerCapita, 2)} ${effectiveBenchmark.gdpUnit} per person (as reported on TEPwiki).`
			);
			lines.push(
				`- Implied total GDP at ${population ? 'the expected population' : 'the typical population above'}: ${formatUnit(impliedGdp, effectiveBenchmark.gdpUnit)}`
			);
			lines.push(
				'- No currency conversion: this uses the reported unit of the benchmark and does not imply the sketched nation uses the same currency.'
			);
		} else {
			lines.push('- GDP scale: select a comparator and enter an area or population first.');
		}
		lines.push('');
		lines.push('## Before posting a claim');
		for (const item of checklist) {
			lines.push(`- [ ] **${item.title}** ${item.detail}`);
		}
		lines.push('');
		lines.push('## Sources');
		for (const item of selectedComparators) {
			lines.push(
				`- ${item.name} — TEPwiki revision ${item.revisionId}: ${item.revisionUrl}`
			);
		}
		lines.push('');
		lines.push('Population density is computed from the latest valid population and area in each public TEPwiki infobox. GDP per capita is shown as reported; units are not converted.');
		return lines.join('\n');
	}

	const brief = $derived(buildBrief());

	async function copyBrief() {
		try {
			if (navigator.clipboard?.writeText) {
				await navigator.clipboard.writeText(brief);
			} else {
				const helper = document.createElement('textarea');
				helper.value = brief;
				document.body.appendChild(helper);
				helper.select();
				document.execCommand('copy');
				helper.remove();
			}
			copied = true;
			window.setTimeout(() => (copied = false), 2500);
		} catch {
			copied = false;
		}
	}

	function downloadBrief() {
		const blob = new Blob([brief], { type: 'text/markdown;charset=utf-8' });
		const url = URL.createObjectURL(blob);
		const anchor = document.createElement('a');
		const slug = workingName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
		anchor.href = url;
		anchor.download = `${slug || 'founding-office-brief'}.md`;
		document.body.appendChild(anchor);
		anchor.click();
		anchor.remove();
		URL.revokeObjectURL(url);
	}
</script>

<Seo
	title="Founding Office — plan a nation for Urth"
	description="A founding worksheet for Urth: tentative area, comparator nations from public TEPwiki pages, and a brief for the Cartographers."
	url="https://urth.tep.one/founding-office"
/>

<UrthHeader active="/founding-office" />

<main class="office-page">
	<div class="wrap">
		<header class="page-head">
			<span class="small-caps">Founding Office · Urth</span>
			<h1 class="display-title">A first sketch of a nation.</h1>
			<p class="lede">
				A planning desk for prospective Urth founders. Enter a tentative area, compare it with
				real nations drawn from public TEPwiki infoboxes, and carry a tidy brief into the
				map-claim conversation. This is a worksheet — not a claim, an application or an approval.
			</p>
		</header>

		<section class="office-section">
			<div class="section-heading">
				<span class="small-caps">Sketch</span>
				<h2 class="section-title">The broad outline</h2>
			</div>
			<div class="form-grid">
				<div class="form-field">
					<label for="office-name">Working name <span>optional</span></label>
					<input
						id="office-name"
						type="text"
						bind:value={workingName}
						placeholder="What are you calling it for now?"
						autocomplete="off"
					/>
				</div>
				<div class="form-field">
					<label for="office-area">Tentative area <span>km²</span></label>
					<input
						id="office-area"
						type="number"
						min="0"
						step="any"
						inputmode="decimal"
						bind:value={areaInput}
						placeholder="e.g. 150000"
					/>
					<small>Measure with Urth Atlas before treating this as your claim area.</small>
				</div>
				<div class="form-field">
					<label for="office-population">Expected population <span>optional</span></label>
					<input
						id="office-population"
						type="number"
						min="0"
						step="any"
						inputmode="decimal"
						bind:value={populationInput}
						placeholder="e.g. 24000000"
					/>
					<small>Leave blank to work from the comparator density band.</small>
				</div>
				<div class="form-field">
					<label for="office-currency">Currency <span>as you would write it</span></label>
					<input
						id="office-currency"
						type="text"
						bind:value={currency}
						placeholder="Name and code, e.g. your own currency"
						autocomplete="off"
					/>
				</div>
				<div class="form-field form-field-wide">
					<label for="office-government">Government <span>as you would describe it</span></label>
					<input
						id="office-government"
						type="text"
						bind:value={government}
						list="government-options"
						placeholder="e.g. Federal republic, constitutional monarchy…"
						autocomplete="off"
					/>
					<datalist id="government-options">
						{#each governmentOptions as option (option)}
							<option value={option}></option>
						{/each}
					</datalist>
					<small>Descriptions in the datalist are copied from the comparator pages.</small>
				</div>
			</div>
		</section>

		<section class="office-section">
			<div class="section-heading section-heading-row">
				<div>
					<span class="small-caps">Comparators</span>
					<h2 class="section-title">Nations of a similar scale</h2>
				</div>
				<div class="table-actions">
					<button class="btn btn-light btn-sm" type="button" onclick={selectAll}>Select all</button>
					<button class="btn btn-light btn-sm" type="button" onclick={clearComparators}>Clear</button>
				</div>
			</div>
			<p class="section-note">
				Density is computed from the latest valid population and area in each public TEPwiki
				infobox. GDP per capita is shown as reported on the page; units are not converted. Links
				go to the page and the exact revision used.
			</p>
			<div class="table-scroll">
				<table class="comparator-table">
					<thead>
						<tr>
							<th scope="col">Use</th>
							<th scope="col">Comparator</th>
							<th scope="col">Area km²</th>
							<th scope="col">Population</th>
							<th scope="col">Density / km²</th>
							<th scope="col">GDP per capita</th>
							<th scope="col">Government</th>
						</tr>
					</thead>
					<tbody>
						{#each comparators as item (item.name)}
							<tr class:row-off={!selected.includes(item.name)}>
								<td class="check-cell">
									<input
										type="checkbox"
										value={item.name}
										bind:group={selected}
										onchange={onComparatorChange}
										aria-label={`Include ${item.name} in the comparison`}
									/>
								</td>
								<td class="name-cell">
									<a href={item.wikiUrl} target="_blank" rel="noopener">{item.name} ↗</a>
									<small>
										<a href={item.revisionUrl} target="_blank" rel="noopener">revision {item.revisionId} ↗</a>
									</small>
								</td>
								<td class="num-cell">{formatNumber(item.areaKm2)}</td>
								<td class="num-cell">
									{formatNumber(item.population)}
									<small>({item.populationYear})</small>
								</td>
								<td class="num-cell">{formatNumber(item.densityKm2, 2)}</td>
								<td class="num-cell">
									{formatNumber(item.gdpPerCapita, 2)} {item.gdpUnit}
								</td>
								<td>{item.government}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</section>

		<section class="office-section">
			<div class="section-heading">
				<span class="small-caps">Numbers</span>
				<h2 class="section-title">What that area implies</h2>
			</div>

			<div class="result-sheet">
				<div class="result-item">
					<span class="result-label">Population at this area</span>
					{#if populationRange && area && densityStats}
						<dl class="range-list">
							<div>
								<dt>Sparse end · {formatNumber(densityStats.min, 2)}/km²</dt>
								<dd>{formatNumber(populationRange.low)}</dd>
							</div>
							<div class="range-typical">
								<dt>Median · {formatNumber(densityStats.median, 2)}/km²</dt>
								<dd>{formatNumber(populationRange.typical)}</dd>
							</div>
							<div>
								<dt>Dense end · {formatNumber(densityStats.max, 2)}/km²</dt>
								<dd>{formatNumber(populationRange.high)}</dd>
							</div>
						</dl>
						<p class="result-note">
							For {formatNumber(area)} km² ({formatCompact(area * 0.38610215855)} sq mi) across
							{ densityStats.count === 1 ? 'one comparator' : `${densityStats.count} comparators` }.
							A sanity-check sketch, not a rule or a prediction.
						</p>
					{:else}
						<p class="result-empty">
							Enter a positive tentative area and select at least one comparator with a valid density.
						</p>
					{/if}
				</div>

				<div class="result-item">
					<span class="result-label">Your expected population</span>
					{#if currentDensity}
						<p class="big-number">{formatNumber(currentDensity, 2)} <small>people / km²</small></p>
						<p class="result-note">{densityPlacement}</p>
					{:else}
						<p class="result-empty">
							Enter an expected population to check its density against the selected band.
						</p>
					{/if}
				</div>

				<div class="result-item">
					<span class="result-label">GDP scale</span>
					{#if selectedComparators.length}
						<div class="benchmark-row">
							<label for="office-benchmark">GDP per capita benchmark</label>
							<select id="office-benchmark" bind:value={benchmark}>
								{#each selectedComparators as item (item.name)}
									<option value={item.name}>
										{item.name} — {formatNumber(item.gdpPerCapita, 2)} {item.gdpUnit}
									</option>
								{/each}
							</select>
						</div>
					{/if}
					{#if effectiveBenchmark && impliedGdp}
						<p class="big-number">{formatUnitCompact(impliedGdp, effectiveBenchmark.gdpUnit)}</p>
						<p class="result-note">
							Implied total GDP using {effectiveBenchmark.name}’s reported
							{formatNumber(effectiveBenchmark.gdpPerCapita, 2)} {effectiveBenchmark.gdpUnit} per
							person, applied to {population ? 'your expected population' : 'the typical population above'}.
							No currency conversion; this is a scale check, not a forecast.
						</p>
					{:else}
						<p class="result-empty">
							Select a comparator and enter an area or population to see a GDP scale.
						</p>
					{/if}
				</div>
			</div>
		</section>

		<section class="office-section">
			<div class="section-heading">
				<span class="small-caps">Checklist</span>
				<h2 class="section-title">Before posting a claim</h2>
			</div>
			<ol class="claim-checklist">
				{#each checklist as item (item.title)}
					<li><strong>{item.title}</strong> {item.detail}</li>
				{/each}
			</ol>
			<p class="section-note">
				Useful places: <a class="text-link" href="https://atlas.urthmaps.com" target="_blank" rel="noopener">Urth Atlas ↗</a>
				and <a class="text-link" href="/snapshot/check">Snapshot Check</a>. Claims and map decisions
				belong with the Cartographers.
			</p>
		</section>

		<section class="office-section">
			<div class="section-heading">
				<span class="small-caps">Brief</span>
				<h2 class="section-title">Your founding sheet</h2>
			</div>
			<p class="section-note">
				Everything below is built in your browser from the fields above and the public figures
				in the comparison table. Nothing you type is sent anywhere.
			</p>
			<textarea class="brief-preview" readonly rows="15" value={brief} aria-label="Founding brief"></textarea>
			<div class="brief-actions">
				<button class="btn btn-yellow" type="button" onclick={copyBrief}>{copied ? 'Copied' : 'Copy brief'}</button>
				<button class="btn btn-light" type="button" onclick={downloadBrief}>Download .md</button>
				<button class="btn btn-light" type="button" onclick={() => window.print()}>Print</button>
			</div>
			<p class="source-note">
				{data.note}
			</p>
		</section>
	</div>
</main>

<SiteFooter />

<style>
	.office-page {
		padding: 32px 0 46px;
	}

	@media (min-width: 800px) {
		.office-page {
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

	.office-section {
		margin-top: 26px;
		padding-top: 20px;
		border-top: 1px solid var(--ink);
	}

	.office-section:first-of-type {
		border-top: 0;
	}

	.section-heading {
		margin-bottom: 12px;
	}

	.section-heading .section-title {
		margin-top: 4px;
	}

	.section-heading-row {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 8px 16px;
	}

	.table-actions {
		display: flex;
		gap: 8px;
	}

	.section-note {
		max-width: 780px;
		margin: 0 0 12px;
		color: var(--muted);
		font-size: 12.5px;
		line-height: 1.7;
	}

	.form-grid {
		display: grid;
		grid-template-columns: 1fr;
		gap: 14px 22px;
	}

	@media (min-width: 720px) {
		.form-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.form-field-wide {
			grid-column: 1 / -1;
		}
	}

	.form-field {
		display: flex;
		flex-direction: column;
		gap: 5px;
		min-width: 0;
	}

	.form-field label,
	.benchmark-row label {
		color: var(--muted);
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.form-field label span {
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: none;
	}

	.form-field input,
	.benchmark-row select {
		width: 100%;
		min-height: 38px;
		padding: 0 10px;
		border: 1px solid var(--line);
		border-radius: 2px;
		background: #fff;
		color: var(--ink);
		font: inherit;
		font-size: 13.5px;
	}

	.form-field input:focus,
	.benchmark-row select:focus {
		outline: 2px solid var(--green);
		outline-offset: 1px;
	}

	.form-field small {
		color: var(--muted);
		font-size: 10.5px;
		line-height: 1.5;
	}

	.table-scroll {
		overflow-x: auto;
		border-top: 1px solid var(--ink);
	}

	.comparator-table {
		width: 100%;
		min-width: 790px;
		border-collapse: collapse;
		font-size: 12px;
		line-height: 1.5;
	}

	.comparator-table th {
		padding: 8px 12px 8px 0;
		border-bottom: 1px solid var(--line);
		color: var(--muted);
		font-size: 9.5px;
		font-weight: 800;
		letter-spacing: 0.09em;
		text-align: left;
		text-transform: uppercase;
		white-space: nowrap;
	}

	.comparator-table td {
		padding: 10px 12px 10px 0;
		border-bottom: 1px solid var(--line);
		color: var(--muted);
		vertical-align: top;
	}

	.comparator-table tr.row-off td {
		color: var(--muted);
		opacity: 0.48;
	}

	.check-cell {
		width: 28px;
		padding-right: 4px !important;
	}

	.check-cell input {
		width: 15px;
		height: 15px;
		margin: 2px 0 0;
		accent-color: var(--green);
	}

	.name-cell {
		min-width: 140px;
	}

	.name-cell a {
		display: block;
		color: var(--ink);
		font-weight: 600;
	}

	.name-cell small,
	.name-cell small a {
		color: var(--muted);
		font-size: 10px;
		font-weight: 400;
	}

	.name-cell a:hover,
	.name-cell small a:hover {
		color: var(--green);
	}

	.num-cell {
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	.num-cell small {
		font-size: 10px;
	}

	.result-sheet {
		display: grid;
		grid-template-columns: 1fr;
		gap: 18px;
		padding: 18px;
		border: 1px solid var(--line);
		background: #fff;
	}

	@media (min-width: 860px) {
		.result-sheet {
			grid-template-columns: 1.25fr 0.85fr 1.1fr;
			gap: 24px;
		}

		.result-item + .result-item {
			padding-left: 22px;
			border-left: 1px solid var(--line);
		}
	}

	.result-item {
		min-width: 0;
	}

	.result-label {
		display: block;
		margin-bottom: 8px;
		color: var(--muted);
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.range-list {
		margin: 0;
	}

	.range-list > div {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
		padding: 4px 0;
		border-bottom: 1px dotted var(--line);
	}

	.range-list dt {
		color: var(--muted);
		font-size: 11px;
	}

	.range-list dd {
		margin: 0;
		color: var(--ink);
		font-size: 14px;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}

	.range-list .range-typical dd {
		color: var(--green);
		font-size: 17px;
	}

	.big-number {
		margin: 0 0 4px;
		font-family: var(--font-display);
		font-size: clamp(24px, 3.4vw, 31px);
		font-weight: 900;
		line-height: 1.02;
		letter-spacing: -0.025em;
		overflow-wrap: anywhere;
	}

	.big-number small {
		color: var(--muted);
		font-family: var(--font-body);
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0;
	}

	.result-note {
		margin: 7px 0 0;
		color: var(--muted);
		font-size: 11px;
		line-height: 1.6;
	}

	.result-empty {
		margin: 0;
		color: var(--muted);
		font-size: 12px;
		line-height: 1.6;
	}

	.benchmark-row {
		display: flex;
		flex-direction: column;
		gap: 4px;
		margin-bottom: 10px;
	}

	.benchmark-row select {
		min-height: 32px;
		padding: 0 6px;
		font-size: 12px;
	}

	.claim-checklist {
		margin: 0;
		padding: 0;
		list-style: none;
		counter-reset: checklist;
		border-top: 1px solid var(--line);
	}

	.claim-checklist li {
		position: relative;
		padding: 9px 0 10px 30px;
		border-bottom: 1px solid var(--line);
		color: var(--muted);
		font-size: 12.5px;
		line-height: 1.65;
		counter-increment: checklist;
	}

	.claim-checklist li::before {
		content: counter(checklist, decimal-leading-zero);
		position: absolute;
		left: 0;
		top: 10px;
		color: var(--green);
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.04em;
	}

	.claim-checklist strong {
		color: var(--ink);
	}

	.brief-preview {
		display: block;
		width: 100%;
		min-height: 250px;
		margin-top: 4px;
		padding: 12px;
		resize: vertical;
		border: 1px solid var(--line);
		border-radius: 2px;
		background: #fff;
		color: var(--ink);
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
		font-size: 11.5px;
		line-height: 1.6;
	}

	.brief-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 10px;
	}

	.source-note {
		margin-top: 18px;
		padding-top: 12px;
		border-top: 1px solid var(--line);
		color: var(--muted);
		font-size: 11.5px;
		line-height: 1.65;
	}

	@media print {
		:global(header.masthead),
		:global(footer.footer),
		.table-actions,
		.brief-actions {
			display: none !important;
		}

		.brief-preview {
			min-height: 0;
			border: 0;
			resize: none;
		}
	}
</style>
