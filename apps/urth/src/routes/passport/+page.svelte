<script lang="ts">
	import { onMount } from 'svelte';
	import Seo from '../../../../../packages/ui/src/components/Seo.svelte';
	import SiteFooter from '../../../../../packages/ui/src/components/SiteFooter.svelte';
	import UrthHeader from '../../lib/components/UrthHeader.svelte';
	import { QUESTIONS, type PassportAnswers } from '../../lib/passport/data';
	import {
		buildResult,
		buildShareSummary,
		decodeAnswers,
		isValidAnswers,
		shareUrlFor
	} from '../../lib/passport/engine';

	type Stage = 'intro' | 'quiz' | 'result';

	const QUESTION_KICKERS: Record<string, string> = {
		theme: 'First impression',
		setting: 'Setting',
		pace: 'Pace',
		role: 'Role',
		arrival: 'Arrival'
	};

	let stage = $state<Stage>('intro');
	let stepIndex = $state(0);
	let answers = $state<Partial<PassportAnswers>>({});
	let travellerName = $state('Traveller');
	let copied = $state(false);
	let copyFailed = $state(false);
	let startedFromLink = $state(false);

	const total = QUESTIONS.length;
	const currentQuestion = $derived(QUESTIONS[stepIndex]);
	const currentAnswer = $derived(answers[currentQuestion.id]);
	const progress = $derived(Math.round(((stepIndex + 1) / total) * 100));
	const completeAnswers = $derived(isValidAnswers(answers) ? (answers as PassportAnswers) : null);
	const result = $derived(completeAnswers ? buildResult(completeAnswers) : null);
	const nameDisplay = $derived(travellerName.trim() || 'Traveller');

	onMount(() => {
		const params = new URLSearchParams(window.location.search);
		const code = params.get('a');
		if (!code) return;
		const decoded = decodeAnswers(code);
		if (decoded) {
			answers = decoded;
			stage = 'result';
			startedFromLink = true;
		}
	});

	function startQuiz() {
		answers = {};
		stepIndex = 0;
		stage = 'quiz';
		copied = false;
		copyFailed = false;
		startedFromLink = false;
		window.history.replaceState(null, '', window.location.pathname);
	}

	function choose(value: string) {
		const question = currentQuestion;
		const next: Partial<PassportAnswers> = { ...answers };
		(next as Record<string, string>)[question.id] = value;
		answers = next;
		copied = false;
		copyFailed = false;
		if (stepIndex < total - 1) {
			stepIndex += 1;
		} else {
			stage = 'result';
		}
	}

	function goBack() {
		if (stage === 'result') {
			stage = 'quiz';
			stepIndex = total - 1;
			return;
		}
		if (stage === 'quiz' && stepIndex > 0) {
			stepIndex -= 1;
			return;
		}
		if (stage === 'quiz') {
			stage = 'intro';
			answers = {};
		}
	}

	function retake() {
		stage = 'intro';
		stepIndex = 0;
		answers = {};
		copied = false;
		copyFailed = false;
		startedFromLink = false;
		window.history.replaceState(null, '', window.location.pathname);
	}

	async function copyText(text: string) {
		if (navigator.clipboard?.writeText) {
			await navigator.clipboard.writeText(text);
			return;
		}
		const area = document.createElement('textarea');
		area.value = text;
		area.setAttribute('readonly', '');
		area.style.position = 'fixed';
		area.style.opacity = '0';
		document.body.appendChild(area);
		area.select();
		const ok = document.execCommand('copy');
		document.body.removeChild(area);
		if (!ok) throw new Error('Copy failed');
	}

	async function copyResult() {
		if (!result || !completeAnswers) return;
		const url = shareUrlFor(completeAnswers, window.location.origin, window.location.pathname);
		const text = `${buildShareSummary(result)}\n${url}\n(Private preview — password required.)`;
		try {
			await copyText(text);
			copied = true;
			copyFailed = false;
			window.setTimeout(() => {
				copied = false;
			}, 3000);
		} catch {
			copied = false;
			copyFailed = true;
		}
	}

	function printResult() {
		window.print();
	}
</script>

<Seo
	title="Urth Passport — a starting sheet for Urth"
	description="Five questions that point to places and roles in Urth. No signup, no nation required."
	url="https://urth.tep.one/passport"
	noindex={true}
/>

<div class="notice-bar">
	Preview edition · Urth Passport runs in your browser · not an official document or canon ruling
</div>

<UrthHeader active="/passport" />

