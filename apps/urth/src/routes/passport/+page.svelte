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
	title="Urth Passport — Find your place in Urth"
	description="A two-minute quiz that matches what you enjoy to places and roles in Urth. No signup, no nation required."
	url="https://urth.tep.one/passport"
	noindex={true}
/>

<div class="private-ribbon">
	<span class="dot"></span>
	<span>Private preview · Urth Passport runs entirely in your browser · nothing here is official canon</span>
</div>

<UrthHeader active="/passport" />

<main>
	{#if stage === 'intro'}
		<section class="passport-hero">
			<div class="container passport-hero-grid">
				<div class="hero-copy">
					<span class="urth-kicker">Urth Passport · For newcomers</span>
					<h1>Find your<br />corner of Urth.</h1>
					<p class="hero-lede">
						Five quick choices. We’ll point you to three places and three roles worth a look — whether
						you want to build a nation, join a story as a character, or just read for a while.
					</p>
					<div class="hero-actions">
						<button class="btn btn-yellow" type="button" onclick={startQuiz}>Start the two-minute quiz</button>
						<a class="btn btn-light" href="/snapshot">Browse the pilot Snapshot</a>
					</div>
					<p class="hero-small">
						No signup. No nation required. No writing. Your answers stay in this browser.
					</p>
				</div>

				<aside class="cover" aria-label="Urth Passport keepsake cover">
					<div class="cover-top">
						<span>World of Urth</span>
						<span>Keepsake</span>
					</div>
					<div class="cover-seal">
						<img src="/icons/urth-icon.png" alt="" />
					</div>
					<div class="cover-title">
						<span class="cover-urth">Urth</span>
						<span class="cover-passport">Passport</span>
					</div>
					<p class="cover-line">Explore first.<br />Choose later.</p>
					<div class="cover-foot">
						<span>No stamps needed</span>
						<span>Not an official document</span>
					</div>
				</aside>
			</div>
		</section>

		<section class="section intro-info">
			<div class="container">
				<span class="urth-kicker">What you get</span>
				<h2 class="section-title">A starting point, not a test.</h2>
				<div class="info-grid">
					<article>
						<span class="info-num">01</span>
						<h3>Five quick choices</h3>
						<p>What draws you in, where you feel at home, the pace you want, a role that sounds like you, and how you want to arrive.</p>
					</article>
					<article>
						<span class="info-num">02</span>
						<h3>Three places, three roles</h3>
						<p>Matches from TEPwiki’s public pages, with a plain reason for each and links to the source page. Not a ranking of nations.</p>
					</article>
					<article>
						<span class="info-num">03</span>
						<h3>No commitment</h3>
						<p>Nothing is sent to a server or saved to an account. Take the result, read the pages, or close the tab — all are fine.</p>
					</article>
				</div>
				<p class="intro-note">
					<strong>Not everyone wants to own a nation.</strong> The Passport deliberately includes
					roles like traveller, merchant, reporter, scholar and artist. If you only want to read first,
					choose that — it is a real answer.
				</p>
			</div>
		</section>

		<section class="closing">
			<div class="container closing-inner">
				<div>
					<span class="urth-kicker">Ready?</span>
					<h2 class="section-title">Two minutes. No wrong answers.</h2>
					<p class="section-lede">
						Your result is a set of links and starting ideas, not a label. You can retake the quiz
						any time.
					</p>
				</div>
				<div class="closing-actions">
					<button class="btn btn-yellow" type="button" onclick={startQuiz}>Take the Urth Passport</button>
					<a class="btn btn-light" href="/how-it-works">How the tools work</a>
				</div>
			</div>
		</section>
	{:else if stage === 'quiz'}
		<section class="quiz-section">
			<div class="container quiz-wrap">
				<div class="quiz-top">
					<button class="back-btn" type="button" onclick={goBack}>← Back</button>
					<span class="quiz-count">Question {stepIndex + 1} of {total}</span>
				</div>
				<div
					class="progress"
					role="progressbar"
					aria-label="Quiz progress"
					aria-valuemin="0"
					aria-valuemax="100"
					aria-valuenow={progress}
				>
					<div class="progress-fill" style={`width: ${progress}%`}></div>
				</div>

				<div class="question-card">
					<span class="urth-kicker">{QUESTION_KICKERS[currentQuestion.id]}</span>
					<h1>{currentQuestion.prompt}</h1>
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
								<span class="option-arrow" aria-hidden="true">→</span>
							</button>
						{/each}
					</div>
				</div>

				<p class="quiz-privacy">
					Nothing here is sent to a server, logged by us, or saved to an account. Your answers live
					only in this browser tab.
				</p>
			</div>
		</section>
	{:else if result}
		<section class="result-section">
			<div class="container">
				<div class="result-top">
					<div>
						<span class="urth-kicker">Your Urth Passport</span>
						<h1>You’re on the map.</h1>
						<p class="result-lede">
							Here are three places worth reading first and three ways to step in. Nothing here
							obligates you to join, claim, or write anything.
						</p>
						{#if startedFromLink}
							<p class="linked-note">Loaded from a shared result. Take the quiz again to change your answers.</p>
						{/if}
					</div>
					<div class="name-row">
						<label for="passport-name">Name on passport <span>optional</span></label>
						<input
							id="passport-name"
							type="text"
							maxlength="28"
							placeholder="Traveller"
							bind:value={travellerName}
						/>
						<small>Stays in this browser; never added to shared links.</small>
					</div>
				</div>

				<div class="passport-card" aria-label="Urth Passport result">
					<div class="pc-top">
						<span>Urth · A TEP community</span>
						<span>Keepsake · not an official document</span>
					</div>
					<div class="pc-main">
						<div class="pc-seal">
							<img src="/icons/urth-icon.png" alt="" />
						</div>
						<div class="pc-title">
							<span class="pc-urth">Urth</span>
							<span class="pc-passport">Passport</span>
						</div>
						<div class="pc-holder">
							<span>Holder</span>
							<strong>{nameDisplay}</strong>
						</div>
					</div>
					<div class="pc-bottom">
						<div>
							<span>Top match</span>
							<strong>{result.places[0].place.name}</strong>
						</div>
						<div>
							<span>Starter role</span>
							<strong>{result.roles[0].role.name}</strong>
						</div>
						<div>
							<span>Arrival</span>
							<strong>{result.answers.arrival === 'found' ? 'Founder' : result.answers.arrival === 'join' ? 'Join a nation' : result.answers.arrival === 'character' ? 'Character' : 'Explore'}</strong>
						</div>
					</div>
					<div class="pc-stamp" aria-hidden="true">URTH<br />TEP</div>
				</div>

				<div class="result-actions">
					<button class="btn btn-yellow" type="button" onclick={copyResult}>
						{copied ? 'Copied!' : 'Copy result & link'}
					</button>
					<button class="btn btn-light" type="button" onclick={printResult}>Print / save PDF</button>
					<button class="btn btn-light" type="button" onclick={goBack}>Change answers</button>
					<button class="btn btn-light" type="button" onclick={retake}>Start over</button>
				</div>
				{#if copied}
					<p class="copy-note" role="status">
						Copied. The link contains only your quiz choices — not your name. It still needs the
						private preview password while the site is gated.
					</p>
				{/if}
				{#if copyFailed}
					<p class="copy-note error-note" role="alert">
						Your browser blocked clipboard access. You can still print or save this page as a PDF.
					</p>
				{/if}

				<section class="result-block">
					<div class="block-head">
						<span class="urth-kicker">Places to look at</span>
						<h2>Three places that fit.</h2>
						<p>
							Matched from your choices, not from a ranking. Every blurb below comes from the linked
							public TEPwiki page.
						</p>
					</div>
					<div class="match-grid">
						{#each result.places as match, index (match.place.id)}
							<article class="match-card" class:top-match={index === 0}>
								<div class="match-top">
									<span class="match-label">{match.label}</span>
									<span class="match-kind">{match.place.kindLabel}</span>
								</div>
								<h3>{match.place.name}</h3>
								<p class="match-blurb">{match.place.blurb}</p>
								<div class="chips">
									{#each match.place.chips as chip}
										<span>{chip}</span>
									{/each}
								</div>
								{#if match.reasons.length}
									<p class="match-why">
										<strong>Why it fits:</strong> {match.reasons.join('; ')}.
									</p>
								{/if}
								<div class="match-links">
									<a class="urth-link" href={match.place.wikiUrl} target="_blank" rel="noopener">
										Read on TEPwiki ↗
									</a>
									<a class="urth-link" href="https://atlas.urthmaps.com/" target="_blank" rel="noopener">
										Find on Urth Atlas ↗
									</a>
								</div>
							</article>
						{/each}
					</div>
				</section>

				<section class="result-block">
					<div class="block-head">
						<span class="urth-kicker">Ways to step in</span>
						<h2>Three roles to try.</h2>
						<p>Starting points, not rules. Ask a nation’s players what they need before settling on one.</p>
					</div>
					<div class="role-grid">
						{#each result.roles as suggestion (suggestion.role.id)}
							<article class="role-card" class:primary-role={suggestion.primary}>
								<div class="role-top">
									<span class="role-note">{suggestion.primary ? 'Your pick' : suggestion.note}</span>
									<span class="role-short">{suggestion.role.short}</span>
								</div>
								<h3>{suggestion.role.name}</h3>
								<p>{suggestion.role.description}</p>
								<p class="first-move"><strong>First move:</strong> {suggestion.role.firstMove}</p>
							</article>
						{/each}
					</div>
				</section>

				<section class="result-block">
					<div class="block-head">
						<span class="urth-kicker">Before you introduce yourself</span>
						<h2>Your first steps.</h2>
					</div>
					<ol class="steps-list">
						{#each result.steps as step, index}
							<li>
								<span class="step-no" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
								<p>
									{step.text}
									{#if step.href}
										<a class="urth-link" href={step.href} target="_blank" rel="noopener">
											{step.linkLabel} ↗
										</a>
									{/if}
								</p>
							</li>
						{/each}
					</ol>
				</section>

				<p class="result-footnote">
					Urth Passport is a keepsake and orientation tool, not an official document, map claim, or
					canon ruling. Nation and region descriptions come from public TEPwiki pages, linked above.
					The pilot runs entirely in your browser and calls no AI model or external API.
				</p>
			</div>
		</section>
	{/if}
</main>

<SiteFooter />

<style>
	.passport-hero {
		padding: 46px 0 44px;
		background:
			radial-gradient(820px 380px at 92% 4%, rgba(245, 228, 35, 0.24), transparent 65%),
			radial-gradient(680px 340px at 4% 92%, rgba(110, 167, 161, 0.18), transparent 70%),
			var(--paper);
		overflow: hidden;
	}

	@media (min-width: 900px) {
		.passport-hero {
			padding: 74px 0 68px;
		}
	}

	.passport-hero-grid {
		display: grid;
		gap: 34px;
		align-items: center;
	}

	@media (min-width: 960px) {
		.passport-hero-grid {
			grid-template-columns: 1.15fr 0.85fr;
			gap: 56px;
		}
	}

	h1 {
		margin: 14px 0 16px;
		font-family: var(--font-display);
		font-size: clamp(52px, 12vw, 92px);
		font-weight: 900;
		line-height: 0.85;
		letter-spacing: -0.045em;
	}

	.hero-lede {
		max-width: 580px;
		color: var(--muted);
		font-size: 15.5px;
		line-height: 1.7;
	}

	.hero-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 9px;
		margin: 24px 0 14px;
	}

	.hero-small {
		color: var(--muted);
		font-size: 12px;
		line-height: 1.6;
	}

	.cover {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 430px;
		padding: 22px 22px 20px;
		border-radius: var(--radius-xl);
		background:
			linear-gradient(150deg, rgba(245, 228, 35, 0.16), transparent 48%),
			var(--green);
		color: var(--paper);
		box-shadow: 0 28px 64px -34px rgba(40, 31, 36, 0.6);
		overflow: hidden;
	}

	.cover::after {
		content: '';
		position: absolute;
		right: -80px;
		bottom: -90px;
		width: 260px;
		height: 260px;
		border-radius: 50%;
		border: 34px solid rgba(110, 167, 161, 0.3);
		pointer-events: none;
	}

	.cover-top,
	.cover-foot {
		position: relative;
		z-index: 1;
		display: flex;
		justify-content: space-between;
		gap: 10px;
		flex-wrap: wrap;
		font-size: 9.5px;
		font-weight: 800;
		letter-spacing: 0.13em;
		text-transform: uppercase;
		color: rgba(242, 242, 240, 0.72);
	}

	.cover-seal {
		position: relative;
		z-index: 1;
		margin: 30px 0 18px;
		width: 64px;
		height: 64px;
		border-radius: 50%;
		overflow: hidden;
		border: 2px solid rgba(242, 242, 240, 0.35);
	}

	.cover-seal img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.cover-title {
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
		gap: 0;
	}

	.cover-urth {
		font-family: var(--font-accent);
		font-size: clamp(54px, 10vw, 84px);
		font-weight: 400;
		line-height: 0.82;
	}

	.cover-passport {
		font-family: var(--font-display);
		font-size: clamp(34px, 6vw, 48px);
		font-weight: 900;
		line-height: 0.9;
		letter-spacing: -0.03em;
		color: var(--yellow);
	}

	.cover-line {
		position: relative;
		z-index: 1;
		margin: 16px 0 24px;
		font-size: 13px;
		line-height: 1.5;
		color: rgba(242, 242, 240, 0.8);
	}

	.cover-foot {
		position: relative;
		z-index: 1;
		margin-top: auto;
		padding-top: 14px;
		border-top: 1px solid rgba(242, 242, 240, 0.18);
		font-size: 8.5px;
		letter-spacing: 0.1em;
		color: rgba(242, 242, 240, 0.56);
	}

	.section-title {
		margin: 10px 0 10px;
		font-family: var(--font-display);
		font-size: clamp(32px, 6vw, 50px);
		font-weight: 900;
		line-height: 0.94;
		letter-spacing: -0.035em;
	}

	.info-grid {
		display: grid;
		gap: 12px;
		margin-top: 24px;
	}

	@media (min-width: 860px) {
		.info-grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	.info-grid article {
		padding: 20px;
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		background: #fff;
	}

	.info-num {
		font-family: var(--font-accent);
		font-size: 26px;
		line-height: 0.85;
		color: var(--green);
	}

	.info-grid h3 {
		margin: 12px 0 6px;
		font-family: var(--font-display);
		font-size: 23px;
		font-weight: 900;
		letter-spacing: -0.02em;
	}

	.info-grid p {
		color: var(--muted);
		font-size: 12.5px;
		line-height: 1.65;
	}

	.intro-note {
		max-width: 780px;
		margin: 22px 0 0;
		padding: 13px 15px;
		border-left: 4px solid var(--teal);
		border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
		background: var(--paper);
		color: var(--muted);
		font-size: 12.5px;
		line-height: 1.65;
	}

	.intro-note strong {
		color: var(--ink);
	}

	.closing {
		padding: 48px 0 56px;
		background:
			radial-gradient(650px 300px at 90% 50%, rgba(245, 228, 35, 0.28), transparent 70%),
			var(--green);
		color: var(--paper);
	}

	@media (min-width: 900px) {
		.closing {
			padding: 62px 0 70px;
		}
	}

	.closing :global(.urth-kicker) {
		color: var(--yellow);
	}

	.closing .section-title {
		color: var(--paper);
	}

	.closing .section-lede {
		max-width: 660px;
		color: rgba(242, 242, 240, 0.82);
		font-size: 14px;
		line-height: 1.7;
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

	/* Quiz */
	.quiz-section {
		min-height: 64vh;
		padding: 34px 0 56px;
		background:
			radial-gradient(760px 340px at 92% 2%, rgba(245, 228, 35, 0.2), transparent 65%),
			var(--paper);
	}

	@media (min-width: 900px) {
		.quiz-section {
			padding: 48px 0 72px;
		}
	}

	.quiz-wrap {
		max-width: 840px;
	}

	.quiz-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 12px;
	}

	.back-btn {
		padding: 6px 2px;
		border: 0;
		background: transparent;
		color: var(--green);
		font-size: 12.5px;
		font-weight: 700;
		cursor: pointer;
	}

	.back-btn:hover {
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.quiz-count {
		color: var(--muted);
		font-size: 11px;
		font-weight: 800;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.progress {
		height: 7px;
		margin-bottom: 22px;
		border-radius: 99px;
		background: var(--soft);
		overflow: hidden;
	}

	.progress-fill {
		height: 100%;
		border-radius: 99px;
		background: var(--green);
		transition: width 180ms ease;
	}

	.question-card {
		padding: 26px 22px 22px;
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		background: #fff;
		box-shadow: 0 22px 60px -42px rgba(40, 31, 36, 0.35);
	}

	@media (min-width: 700px) {
		.question-card {
			padding: 36px 36px 32px;
		}
	}

	.question-card h1 {
		margin: 12px 0 8px;
		font-size: clamp(32px, 6vw, 50px);
		line-height: 0.94;
		letter-spacing: -0.035em;
	}

	.question-helper {
		max-width: 600px;
		margin: 0 0 22px;
		color: var(--muted);
		font-size: 13px;
		line-height: 1.65;
	}

	.options {
		display: grid;
		gap: 9px;
	}

	.option {
		display: flex;
		align-items: center;
		gap: 12px;
		width: 100%;
		padding: 12px 14px;
		border: 1px solid var(--line);
		border-radius: var(--radius);
		background: #fff;
		color: var(--ink);
		text-align: left;
		cursor: pointer;
		transition:
			border-color 140ms ease,
			background 140ms ease,
			transform 140ms ease;
	}

	.option:hover {
		border-color: var(--green);
		background: var(--paper);
	}

	.option:active {
		transform: translateY(1px);
	}

	.option.selected {
		border-color: var(--green);
		background: var(--green);
		color: var(--paper);
	}

	.option-letter {
		display: grid;
		place-items: center;
		flex: 0 0 auto;
		width: 30px;
		height: 30px;
		border: 1px solid currentColor;
		border-radius: 50%;
		font-family: var(--font-display);
		font-size: 12px;
		font-weight: 900;
	}

	.option.selected .option-letter {
		background: var(--yellow);
		border-color: var(--yellow);
		color: var(--ink);
	}

	.option-copy {
		display: flex;
		flex-direction: column;
		gap: 2px;
		flex: 1;
		min-width: 0;
	}

	.option-copy strong {
		font-size: 14px;
		font-weight: 600;
		line-height: 1.4;
	}

	.option-copy span {
		color: var(--muted);
		font-size: 12px;
		line-height: 1.5;
	}

	.option.selected .option-copy span {
		color: rgba(242, 242, 240, 0.8);
	}

	.option-arrow {
		flex: 0 0 auto;
		font-size: 17px;
		color: var(--muted);
	}

	.option.selected .option-arrow {
		color: var(--yellow);
	}

	.quiz-privacy {
		margin: 16px auto 0;
		max-width: 620px;
		color: var(--muted);
		font-size: 11.5px;
		line-height: 1.6;
		text-align: center;
	}

	/* Results */
	.result-section {
		padding: 36px 0 54px;
		background:
			radial-gradient(820px 360px at 92% 0%, rgba(245, 228, 35, 0.2), transparent 65%),
			var(--paper);
	}

	@media (min-width: 900px) {
		.result-section {
			padding: 52px 0 72px;
		}
	}

	.result-top {
		display: grid;
		gap: 20px;
		margin-bottom: 22px;
	}

	@media (min-width: 860px) {
		.result-top {
			grid-template-columns: 1fr auto;
			align-items: end;
			gap: 36px;
		}
	}

	.result-top h1 {
		margin: 10px 0 8px;
		font-size: clamp(42px, 8vw, 66px);
		line-height: 0.88;
	}

	.result-lede {
		max-width: 620px;
		color: var(--muted);
		font-size: 14px;
		line-height: 1.7;
	}

	.linked-note {
		margin: 10px 0 0;
		color: var(--green);
		font-size: 12px;
		font-weight: 600;
	}

	.name-row {
		display: flex;
		flex-direction: column;
		gap: 5px;
		min-width: 240px;
	}

	.name-row label {
		color: var(--muted);
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.name-row label span {
		color: var(--muted);
		font-weight: 500;
		letter-spacing: 0.02em;
		text-transform: none;
	}

	.name-row input {
		width: 100%;
		height: 42px;
		padding: 0 12px;
		border: 1px solid var(--line);
		border-radius: 10px;
		background: #fff;
		color: var(--ink);
		font: inherit;
		font-size: 14px;
	}

	.name-row input:focus {
		outline: 2px solid var(--green);
		outline-offset: 2px;
	}

	.name-row small {
		color: var(--muted);
		font-size: 10.5px;
		line-height: 1.45;
	}

	.passport-card {
		position: relative;
		padding: 20px 22px 20px;
		border-radius: var(--radius-xl);
		background:
			linear-gradient(135deg, rgba(245, 228, 35, 0.16), transparent 45%),
			var(--green);
		color: var(--paper);
		box-shadow: 0 26px 60px -34px rgba(40, 31, 36, 0.55);
		overflow: hidden;
	}

	.passport-card::after {
		content: '';
		position: absolute;
		right: -72px;
		top: -72px;
		width: 210px;
		height: 210px;
		border-radius: 50%;
		border: 28px solid rgba(110, 167, 161, 0.32);
		pointer-events: none;
	}

	.pc-top {
		position: relative;
		z-index: 1;
		display: flex;
		justify-content: space-between;
		gap: 10px;
		flex-wrap: wrap;
		font-size: 9px;
		font-weight: 800;
		letter-spacing: 0.13em;
		text-transform: uppercase;
		color: rgba(242, 242, 240, 0.7);
	}

	.pc-main {
		position: relative;
		z-index: 1;
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 12px 16px;
		align-items: center;
		margin: 26px 0 22px;
	}

	@media (min-width: 700px) {
		.pc-main {
			grid-template-columns: auto auto 1fr;
			align-items: end;
			gap: 22px;
		}
	}

	.pc-seal {
		width: 54px;
		height: 54px;
		border-radius: 50%;
		overflow: hidden;
		border: 2px solid rgba(242, 242, 240, 0.35);
	}

	.pc-seal img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.pc-title {
		display: flex;
		flex-direction: column;
	}

	.pc-urth {
		font-family: var(--font-accent);
		font-size: clamp(46px, 9vw, 70px);
		line-height: 0.8;
	}

	.pc-passport {
		font-family: var(--font-display);
		font-size: clamp(26px, 5vw, 38px);
		font-weight: 900;
		line-height: 0.9;
		letter-spacing: -0.03em;
		color: var(--yellow);
	}

	.pc-holder {
		grid-column: 1 / -1;
		display: flex;
		flex-direction: column;
		gap: 1px;
		padding-top: 10px;
		border-top: 1px dashed rgba(242, 242, 240, 0.3);
	}

	@media (min-width: 700px) {
		.pc-holder {
			grid-column: auto;
			border-top: 0;
			padding-top: 0;
			padding-left: 18px;
			border-left: 1px dashed rgba(242, 242, 240, 0.3);
		}
	}

	.pc-holder span,
	.pc-bottom span {
		font-size: 9px;
		font-weight: 800;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: rgba(242, 242, 240, 0.62);
	}

	.pc-holder strong {
		font-family: var(--font-display);
		font-size: clamp(24px, 5vw, 34px);
		font-weight: 900;
		line-height: 1;
		overflow-wrap: anywhere;
	}

	.pc-bottom {
		position: relative;
		z-index: 1;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 12px 18px;
		padding-top: 14px;
		border-top: 1px solid rgba(242, 242, 240, 0.2);
	}

	@media (min-width: 700px) {
		.pc-bottom {
			grid-template-columns: 1.1fr 1.3fr 0.7fr;
			padding-right: 80px;
		}
	}

	.pc-bottom div {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.pc-bottom strong {
		font-size: 12.5px;
		font-weight: 600;
		line-height: 1.4;
	}

	.pc-stamp {
		display: none;
	}

	@media (min-width: 700px) {
		.pc-stamp {
			position: absolute;
			right: 26px;
			bottom: 24px;
			display: grid;
			place-items: center;
			width: 66px;
			height: 66px;
			border: 2px solid rgba(245, 228, 35, 0.75);
			border-radius: 50%;
			color: rgba(245, 228, 35, 0.85);
			font-family: var(--font-display);
			font-size: 11px;
			font-weight: 900;
			letter-spacing: 0.08em;
			line-height: 1.1;
			text-align: center;
			transform: rotate(-11deg);
		}
	}

	.result-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 16px;
	}

	.copy-note {
		margin: 10px 0 0;
		padding: 10px 12px;
		border-left: 4px solid var(--teal);
		border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
		background: #fff;
		color: var(--muted);
		font-size: 12px;
		line-height: 1.6;
	}

	.copy-note.error-note {
		border-left-color: var(--yellow);
	}

	.result-block {
		margin-top: 34px;
	}

	.block-head h2 {
		margin: 9px 0 6px;
		font-family: var(--font-display);
		font-size: clamp(28px, 5vw, 42px);
		font-weight: 900;
		line-height: 0.94;
		letter-spacing: -0.03em;
	}

	.block-head p {
		max-width: 700px;
		color: var(--muted);
		font-size: 13px;
		line-height: 1.65;
	}

	.match-grid {
		display: grid;
		gap: 12px;
		margin-top: 16px;
	}

	@media (min-width: 900px) {
		.match-grid {
			grid-template-columns: 1.15fr 1fr 1fr;
			align-items: stretch;
		}
	}

	.match-card {
		display: flex;
		flex-direction: column;
		padding: 18px;
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		background: #fff;
	}

	.match-card.top-match {
		border-color: var(--green);
		box-shadow: inset 0 4px 0 var(--green);
	}

	.match-top {
		display: flex;
		justify-content: space-between;
		gap: 8px;
		align-items: center;
		margin-bottom: 12px;
	}

	.match-label {
		padding: 3px 8px;
		border-radius: var(--radius-pill);
		background: var(--soft);
		color: var(--muted);
		font-size: 9px;
		font-weight: 800;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.top-match .match-label {
		background: var(--green);
		color: var(--paper);
	}

	.match-kind {
		color: var(--muted);
		font-size: 9.5px;
		font-weight: 800;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.match-card h3 {
		margin: 0 0 8px;
		font-family: var(--font-display);
		font-size: clamp(26px, 4vw, 32px);
		font-weight: 900;
		line-height: 0.95;
		letter-spacing: -0.025em;
	}

	.match-blurb {
		margin-bottom: 12px;
		color: var(--muted);
		font-size: 12.5px;
		line-height: 1.65;
	}

	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 5px;
		margin-bottom: 12px;
	}

	.chips span {
		padding: 3px 7px;
		border-radius: 5px;
		background: var(--paper);
		color: var(--muted);
		font-size: 10px;
		font-weight: 600;
	}

	.match-why {
		margin: 0 0 12px;
		font-size: 12px;
		line-height: 1.6;
	}

	.match-why strong {
		color: var(--green);
	}

	.match-links {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 14px;
		margin-top: auto;
		padding-top: 11px;
		border-top: 1px dashed var(--line);
		font-size: 12px;
	}

	.role-grid {
		display: grid;
		gap: 12px;
		margin-top: 16px;
	}

	@media (min-width: 900px) {
		.role-grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	.role-card {
		padding: 18px;
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		background: #fff;
	}

	.role-card.primary-role {
		border-color: var(--green);
		box-shadow: inset 0 4px 0 var(--green);
	}

	.role-top {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 6px;
		align-items: center;
		margin-bottom: 12px;
	}

	.role-note {
		padding: 3px 8px;
		border-radius: var(--radius-pill);
		background: var(--yellow);
		color: var(--ink);
		font-size: 9px;
		font-weight: 800;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.role-card:not(.primary-role) .role-note {
		background: var(--soft);
		color: var(--muted);
	}

	.role-short {
		color: var(--muted);
		font-size: 11px;
		font-weight: 600;
	}

	.role-card h3 {
		margin: 0 0 8px;
		font-family: var(--font-display);
		font-size: clamp(24px, 3.6vw, 29px);
		font-weight: 900;
		line-height: 0.95;
		letter-spacing: -0.025em;
	}

	.role-card p {
		color: var(--muted);
		font-size: 12.5px;
		line-height: 1.65;
	}

	.first-move {
		margin-top: 12px;
		padding-top: 11px;
		border-top: 1px dashed var(--line);
	}

	.first-move strong {
		color: var(--ink);
	}

	.steps-list {
		display: grid;
		gap: 10px;
		margin: 16px 0 0;
		padding: 0;
		list-style: none;
	}

	.steps-list li {
		display: flex;
		gap: 14px;
		align-items: flex-start;
		padding: 14px 16px;
		border: 1px solid var(--line);
		border-radius: var(--radius);
		background: #fff;
	}

	.step-no {
		flex: 0 0 auto;
		font-family: var(--font-accent);
		font-size: 19px;
		line-height: 1;
		color: var(--green);
	}

	.steps-list p {
		font-size: 13px;
		line-height: 1.68;
	}

	.result-footnote {
		margin-top: 26px;
		padding-top: 14px;
		border-top: 1px solid var(--line);
		color: var(--muted);
		font-size: 11.5px;
		line-height: 1.65;
	}

	@media print {
		:global(.private-ribbon),
		:global(header.nav),
		:global(footer.footer),
		.name-row,
		.result-actions,
		.copy-note,
		.result-top .urth-kicker,
		.result-footnote {
			display: none !important;
		}

		.result-section {
			padding: 0;
			background: #fff;
		}

		.passport-card,
		.match-card,
		.role-card {
			-webkit-print-color-adjust: exact;
			print-color-adjust: exact;
			break-inside: avoid;
		}

		.result-block {
			break-inside: avoid;
		}
	}
</style>
