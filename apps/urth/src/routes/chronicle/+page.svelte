<script lang="ts">
	import Seo from '../../../../../packages/ui/src/components/Seo.svelte';
	import SiteFooter from '../../../../../packages/ui/src/components/SiteFooter.svelte';
	import UrthHeader from '../../lib/components/UrthHeader.svelte';
	import chronicleJson from '../../lib/data/chronicle.json';

	interface ChronicleEvent {
		id: string;
		year: number | null;
		dateLabel: string;
		event: string;
		nation: string;
		wikiUrl: string;
		revisionUrl: string;
		revisionId: number;
		era: string;
	}

	interface ChronicleData {
		note: string;
		sourceCount: number;
		events: ChronicleEvent[];
	}

	const ERA_ORDER = [
		'Before 1000',
		'1000–1499',
		'1500–1799',
		'1800–1949',
		'1950–present',
		'Undated'
	];

	const data = chronicleJson as unknown as ChronicleData;
	const nations = [...new Set(data.events.map((item) => item.nation))].sort((a, b) => a.localeCompare(b));

	let query = $state('');
	let era = $state('all');
	let nation = $state('all');

	const filtered = $derived.by(() => {
		const needle = query.trim().toLowerCase();
		return data.events.filter((item) => {
			if (era !== 'all' && item.era !== era) return false;
			if (nation !== 'all' && item.nation !== nation) return false;
			if (!needle) return true;
			return `${item.event} ${item.dateLabel} ${item.nation}`.toLowerCase().includes(needle);
		});
	});

	const grouped = $derived.by(() =>
		ERA_ORDER.map((name) => ({
			era: name,
			events: filtered.filter((item) => item.era === name)
		})).filter((group) => group.events.length > 0)
	);

	function resetFilters() {
		query = '';
		era = 'all';
		nation = 'all';
	}
</script>

<Seo
	title="The Chronicle — an Urth timeline"
	description="A timeline of foundings, unions, revolutions and transitions drawn from public TEPwiki pages."
	url="https://urth.tep.one/chronicle"
/>

<UrthHeader active="/chronicle" />

