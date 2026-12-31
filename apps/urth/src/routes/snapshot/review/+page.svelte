<script lang="ts">
	import Seo from '../../../../../../packages/ui/src/components/Seo.svelte';
	import SiteFooter from '../../../../../../packages/ui/src/components/SiteFooter.svelte';
	import UrthHeader from '../../../lib/components/UrthHeader.svelte';
	import snapshotJson from '../../../lib/data/snapshot.json';
	import {
		SEVERITIES,
		SEVERITY_LABEL,
		kindLabel,
		type Severity,
		type SnapshotData
	} from '../../../lib/snapshot';

	const snapshot = snapshotJson as unknown as SnapshotData;

	let filter = $state<Severity | 'all'>('all');

	const filteredIssues = $derived(
		filter === 'all' ? snapshot.issues : snapshot.issues.filter((issue) => issue.severity === filter)
	);

	const filters: Array<{ value: Severity | 'all'; label: string; count: number }> = [
		{ value: 'all', label: 'All', count: snapshot.summary.issue_count },
		...SEVERITIES.map((severity) => ({
			value: severity,
			label: SEVERITY_LABEL[severity],
			count: snapshot.summary.issues_by_severity[severity]
		}))
	];

	function entityIssues(entityId: string) {
		return snapshot.issues.filter((issue) => issue.entity_id === entityId);
	}

	function entitySourceUrl(entity: SnapshotData['entities'][number]) {
		return entity.sources.revision_url || entity.sources.wiki_url || 'https://tep.wiki';
	}
</script>

<Seo
	title="Snapshot Review — pilot 01 — Urth"
	description="Snapshot Review: the review layer behind Urth Snapshot cards, built from public TEPwiki infoboxes."
	url="https://urth.tep.one/snapshot/review"
	noindex={true}
/>

<div class="notice-bar">
	Preview edition · Snapshot Review: pilot data is unreviewed and not official canon ·
	<a href="/snapshot">Urth Snapshot cards</a> · <a href="/">Gazetteer</a>
</div>

<UrthHeader active="/snapshot/review" />