<main>
	{#if stage === 'intro'}
		<section class="page">
			<div class="narrow">
				<header class="page-head">
					<span class="small-caps">Urth Passport · Starting sheet</span>
					<h1 class="display-title">Find somewhere to start.</h1>
					<p class="lede">
						Urth is large and old, and it can be hard to know where to look first. This sheet asks
						five questions about what you enjoy, then points to three places to read about and
						three roles to try. It is a starting point, not a test.
					</p>
				</header>

				<div class="sheet">
					<div class="sheet-head">
						<span class="sheet-mark">Urth Passport</span>
						<span class="small-caps">Five questions · about two minutes</span>
					</div>
					<ol class="sheet-preview">
						<li><span>1</span>What pulls you into a world first?</li>
						<li><span>2</span>Where do you feel most at home?</li>
						<li><span>3</span>What pace sounds right?</li>
						<li><span>4</span>What kind of role sounds most like you?</li>
						<li><span>5</span>How do you want to arrive?</li>
					</ol>
					<p class="sheet-note">
						No signup. No nation required. Nothing to write. Your answers and optional name stay in
						this browser; shared links include only your choices.
					</p>
					<button class="btn btn-yellow" type="button" onclick={startQuiz}>Begin the sheet</button>
				</div>

				<section class="after-notes">
					<h2 class="section-title">What you get at the end</h2>
					<ul class="plain-list">
						<li>
							Three places to read about, drawn from 17 nations, territories and regions with links
							to their public TEPwiki pages.
						</li>
						<li>
							Three roles to try — from delegate, merchant or scholar to traveller, artist or
							officer.
						</li>
						<li>
							A short list of first steps. You do not need to own a nation: you can arrive as a
							character, a reader, or a founder.
						</li>
					</ul>
					<p>
						If you only want to read first, choose that on the last question. It is a real answer.
						You can retake the sheet at any time.
					</p>
					<p>
						<strong>Not sure you want a Passport yet?</strong>
						<a class="text-link" href="/snapshot/review">Browse Snapshot Review</a> or
						<a class="text-link" href="/how-it-works">read how these tools work</a>.
					</p>
				</section>
			</div>
		</section>
	{:else if stage === 'quiz'}
		<section class="page">
			<div class="narrow">
				<div class="quiz-nav">
					<button class="back-link" type="button" onclick={goBack}>← Back</button>
					<span class="small-caps">Question {stepIndex + 1} of {total}</span>
				</div>
				<div
					class="progress"
					role="progressbar"
					aria-label="Progress"
					aria-valuemin="0"
					aria-valuemax="100"
					aria-valuenow={progress}
				>
					<div class="progress-fill" style={`width: ${progress}%`}></div>
				</div>

				<div class="question-sheet">
					<p class="question-number">
						<span class="small-caps">Question {stepIndex + 1} · {QUESTION_KICKERS[currentQuestion.id]}</span>
					</p>
					<h1 class="question-title">{currentQuestion.prompt}</h1>
					<p class="question-helper">{currentQuestion.helper}</p>

					<div class="options" role="group" aria-label={currentQuestion.prompt}>
						{#each currentQuestion.options as option, index (option.value)}
							<button
								type="button"
								class="option"
								class:selected={currentAnswer === option.value}
								aria-pressed={currentAnswer === option.value}
								onclick={() => choose(option.value)}
							>
								<span class="option-letter" aria-hidden="true">{String.fromCharCode(65 + index)}</span>
								<span class="option-copy">
									<strong>{option.label}</strong>
									<span>{option.description}</span>
								</span>
							</button>
						{/each}
					</div>
				</div>

				<p class="privacy-note">
					Nothing here is sent to a server or saved to an account. Your answers stay in this browser
					tab.
				</p>
			</div>
		</section>
	{:else if result}
		<section class="page">
			<div class="narrow">
				<header class="page-head result-head">
					<span class="small-caps">Urth Passport · Result</span>
					<h1 class="display-title">Your starting sheet.</h1>
					<p class="lede">
						Three places worth reading first, three ways to step in, and some first steps. Nothing
						here obliges you to join, claim, or write anything.
					</p>
					{#if startedFromLink}
						<p class="linked-note">Loaded from a shared link. Take the sheet again to change your answers.</p>
					{/if}
				</header>

				<div class="result-sheet">
					<div class="sheet-head">
						<span class="sheet-mark">Urth Passport</span>
						<span class="small-caps">Keepsake · not an official document</span>
					</div>
					<dl class="sheet-fields">
						<div>
							<dt>Holder</dt>
							<dd>{nameDisplay}</dd>
						</div>
						<div>
							<dt>Top match</dt>
							<dd>{result.places[0].place.name}</dd>
						</div>
						<div>
							<dt>Starter role</dt>
							<dd>{result.roles[0].role.name}</dd>
						</div>
						<div>
							<dt>Arrival</dt>
							<dd>{result.answers.arrival === 'found' ? 'Founder' : result.answers.arrival === 'join' ? 'Join a nation' : result.answers.arrival === 'character' ? 'Character' : 'Explore'}</dd>
						</div>
					</dl>
				</div>

				<div class="name-field">
					<label for="passport-name">Name on the sheet <span>optional · stays in this browser</span></label>
					<input id="passport-name" type="text" maxlength="28" placeholder="Traveller" bind:value={travellerName} />
				</div>

				<div class="result-actions">
					<button class="btn btn-yellow" type="button" onclick={copyResult}>
						{copied ? 'Copied' : 'Copy result & link'}
					</button>
					<button class="btn btn-light" type="button" onclick={printResult}>Print / save PDF</button>
					<button class="btn btn-light" type="button" onclick={goBack}>Change answers</button>
					<button class="btn btn-light" type="button" onclick={retake}>Start over</button>
				</div>
				{#if copied}
					<p class="copy-note" role="status">
						Copied. The link carries only your quiz choices, not your name. It still needs the
						preview password while the site is gated.
					</p>
				{/if}
				{#if copyFailed}
					<p class="copy-note" role="alert">
						Your browser blocked clipboard access. You can still print or save this page as a PDF.
					</p>
				{/if}

				<section class="result-block">
					<h2 class="section-title">Places to read first</h2>
					<p class="block-note">
						Matched from your choices, not from a ranking. Blurbs are drawn from the linked public
						TEPwiki pages.
					</p>
					<div class="place-list">
						{#each result.places as match, index (match.place.id)}
							<article class="place-entry" class:top-match={index === 0}>
								<div class="place-head">
									<h3>{match.place.name}</h3>
									<span class="small-caps">{match.label} · {match.place.kindLabel}</span>
								</div>
								<p class="place-blurb">{match.place.blurb}</p>
								<p class="place-chips">{match.place.chips.join(' · ')}</p>
								{#if match.reasons.length}
									<p class="place-why"><strong>Why it fits:</strong> {match.reasons.join('; ')}.</p>
								{/if}
								<p class="place-links">
									<a class="text-link" href={match.place.wikiUrl} target="_blank" rel="noopener">Read on TEPwiki ↗</a>
									<span>·</span>
									<a class="text-link" href="https://atlas.urthmaps.com/" target="_blank" rel="noopener">Find on Urth Atlas ↗</a>
								</p>
							</article>
						{/each}
					</div>
				</section>

				<section class="result-block">
					<h2 class="section-title">Roles to try</h2>
					<p class="block-note">
						Starting points, not rules. Ask a nation’s players what they need before settling on one.
					</p>
					<div class="role-list">
						{#each result.roles as suggestion (suggestion.role.id)}
							<article class="role-entry" class:primary-role={suggestion.primary}>
								<div class="role-head">
									<h3>{suggestion.role.name}</h3>
									<span class="small-caps">{suggestion.primary ? 'Your pick' : suggestion.note}</span>
								</div>
								<p class="role-short">{suggestion.role.short}</p>
								<p>{suggestion.role.description}</p>
								<p class="first-move"><strong>First move:</strong> {suggestion.role.firstMove}</p>
							</article>
						{/each}
					</div>
				</section>

				<section class="result-block">
					<h2 class="section-title">First steps</h2>
					<ol class="steps-list">
						{#each result.steps as step, index}
							<li>
								<span class="step-no" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
								<p>
									{step.text}
									{#if step.href}
										<a class="text-link" href={step.href} target="_blank" rel="noopener">{step.linkLabel} ↗</a>
									{/if}
								</p>
							</li>
						{/each}
					</ol>
				</section>

				<p class="footnote">
					Urth Passport is a keepsake and orientation sheet, not an official document, map claim, or
					canon ruling. Descriptions come from public TEPwiki pages linked above. The sheet runs
					entirely in your browser and calls no AI model or external API.
				</p>
			</div>
		</section>
	{/if}
</main>

<SiteFooter />

<style>
	.page {
		padding: 30px 0 44px;
	}

	@media (min-width: 800px) {
		.page {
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

	/* Paper sheet panel */
	.sheet {
		margin-top: 22px;
		padding: 18px 20px 20px;
		border: 1px solid var(--ink);
		border-top: 4px solid var(--green);
		background: #fff;
	}

	.sheet-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 4px 16px;
		padding-bottom: 12px;
		border-bottom: 1px solid var(--line);
	}

	.sheet-mark {
		font-family: var(--font-display);
		font-size: 20px;
		font-weight: 900;
		line-height: 1;
		letter-spacing: -0.02em;
	}

	.sheet-preview {
		margin: 14px 0 12px;
		padding: 0;
		list-style: none;
		color: var(--muted);
		font-size: 13px;
		line-height: 1.55;
	}

	.sheet-preview li {
		display: flex;
		gap: 10px;
		padding: 5px 0;
		border-bottom: 1px dotted var(--line);
	}

	.sheet-preview li:last-child {
		border-bottom: 0;
	}

	.sheet-preview span {
		flex: 0 0 16px;
		color: var(--green);
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}

	.sheet-note {
		max-width: 620px;
		margin: 0 0 14px;
		color: var(--muted);
		font-size: 12px;
		line-height: 1.65;
	}

	.after-notes {
		margin-top: 26px;
	}

	.after-notes .section-title {
		margin-bottom: 8px;
	}

	.after-notes p {
		max-width: 660px;
		margin: 10px 0 0;
		color: var(--muted);
		font-size: 13px;
		line-height: 1.68;
	}

	.after-notes p strong {
		color: var(--ink);
	}

	/* Quiz */
	.quiz-nav {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 8px;
	}

	.back-link {
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--green);
		font-size: 12px;
		font-weight: 700;
		cursor: pointer;
	}

	.back-link:hover {
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.progress {
		height: 3px;
		margin-bottom: 20px;
		background: var(--line);
	}

	.progress-fill {
		height: 100%;
		background: var(--green);
		transition: width 160ms ease;
	}

	.question-sheet {
		padding: 20px 20px 22px;
		border: 1px solid var(--ink);
		border-top: 4px solid var(--green);
		background: #fff;
	}

	@media (min-width: 700px) {
		.question-sheet {
			padding: 26px 28px 28px;
		}
	}

	.question-number {
		margin: 0;
	}

	.question-title {
		margin: 9px 0 7px;
		font-family: var(--font-display);
		font-size: clamp(26px, 4.2vw, 34px);
		font-weight: 900;
		line-height: 1.02;
		letter-spacing: -0.025em;
	}

	.question-helper {
		max-width: 580px;
		margin: 0 0 18px;
		color: var(--muted);
		font-size: 13px;
		line-height: 1.65;
	}

	.options {
		border-top: 1px solid var(--line);
	}

	.option {
		display: flex;
		align-items: flex-start;
		gap: 11px;
		width: 100%;
		padding: 10px 6px 10px 0;
		border: 0;
		border-bottom: 1px solid var(--line);
		border-left: 3px solid transparent;
		background: transparent;
		color: var(--ink);
		text-align: left;
		cursor: pointer;
	}

	.option:hover {
		background: var(--paper);
	}

	.option.selected {
		border-left-color: var(--green);
		background: var(--green-soft);
		padding-left: 9px;
	}

	.option-letter {
		display: grid;
		place-items: center;
		flex: 0 0 auto;
		width: 22px;
		height: 22px;
		border: 1px solid var(--line);
		color: var(--muted);
		font-family: var(--font-display);
		font-size: 11px;
		font-weight: 900;
	}

	.option.selected .option-letter {
		border-color: var(--green);
		background: var(--green);
		color: var(--paper);
	}

	.option-copy {
		display: flex;
		flex-direction: column;
		gap: 1px;
	}

	.option-copy strong {
		font-size: 13.5px;
		font-weight: 600;
		line-height: 1.45;
	}

	.option-copy span {
		color: var(--muted);
		font-size: 12px;
		line-height: 1.5;
	}

	.privacy-note {
		max-width: 600px;
		margin: 15px auto 0;
		color: var(--muted);
		font-size: 11.5px;
		line-height: 1.6;
		text-align: center;
	}

	/* Result */
	.result-head .display-title {
		margin-bottom: 8px;
	}

	.linked-note {
		margin: 8px 0 0;
		color: var(--green);
		font-size: 12px;
		font-weight: 600;
	}

	.result-sheet {
		margin-top: 22px;
		padding: 16px 18px 18px;
		border: 1px solid var(--ink);
		border-top: 4px solid var(--green);
		background: #fff;
	}

	.sheet-fields {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 14px 22px;
		margin: 15px 0 0;
	}

	@media (min-width: 680px) {
		.sheet-fields {
			grid-template-columns: 1.2fr 1.2fr 1.3fr 0.7fr;
		}
	}

	.sheet-fields dt {
		color: var(--muted);
		font-size: 9.5px;
		font-weight: 800;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.sheet-fields dd {
		margin: 3px 0 0;
		font-family: var(--font-display);
		font-size: 20px;
		font-weight: 900;
		line-height: 1.08;
		letter-spacing: -0.015em;
		overflow-wrap: anywhere;
	}

	.name-field {
		margin-top: 13px;
	}

	.name-field label {
		display: block;
		margin-bottom: 5px;
		color: var(--muted);
		font-size: 11.5px;
		font-weight: 600;
	}

	.name-field label span {
		font-weight: 400;
	}

	.name-field input {
		width: min(100%, 280px);
		height: 34px;
		padding: 0 9px;
		border: 1px solid var(--line);
		border-radius: 2px;
		background: #fff;
		color: var(--ink);
		font: inherit;
		font-size: 13px;
	}

	.name-field input:focus {
		outline: 2px solid var(--green);
		outline-offset: 1px;
	}

	.result-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 7px;
		margin-top: 13px;
	}

	.copy-note {
		margin: 10px 0 0;
		padding: 8px 10px;
		border-left: 3px solid var(--teal);
		background: #fff;
		color: var(--muted);
		font-size: 12px;
		line-height: 1.6;
	}

	.result-block {
		margin-top: 28px;
		padding-top: 20px;
		border-top: 1px solid var(--ink);
	}

	.block-note {
		max-width: 680px;
		margin: 0 0 8px;
		color: var(--muted);
		font-size: 12.5px;
		line-height: 1.65;
	}

	.place-entry,
	.role-entry {
		padding: 13px 0 14px;
		border-bottom: 1px solid var(--line);
	}

	.place-head,
	.role-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 3px 14px;
		margin-bottom: 5px;
	}

	.place-head h3,
	.role-head h3 {
		margin: 0;
		font-family: var(--font-display);
		font-size: 21px;
		font-weight: 900;
		line-height: 1.05;
		letter-spacing: -0.015em;
	}

	.place-blurb,
	.role-entry p {
		max-width: 680px;
		margin: 0 0 5px;
		color: var(--muted);
		font-size: 13px;
		line-height: 1.66;
	}

	.place-chips {
		margin: 0 0 5px;
		color: var(--muted);
		font-size: 11.5px;
		font-weight: 600;
	}

	.place-why {
		max-width: 680px;
		margin: 0 0 6px;
		font-size: 12.5px;
		line-height: 1.6;
	}

	.place-why strong {
		color: var(--green);
	}

	.place-links {
		margin: 0;
		font-size: 12px;
	}

	.place-links span {
		margin: 0 4px;
		color: var(--line);
	}

	.role-short {
		font-weight: 600;
	}

	.role-entry .first-move {
		padding-top: 7px;
		margin-top: 8px;
		border-top: 1px dotted var(--line);
	}

	.first-move strong {
		color: var(--ink);
	}

	.steps-list {
		display: grid;
		gap: 0;
		margin: 8px 0 0;
		padding: 0;
		list-style: none;
		border-top: 1px solid var(--line);
	}

	.steps-list li {
		display: flex;
		gap: 12px;
		align-items: flex-start;
		padding: 11px 0;
		border-bottom: 1px solid var(--line);
	}

	.step-no {
		flex: 0 0 20px;
		padding-top: 1px;
		color: var(--green);
		font-size: 12px;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}

	.steps-list p {
		margin: 0;
		font-size: 13px;
		line-height: 1.65;
	}

	.footnote {
		margin-top: 24px;
		padding-top: 13px;
		border-top: 1px solid var(--line);
		color: var(--muted);
		font-size: 11.5px;
		line-height: 1.65;
	}

	@media print {
		:global(.notice-bar),
		:global(header.masthead),
		:global(footer.footer),
		.name-field,
		.result-actions,
		.copy-note,
		.footnote,
		.result-head .small-caps {
			display: none !important;
		}

		.page {
			padding: 0;
		}

		.result-block {
			break-inside: avoid;
		}

		.result-sheet {
			-webkit-print-color-adjust: exact;
			print-color-adjust: exact;
		}
	}
</style>