<main class="chronicle-page">
	<div class="wrap">
		<header class="page-head">
			<span class="small-caps">The Chronicle</span>
			<h1 class="display-title">Urth in time.</h1>
			<p class="lede">
				A timeline drawn from public TEPwiki pages: foundings, unions, revolutions and transitions,
				with every entry linked to the revision it came from. {data.events.length} entries from
				{data.sourceCount} pages so far.
			</p>
		</header>

		<form class="filters" onsubmit={(event) => event.preventDefault()}>
			<div class="filter-field grow">
				<label for="chronicle-search">Search</label>
				<input
					id="chronicle-search"
					type="search"
					bind:value={query}
					placeholder="Place, nation, event…"
					autocomplete="off"
				/>
			</div>
			<div class="filter-field">
				<label for="chronicle-era">Era</label>
				<select id="chronicle-era" bind:value={era}>
					<option value="all">All eras</option>
					{#each ERA_ORDER as name (name)}
						<option value={name}>{name}</option>
					{/each}
				</select>
			</div>
			<div class="filter-field">
				<label for="chronicle-nation">Nation or place</label>
				<select id="chronicle-nation" bind:value={nation}>
					<option value="all">All pages</option>
					{#each nations as name (name)}
						<option value={name}>{name}</option>
					{/each}
				</select>
			</div>
			<div class="filter-action">
				<button class="btn btn-light btn-sm" type="button" onclick={resetFilters}>Reset</button>
			</div>
		</form>

		<p class="result-count" role="status">
			Showing {filtered.length} of {data.events.length} entries.
		</p>

		{#each grouped as group (group.era)}
			<section class="era-block">
				<header class="era-head">
					<h2>{group.era}</h2>
					<span class="small-caps">{group.events.length} {group.events.length === 1 ? 'entry' : 'entries'}</span>
				</header>
				<ol class="timeline">
					{#each group.events as item (item.id)}
						<li class="timeline-entry">
							<div class="entry-date">{item.dateLabel}</div>
							<div class="entry-body">
								<p class="entry-event">{item.event}</p>
								<p class="entry-source">
									<a href={item.wikiUrl} target="_blank" rel="noopener">{item.nation} ↗</a>
									<span>·</span>
									<a href={item.revisionUrl} target="_blank" rel="noopener">revision {item.revisionId} ↗</a>
								</p>
							</div>
						</li>
					{/each}
				</ol>
			</section>
		{/each}

		{#if grouped.length === 0}
			<p class="empty-note">
				No entries match those filters. <button class="text-button" type="button" onclick={resetFilters}>Reset the filters</button>.
			</p>
		{/if}

		<section class="about-chronicle">
			<h2 class="section-title">About this timeline</h2>
			<ul class="plain-list">
				<li>
					<strong>Where the dates come from:</strong> the “established” fields in public TEPwiki
					infoboxes, plus two dated diplomatic milestones from the Christie Island article. Each
					entry links to the page and revision it came from.
				</li>
				<li>
					<strong>Dates are shown as written.</strong> Approximate and century dates are marked with
					“c.” and placed in the era of their earliest likely year.
				</li>
				<li>
					<strong>Not a complete history.</strong> This is a starting chronology that can grow as
					more pages are added. It uses no AI model and includes no events that are not on the
					linked page.
				</li>
			</ul>
		</section>
	</div>
</main>

<SiteFooter />

<style>
	.chronicle-page {
		padding: 32px 0 46px;
	}

	@media (min-width: 800px) {
		.chronicle-page {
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

	.filters {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 12px 16px;
		margin-top: 18px;
		padding-bottom: 14px;
		border-bottom: 1px solid var(--line);
	}

	.filter-field {
		display: flex;
		flex-direction: column;
		gap: 5px;
		min-width: 0;
	}

	.filter-field.grow {
		flex: 1 1 240px;
	}

	.filter-field label {
		color: var(--muted);
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.filter-field input,
	.filter-field select {
		min-height: 36px;
		padding: 0 8px;
		border: 1px solid var(--line);
		border-radius: 2px;
		background: #fff;
		color: var(--ink);
		font: inherit;
		font-size: 13px;
	}

	.filter-field input:focus,
	.filter-field select:focus {
		outline: 2px solid var(--green);
		outline-offset: 1px;
	}

	.filter-action {
		padding-bottom: 1px;
	}

	.result-count {
		margin: 10px 0 0;
		color: var(--muted);
		font-size: 11.5px;
	}

	.era-block {
		margin-top: 28px;
	}

	.era-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
		padding-bottom: 7px;
		border-bottom: 1px solid var(--ink);
	}

	.era-head h2 {
		margin: 0;
		font-family: var(--font-display);
		font-size: 26px;
		font-weight: 900;
		line-height: 1;
		letter-spacing: -0.02em;
	}

	.timeline {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.timeline-entry {
		display: grid;
		grid-template-columns: 1fr;
		gap: 3px;
		padding: 11px 0 12px;
		border-bottom: 1px solid var(--line);
	}

	@media (min-width: 680px) {
		.timeline-entry {
			grid-template-columns: 155px minmax(0, 1fr);
			gap: 24px;
			align-items: baseline;
		}
	}

	.entry-date {
		color: var(--green);
		font-size: 12px;
		font-weight: 700;
		line-height: 1.5;
	}

	.entry-event {
		margin: 0;
		font-size: 14px;
		font-weight: 600;
		line-height: 1.5;
	}

	.entry-source {
		display: flex;
		flex-wrap: wrap;
		gap: 5px;
		margin: 3px 0 0;
		color: var(--muted);
		font-size: 11px;
		line-height: 1.5;
	}

	.entry-source a {
		color: var(--muted);
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.entry-source a:hover {
		color: var(--green);
	}

	.empty-note {
		margin: 24px 0 0;
		color: var(--muted);
		font-size: 13px;
	}

	.text-button {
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

	.about-chronicle {
		margin-top: 32px;
		padding-top: 20px;
		border-top: 1px solid var(--ink);
	}

	.about-chronicle .plain-list {
		margin-top: 10px;
	}
</style>