<main class="report">
	<div class="wrap">
		<header class="report-head">
			<span class="small-caps">Snapshot Review · Pilot 01</span>
			<h1 class="display-title">The record, under review.</h1>
			<p class="lede">
				Snapshot Review is the checking layer behind Urth Snapshot cards. It covers eight nations and
				territories built from public TEPwiki infoboxes. Nothing here is approved canon: every value
				stays tied to the wiki revision it came from, and open questions are collected for a volunteer
				to check.
			</p>
			<dl class="meta-table">
				<div>
					<dt>Pages</dt>
					<dd>{snapshot.summary.entity_count}</dd>
				</div>
				<div>
					<dt>Open questions</dt>
					<dd>
						{snapshot.summary.issue_count} ({snapshot.summary.issues_by_severity.high} high,
						{snapshot.summary.issues_by_severity.medium} medium,
						{snapshot.summary.issues_by_severity.low} low,
						{snapshot.summary.issues_by_severity.info} info)
					</dd>
				</div>
				<div>
					<dt>Method</dt>
					<dd>Deterministic wikitext parsing and arithmetic checks. No AI model was used.</dd>
				</div>
				<div>
					<dt>Generated</dt>
					<dd>{snapshot.meta.generated_at.slice(0, 10)} · sources: public TEPwiki pages only</dd>
				</div>
			</dl>
		</header>

		<section class="report-block">
			<h2 class="section-title">Review questions</h2>
			<p class="block-note">
				Checks flag arithmetic or format mismatches for a volunteer to compare with the linked revision.
				A flag does not mean the wiki is wrong; it means someone should look. No value is auto-corrected.
			</p>

			<div class="filters" role="group" aria-label="Filter review questions by severity">
				{#each filters as item}
					<button
						type="button"
						class="filter-link"
						class:active={filter === item.value}
						aria-pressed={filter === item.value}
						onclick={() => (filter = item.value)}
					>
						{item.label} ({item.count})
					</button>
				{/each}
			</div>

			<div class="issue-list">
				{#each filteredIssues as issue (issue.id)}
					<article
						class="issue-item"
						class:high={issue.severity === 'high'}
						class:medium={issue.severity === 'medium'}
						class:low={issue.severity === 'low'}
						class:info={issue.severity === 'info'}
						id={issue.id}
					>
						<p class="issue-meta">
							<span class="issue-id">{issue.id}</span>
							<span>{issue.entity_name}</span>
							<span class="issue-severity">{SEVERITY_LABEL[issue.severity]}</span>
						</p>
						<p class="issue-message">{issue.message}</p>
						{#if issue.suggestion}
							<p class="issue-action"><strong>Reviewer action:</strong> {issue.suggestion}</p>
						{/if}
						<p class="issue-code">
							<code>{issue.code}</code>
							{#if issue.fields.length}
								<span> · {issue.fields.join(', ')}</span>
							{/if}
						</p>
					</article>
				{/each}
			</div>

			{#if filteredIssues.length === 0}
				<p class="empty-note">No open questions at this severity.</p>
			{/if}
		</section>

		<section class="report-block">
			<h2 class="section-title">Pilot pages</h2>
			<p class="block-note">
				Three detailed sovereign states plus five territories and edge cases around Free Pax States.
				Each entry shows the extracted values, the raw infobox value, and the source revision.
			</p>

			{#each snapshot.entities as entity (entity.id)}
				{@const eIssues = entityIssues(entity.id)}
				<article class="entity-entry" id="entity-{entity.id}">
					<header class="entity-head">
						<h3>{entity.name}</h3>
						<p class="entity-meta">
							<span class="small-caps">{kindLabel(entity.kind)} / {entity.status}</span>
							{#if entity.subtype && entity.subtype !== kindLabel(entity.kind)}
								<span> · {entity.subtype}</span>
							{/if}
							<span> · </span>
							<a href={entitySourceUrl(entity)} target="_blank" rel="noopener">
								{entity.sources.wiki_title}, revision {entity.sources.revision_id} ↗
							</a>
						</p>
					</header>

					<p class="entity-basis">{entity.kind_basis}</p>
					{#if entity.review_context}
						<p class="entity-context"><strong>Pilot note:</strong> {entity.review_context}</p>
					{/if}

					<dl class="facts-table">
						{#each entity.key_facts as fact}
							<div>
								<dt>{fact.label}</dt>
								<dd>{fact.value}</dd>
							</div>
						{/each}
					</dl>

					{#if eIssues.length}
						<div class="entity-questions">
							<span class="small-caps">Open questions</span>
							<ul>
								{#each eIssues as issue}
									<li>
										<a href="#{issue.id}">
											<span class="eq-sev">{SEVERITY_LABEL[issue.severity]}</span>
											{issue.message}
										</a>
									</li>
								{/each}
							</ul>
						</div>
					{/if}

					<details class="fields-details">
						<summary>All extracted fields ({entity.rows.length})</summary>
						<div class="table-wrap">
							<table>
								<thead>
									<tr>
										<th>Field</th>
										<th>Snapshot value</th>
										<th>Raw infobox value</th>
										<th>Status</th>
										<th>Issue</th>
									</tr>
								</thead>
								<tbody>
									{#each entity.rows as row}
										<tr>
											<td><code>{row.field}</code></td>
											<td>{row.value || '—'}</td>
											<td class="raw-cell">{row.raw || '—'}</td>
											<td>{row.status}</td>
											<td>{row.issues || '—'}</td>
										</tr>
									{/each}
								</tbody>
							</table>
						</div>
					</details>
				</article>
			{/each}
		</section>

		<footer class="report-foot">
			<p>
				This pilot is waiting on a reviewer to compare each page with its wiki revision. Approved
				values will feed Urth Snapshot cards and later tools; the next integration is linking Urth
				Atlas places and coordinates to each entity. Nothing here is official canon.
			</p>
			<p>
				<a class="text-link" href="/snapshot">Build an Urth Snapshot card →</a>
				<span class="dot">·</span>
				<a class="text-link" href="/how-it-works">How these tools work →</a>
				<span class="dot">·</span>
				<a class="text-link" href="/">Back to the gazetteer</a>
			</p>
		</footer>
	</div>
</main>

<SiteFooter />

<style>
	.report {
		padding: 32px 0 44px;
	}

	@media (min-width: 800px) {
		.report {
			padding: 44px 0 56px;
		}
	}

	.report-head {
		padding-bottom: 20px;
		border-bottom: 1px solid var(--line);
	}

	.report-head .display-title {
		margin-top: 8px;
	}

	.meta-table {
		display: grid;
		grid-template-columns: 1fr;
		gap: 0;
		margin: 20px 0 0;
		border-top: 1px solid var(--line);
	}

	@media (min-width: 760px) {
		.meta-table {
			grid-template-columns: 110px 1fr;
		}
	}

	.meta-table div {
		display: contents;
	}

	.meta-table dt {
		padding: 7px 0;
		border-bottom: 1px solid var(--line);
		color: var(--muted);
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.meta-table dd {
		margin: 0;
		padding: 7px 0;
		border-bottom: 1px solid var(--line);
		font-size: 12.5px;
		line-height: 1.55;
	}

	@media (min-width: 760px) {
		.meta-table dd {
			padding-left: 16px;
		}
	}

	.report-block {
		padding: 28px 0 8px;
	}

	.block-note {
		max-width: 720px;
		margin: 0;
		color: var(--muted);
		font-size: 13px;
		line-height: 1.68;
	}

	.filters {
		display: flex;
		flex-wrap: wrap;
		gap: 14px;
		margin: 18px 0 8px;
		padding-bottom: 8px;
		border-bottom: 1px solid var(--line);
	}

	.filter-link {
		padding: 0 0 2px;
		border: 0;
		border-bottom: 2px solid transparent;
		background: transparent;
		color: var(--muted);
		font-size: 12px;
		font-weight: 600;
		cursor: pointer;
	}

	.filter-link:hover {
		color: var(--ink);
	}

	.filter-link.active {
		border-bottom-color: var(--green);
		color: var(--ink);
		font-weight: 700;
	}

	.issue-item {
		padding: 13px 0 14px 12px;
		border-top: 1px solid var(--line);
		border-left: 3px solid var(--line);
	}

	.issue-item:first-child {
		border-top: 0;
	}

	.issue-item.high {
		border-left-color: var(--ink);
	}

	.issue-item.medium {
		border-left-color: var(--yellow);
	}

	.issue-item.low {
		border-left-color: var(--teal);
	}

	.issue-item.info {
		border-left-color: var(--line);
	}

	.issue-meta {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 10px;
		margin: 0 0 5px;
		color: var(--muted);
		font-size: 10.5px;
		font-weight: 700;
		letter-spacing: 0.04em;
	}

	.issue-id,
	.issue-code code {
		font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
		font-size: 10px;
	}

	.issue-severity {
		color: var(--ink);
		font-weight: 800;
		text-transform: uppercase;
	}

	.issue-message {
		max-width: 840px;
		margin: 0 0 5px;
		font-size: 13px;
		line-height: 1.62;
	}

	.issue-action {
		max-width: 840px;
		margin: 0 0 5px;
		color: var(--muted);
		font-size: 12px;
		line-height: 1.6;
	}

	.issue-action strong {
		color: var(--ink);
	}

	.issue-code {
		margin: 0;
		color: var(--muted);
		font-size: 10.5px;
		line-height: 1.5;
	}

	.empty-note {
		padding: 16px 0;
		color: var(--muted);
		font-size: 12.5px;
	}

	.entity-entry {
		padding: 22px 0 22px;
		border-top: 1px solid var(--ink);
	}

	.entity-entry:first-of-type {
		margin-top: 18px;
	}

	.entity-head h3 {
		margin: 0 0 4px;
		font-family: var(--font-display);
		font-size: 26px;
		font-weight: 900;
		line-height: 1;
		letter-spacing: -0.02em;
	}

	.entity-meta {
		margin: 0;
		color: var(--muted);
		font-size: 11px;
		line-height: 1.55;
	}

	.entity-meta a {
		color: var(--green);
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.entity-basis {
		margin: 9px 0 0;
		color: var(--muted);
		font-size: 11.5px;
		line-height: 1.55;
	}

	.entity-context {
		max-width: 780px;
		margin: 8px 0 0;
		padding: 7px 0 7px 11px;
		border-left: 2px solid var(--teal);
		color: var(--muted);
		font-size: 12px;
		line-height: 1.62;
	}

	.entity-context strong {
		color: var(--ink);
	}

	.facts-table {
		display: grid;
		grid-template-columns: 1fr;
		gap: 0;
		margin: 14px 0 0;
		border-top: 1px solid var(--line);
	}

	@media (min-width: 700px) {
		.facts-table {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			column-gap: 22px;
		}
	}

	.facts-table div {
		padding: 8px 0 9px;
		border-bottom: 1px solid var(--line);
	}

	.facts-table dt {
		color: var(--muted);
		font-size: 9.5px;
		font-weight: 800;
		letter-spacing: 0.09em;
		text-transform: uppercase;
	}

	.facts-table dd {
		margin: 2px 0 0;
		font-size: 12.5px;
		font-weight: 600;
		line-height: 1.42;
		overflow-wrap: anywhere;
	}

	.entity-questions {
		margin-top: 12px;
	}

	.entity-questions ul {
		display: grid;
		gap: 6px;
		margin: 7px 0 0;
		padding: 0;
		list-style: none;
	}

	.entity-questions a {
		display: flex;
		gap: 8px;
		align-items: baseline;
		color: var(--muted);
		font-size: 12px;
		line-height: 1.55;
	}

	.entity-questions a:hover {
		color: var(--ink);
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.eq-sev {
		flex: 0 0 44px;
		color: var(--ink);
		font-size: 9.5px;
		font-weight: 800;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	.fields-details {
		margin-top: 14px;
		padding-top: 10px;
		border-top: 1px solid var(--line);
	}

	.fields-details summary {
		cursor: pointer;
		color: var(--green);
		font-size: 12px;
		font-weight: 700;
	}

	.table-wrap {
		margin-top: 10px;
		overflow-x: auto;
		border-top: 1px solid var(--line);
	}

	table {
		width: 100%;
		min-width: 720px;
		border-collapse: collapse;
		font-size: 11.5px;
		line-height: 1.5;
	}

	th,
	td {
		padding: 6px 9px 6px 0;
		border-bottom: 1px solid var(--line);
		text-align: left;
		vertical-align: top;
		overflow-wrap: anywhere;
	}

	th {
		padding-top: 9px;
		color: var(--muted);
		font-size: 9.5px;
		font-weight: 800;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	td code {
		font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
		font-size: 10px;
	}

	.raw-cell {
		color: var(--muted);
		font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
		font-size: 10px;
	}

	.report-foot {
		padding-top: 22px;
		border-top: 1px solid var(--line);
	}

	.report-foot p {
		max-width: 780px;
		margin: 0 0 10px;
		color: var(--muted);
		font-size: 12.5px;
		line-height: 1.68;
	}

	.dot {
		margin: 0 4px;
		color: var(--line);
	}
</style>
