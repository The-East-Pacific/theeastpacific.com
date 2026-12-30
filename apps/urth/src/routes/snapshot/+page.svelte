<script lang="ts">
	import Seo from '../../../../../packages/ui/src/components/Seo.svelte';
	import SiteFooter from '../../../../../packages/ui/src/components/SiteFooter.svelte';
	import UrthHeader from '../../lib/components/UrthHeader.svelte';
	import snapshotJson from '../../lib/data/snapshot.json';
	import {
		SEVERITIES,
		SEVERITY_LABEL,
		kindLabel,
		type Severity,
		type SnapshotData
	} from '../../lib/snapshot';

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
	title="Urth Snapshot — Pilot 01 — Urth"
	description="Pilot preview of Urth Snapshot: a source-linked view of Urth’s nations and territories, built from public TEPwiki infoboxes."
	url="https://urth.tep.one/snapshot"
	noindex={true}
/>

<div class="private-ribbon">
	<span class="dot"></span>
	<span>Private preview · pilot data is unreviewed and not official canon</span>
</div>

<UrthHeader active="/snapshot" />

<main>
	<section class="page-head">
		<div class="container">
			<span class="urth-kicker">Urth Snapshot · Pilot 01</span>
			<div class="title-row">
				<h1>The world,<br />on the record.</h1>
				<div class="head-badges">
					<span class="urth-badge badge-private">Private preview</span>
					<span class="urth-badge badge-next">Unreviewed pilot</span>
				</div>
			</div>
			<p class="lede">
				Urth Snapshot is a source-linked reference for the nations and territories of Urth. This first
				pilot reads public TEPwiki infoboxes for eight pages, separates facts from review questions, and
				keeps every value tied to the wiki revision it came from.
			</p>
			<div class="head-actions">
				<a class="btn btn-light btn-sm" href="/how-it-works">How the tools work</a>
				<a class="btn btn-light btn-sm" href="https://atlas.urthmaps.com" target="_blank" rel="noopener">Urth Atlas ↗</a>
			</div>
		</div>
	</section>

	<section class="summary-band">
		<div class="container">
			<div class="summary-grid">
				<div class="summary-card">
					<span class="summary-num">{snapshot.summary.entity_count}</span>
					<span class="summary-label">pilot pages</span>
				</div>
				<div class="summary-card">
					<span class="summary-num">{snapshot.summary.issue_count}</span>
					<span class="summary-label">open review questions</span>
				</div>
				{#each SEVERITIES as severity}
					<div
						class="summary-card"
						class:sev-high={severity === 'high'}
						class:sev-medium={severity === 'medium'}
						class:sev-low={severity === 'low'}
						class:sev-info={severity === 'info'}
					>
						<span class="summary-num">{snapshot.summary.issues_by_severity[severity]}</span>
						<span class="summary-label">{SEVERITY_LABEL[severity]}</span>
					</div>
				{/each}
			</div>
			<div class="method-note">
				<strong>How this pilot was built:</strong> deterministic wikitext parsing and arithmetic checks.
				<strong>No AI model was called.</strong> Sources are public TEPwiki pages only — no Discord, no
				forum roleplay prose, no private data. Values are interpreted literally; nothing is auto-corrected.
				<span class="method-date">Snapshot generated {snapshot.meta.generated_at.slice(0, 10)} · revision-pinned.</span>
			</div>
		</div>
	</section>

	<section class="section issues-section">
		<div class="container">
			<div class="section-head">
				<div>
					<span class="urth-kicker">Review queue</span>
					<h2 class="section-title">Questions, not verdicts.</h2>
					<p class="section-lede">
						Checks flag arithmetic or format mismatches for a volunteer to check against the linked
						revision. A flag does not mean the wiki is wrong — it means someone should look.
					</p>
				</div>
				<div class="filters" role="group" aria-label="Filter review questions by severity">
					{#each filters as item}
						<button
							type="button"
							class="filter-btn"
							class:active={filter === item.value}
							aria-pressed={filter === item.value}
							onclick={() => (filter = item.value)}
						>
							{item.label} <span>{item.count}</span>
						</button>
					{/each}
				</div>
			</div>

			<div class="issue-grid">
				{#each filteredIssues as issue (issue.id)}
					<article
						class="issue-card"
						class:sev-high={issue.severity === 'high'}
						class:sev-medium={issue.severity === 'medium'}
						class:sev-low={issue.severity === 'low'}
						class:sev-info={issue.severity === 'info'}
						id={issue.id}
					>
						<div class="issue-top">
							<span
								class="urth-badge"
								class:sev-badge-high={issue.severity === 'high'}
								class:sev-badge-medium={issue.severity === 'medium'}
								class:sev-badge-low={issue.severity === 'low'}
								class:sev-badge-info={issue.severity === 'info'}
							>
								{SEVERITY_LABEL[issue.severity]}
							</span>
							<span class="issue-entity">{issue.entity_name}</span>
							<span class="issue-id">{issue.id}</span>
						</div>
						<h3>{issue.message}</h3>
						{#if issue.suggestion}
							<p class="issue-action"><strong>Reviewer action:</strong> {issue.suggestion}</p>
						{/if}
						<div class="issue-foot">
							<code>{issue.code}</code>
							{#if issue.fields.length}
								<span class="issue-fields">{issue.fields.join(' · ')}</span>
							{/if}
						</div>
					</article>
				{/each}
			</div>

			{#if filteredIssues.length === 0}
				<p class="empty-note">No open questions at this severity.</p>
			{/if}
		</div>
	</section>

	<section class="section pages-section">
		<div class="container">
			<span class="urth-kicker">The pilot pages</span>
			<h2 class="section-title">Eight pages, one family test.</h2>
			<p class="section-lede">
				Three detailed sovereign states plus five territories and edge cases around Free Pax States.
				Each card shows the extracted snapshot, the raw infobox value, and the source revision.
			</p>

			<div class="entity-grid">
				{#each snapshot.entities as entity (entity.id)}
					{@const eIssues = entityIssues(entity.id)}
					<article class="entity-card" id="entity-{entity.id}">
						<div class="entity-head">
							<div>
								<h3>{entity.name}</h3>
								<div class="entity-tags">
									<span class="tag-kind">{kindLabel(entity.kind)}</span>
									<span class="tag-status">{entity.status}</span>
									{#if entity.subtype && entity.subtype !== kindLabel(entity.kind)}
										<span>{entity.subtype}</span>
									{/if}
								</div>
							</div>
							<div class="entity-issue-dots" aria-label="{eIssues.length} open review questions">
								{#each SEVERITIES as severity}
									{@const n = eIssues.filter((i) => i.severity === severity).length}
									{#if n > 0}
										<span
											class="dot-badge"
											class:sev-badge-high={severity === 'high'}
											class:sev-badge-medium={severity === 'medium'}
											class:sev-badge-low={severity === 'low'}
											class:sev-badge-info={severity === 'info'}
										>
											{n} {SEVERITY_LABEL[severity]}
										</span>
									{/if}
								{/each}
							</div>
						</div>

						<p class="entity-basis">{entity.kind_basis}</p>
						{#if entity.review_context}
							<p class="entity-context"><strong>Pilot note:</strong> {entity.review_context}</p>
						{/if}

						<dl class="fact-grid">
							{#each entity.key_facts as fact}
								<div>
									<dt>{fact.label}</dt>
									<dd>{fact.value}</dd>
								</div>
							{/each}
						</dl>

						{#if eIssues.length}
							<div class="entity-questions">
								<span class="eq-label">Open questions</span>
								<ul>
									{#each eIssues as issue}
										<li>
											<a href="#{issue.id}">
												<span
													class="eq-sev"
													class:sev-text-high={issue.severity === 'high'}
													class:sev-text-medium={issue.severity === 'medium'}
													class:sev-text-low={issue.severity === 'low'}
													class:sev-text-info={issue.severity === 'info'}
												>
													{SEVERITY_LABEL[issue.severity]}
												</span>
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

						<div class="entity-foot">
							<a class="source-link" href={entitySourceUrl(entity)} target="_blank" rel="noopener">
								{entity.sources.wiki_title} · revision {entity.sources.revision_id} ↗
							</a>
							{#if entity.aliases?.length}
								<span class="alias-note">also: {entity.aliases.join(', ')}</span>
							{/if}
						</div>
					</article>
				{/each}
			</div>
		</div>
	</section>

	<section class="closing">
		<div class="container closing-inner">
			<div>
				<span class="urth-kicker">What comes next</span>
				<h2 class="section-title">Volunteer review first. Then Atlas links.</h2>
				<p class="section-lede">
					This pilot is waiting on a reviewer to compare each page with its wiki revision. Approved
					values will feed the newcomer tools — and the next integration is linking Urth Atlas places
					and coordinates to each entity.
				</p>
			</div>
			<div class="closing-actions">
				<a class="btn btn-yellow" href="/how-it-works">Read how the tools work</a>
				<a class="btn btn-light" href="/">Back to Urth</a>
			</div>
		</div>
	</section>
</main>

<SiteFooter />

<style>
	.page-head {
		padding: 44px 0 34px;
		background:
			radial-gradient(700px 320px at 92% 0%, rgba(245, 228, 35, 0.22), transparent 65%),
			var(--paper);
	}

	.title-row {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 14px;
		margin: 12px 0 16px;
	}

	h1 {
		font-family: var(--font-display);
		font-size: clamp(46px, 10vw, 84px);
		font-weight: 900;
		line-height: 0.86;
		letter-spacing: -0.04em;
	}

	.head-badges {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		padding-bottom: 8px;
	}

	.lede {
		max-width: 720px;
		color: var(--muted);
		font-size: 15px;
		line-height: 1.7;
	}

	.head-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 18px;
	}

	.summary-band {
		padding: 0 0 34px;
	}

	.summary-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 10px;
	}

	@media (min-width: 760px) {
		.summary-grid {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
	}

	.summary-card {
		display: flex;
		flex-direction: column;
		padding: 14px 16px;
		border: 1px solid var(--line);
		border-radius: var(--radius);
		background: #fff;
	}

	.summary-num {
		font-family: var(--font-display);
		font-size: 32px;
		font-weight: 900;
		line-height: 1;
	}

	.summary-label {
		margin-top: 4px;
		color: var(--muted);
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.09em;
		text-transform: uppercase;
	}

	.summary-card.sev-high { border-top: 4px solid var(--ink); }
	.summary-card.sev-medium { border-top: 4px solid var(--yellow); }
	.summary-card.sev-low { border-top: 4px solid var(--teal); }
	.summary-card.sev-info { border-top: 4px solid var(--line); }

	.method-note {
		margin-top: 14px;
		padding: 13px 15px;
		border: 1px solid var(--line);
		border-radius: var(--radius);
		background: var(--soft);
		color: var(--muted);
		font-size: 12.5px;
		line-height: 1.65;
	}

	.method-note strong {
		color: var(--ink);
	}

	.method-date {
		white-space: nowrap;
	}

	.section-head {
		display: grid;
		gap: 20px;
	}

	@media (min-width: 900px) {
		.section-head {
			grid-template-columns: 1fr auto;
			align-items: end;
		}
	}

	.section-title {
		margin: 10px 0 10px;
		font-family: var(--font-display);
		font-size: clamp(32px, 6vw, 52px);
		font-weight: 900;
		line-height: 0.94;
		letter-spacing: -0.035em;
	}

	.section-lede {
		max-width: 680px;
		color: var(--muted);
		font-size: 14px;
		line-height: 1.7;
	}

	.filters {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.filter-btn {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 8px 12px;
		border: 1px solid var(--line);
		border-radius: var(--radius-pill);
		background: #fff;
		color: var(--muted);
		font-size: 12px;
		font-weight: 700;
		cursor: pointer;
	}

	.filter-btn span {
		display: inline-grid;
		place-items: center;
		min-width: 19px;
		height: 19px;
		padding: 0 5px;
		border-radius: var(--radius-pill);
		background: var(--soft);
		color: var(--ink);
		font-size: 10px;
	}

	.filter-btn:hover {
		border-color: var(--ink);
		color: var(--ink);
	}

	.filter-btn.active {
		background: var(--ink);
		border-color: var(--ink);
		color: var(--paper);
	}

	.filter-btn.active span {
		background: var(--yellow);
	}

	.issue-grid {
		display: grid;
		gap: 12px;
		margin-top: 24px;
	}

	@media (min-width: 900px) {
		.issue-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	.issue-card {
		padding: 18px 18px 15px;
		border: 1px solid var(--line);
		border-left-width: 5px;
		border-radius: var(--radius);
		background: #fff;
	}

	.issue-top {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		margin-bottom: 10px;
	}

	.issue-entity {
		font-size: 11.5px;
		font-weight: 800;
	}

	.issue-id {
		margin-left: auto;
		color: var(--muted);
		font-size: 10.5px;
		font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
	}

	.issue-card h3 {
		margin: 0 0 8px;
		font-family: var(--font-body);
		font-size: 13.5px;
		font-weight: 600;
		line-height: 1.6;
		letter-spacing: 0;
	}

	.issue-action {
		margin: 0 0 12px;
		color: var(--muted);
		font-size: 12px;
		line-height: 1.6;
	}

	.issue-action strong {
		color: var(--ink);
	}

	.issue-foot {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 10px;
		align-items: center;
		padding-top: 10px;
		border-top: 1px dashed var(--line);
		color: var(--muted);
		font-size: 10.5px;
	}

	.issue-foot code {
		padding: 2px 5px;
		border-radius: 4px;
		background: var(--soft);
		color: var(--ink);
		font-size: 10px;
	}

	.issue-fields {
		overflow-wrap: anywhere;
	}

	.issue-card.sev-high { border-left-color: var(--ink); }
	.issue-card.sev-medium { border-left-color: var(--yellow); }
	.issue-card.sev-low { border-left-color: var(--teal); }
	.issue-card.sev-info { border-left-color: var(--line); }

	.sev-badge-high { background: var(--ink); color: var(--paper); }
	.sev-badge-medium { background: var(--yellow); color: var(--ink); }
	.sev-badge-low { background: var(--teal); color: var(--ink); }
	.sev-badge-info { background: var(--soft); color: var(--muted); }

	.sev-text-high { background: var(--ink); color: var(--paper); }
	.sev-text-medium { background: var(--yellow); color: var(--ink); }
	.sev-text-low { background: var(--teal); color: var(--ink); }
	.sev-text-info { background: var(--soft); color: var(--muted); }

	.empty-note {
		margin-top: 22px;
		color: var(--muted);
		font-size: 13px;
	}

	.pages-section {
		background: var(--soft);
	}

	.entity-grid {
		display: grid;
		gap: 16px;
		margin-top: 26px;
	}

	.entity-card {
		padding: 22px;
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		background: #fff;
	}

	.entity-head {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 12px;
		align-items: flex-start;
	}

	.entity-head h3 {
		margin: 0;
		font-family: var(--font-display);
		font-size: 30px;
		font-weight: 900;
		line-height: 0.95;
		letter-spacing: -0.025em;
	}

	.entity-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin-top: 8px;
		color: var(--muted);
		font-size: 10.5px;
		font-weight: 700;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}

	.entity-tags span {
		padding: 3px 7px;
		border-radius: 5px;
		background: var(--soft);
	}

	.entity-tags .tag-kind {
		background: var(--green-soft);
		color: var(--green2);
	}

	.entity-issue-dots {
		display: flex;
		flex-wrap: wrap;
		gap: 5px;
		justify-content: flex-start;
	}

	@media (min-width: 760px) {
		.entity-issue-dots {
			justify-content: flex-end;
		}
	}

	.dot-badge {
		padding: 4px 7px;
		border-radius: 5px;
		font-size: 10px;
		font-weight: 800;
		text-transform: uppercase;
		letter-spacing: 0.04em;
	}

	.entity-basis {
		margin: 12px 0 0;
		color: var(--muted);
		font-size: 12px;
		line-height: 1.55;
	}

	.entity-context {
		margin: 8px 0 0;
		padding: 9px 11px;
		border-left: 3px solid var(--teal);
		background: var(--paper);
		color: var(--muted);
		font-size: 12px;
		line-height: 1.6;
	}

	.entity-context strong {
		color: var(--ink);
	}

	.fact-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0 18px;
		margin: 18px 0 4px;
	}

	@media (min-width: 760px) {
		.fact-grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}

	.fact-grid div {
		padding: 10px 0;
		border-top: 1px dashed var(--line);
	}

	.fact-grid dt {
		margin: 0 0 2px;
		color: var(--muted);
		font-size: 9.5px;
		font-weight: 800;
		letter-spacing: 0.09em;
		text-transform: uppercase;
	}

	.fact-grid dd {
		margin: 0;
		font-size: 13px;
		font-weight: 600;
		line-height: 1.4;
		overflow-wrap: anywhere;
	}

	.entity-questions {
		margin-top: 14px;
		padding: 13px 14px;
		border-radius: var(--radius-sm);
		background: var(--paper);
		border: 1px solid var(--line);
	}

	.eq-label {
		display: block;
		margin-bottom: 6px;
		color: var(--muted);
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.entity-questions ul {
		display: grid;
		gap: 7px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.entity-questions a {
		display: flex;
		gap: 8px;
		align-items: baseline;
		font-size: 12px;
		line-height: 1.55;
	}

	.entity-questions a:hover {
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.eq-sev {
		flex: 0 0 auto;
		padding: 2px 6px;
		border-radius: 4px;
		font-size: 9px;
		font-weight: 800;
		letter-spacing: 0.05em;
		text-transform: uppercase;
	}

	.fields-details {
		margin-top: 14px;
		border-top: 1px solid var(--line);
		padding-top: 12px;
	}

	.fields-details summary {
		cursor: pointer;
		color: var(--green);
		font-size: 12.5px;
		font-weight: 800;
	}

	.table-wrap {
		margin-top: 10px;
		overflow-x: auto;
		border: 1px solid var(--line);
		border-radius: var(--radius-sm);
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
		padding: 7px 9px;
		border-bottom: 1px solid var(--line);
		text-align: left;
		vertical-align: top;
		overflow-wrap: anywhere;
	}

	th {
		position: sticky;
		top: 0;
		background: var(--soft);
		color: var(--muted);
		font-size: 9.5px;
		font-weight: 800;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	tr:last-child td {
		border-bottom: 0;
	}

	td code {
		font-size: 10.5px;
		color: var(--ink);
	}

	.raw-cell {
		color: var(--muted);
		font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
		font-size: 10.5px;
	}

	.entity-foot {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 8px 16px;
		margin-top: 14px;
		padding-top: 12px;
		border-top: 1px solid var(--line);
		font-size: 11.5px;
	}

	.source-link {
		color: var(--green);
		font-weight: 700;
	}

	.source-link:hover {
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.alias-note {
		color: var(--muted);
	}

	.closing {
		padding: 52px 0 60px;
		background:
			radial-gradient(650px 300px at 90% 50%, rgba(245, 228, 35, 0.28), transparent 70%),
			var(--green);
		color: var(--paper);
	}

	@media (min-width: 900px) {
		.closing {
			padding: 68px 0 76px;
		}
	}

	.closing :global(.urth-kicker) {
		color: var(--yellow);
	}

	.closing .section-title {
		color: var(--paper);
	}

	.closing .section-lede {
		color: rgba(242, 242, 240, 0.82);
	}

	.closing-inner {
		display: flex;
		flex-direction: column;
		gap: 22px;
	}

	@media (min-width: 900px) {
		.closing-inner {
			flex-direction: row;
			align-items: flex-end;
			justify-content: space-between;
			gap: 48px;
		}
	}

	.closing-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 9px;
		flex: 0 0 auto;
	}

	.closing-actions .btn-light {
		background: transparent;
		color: var(--paper);
		border-color: rgba(242, 242, 240, 0.35);
	}

	.closing-actions .btn-light:hover {
		border-color: var(--paper);
	}
</style>
