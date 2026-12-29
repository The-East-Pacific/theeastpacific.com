<footer class="footer">
	<div class="container">
		<div class="footer-top">
			<div class="footer-brand">
				<div class="wordmark">TEP</div>
				<p>
					One community. Three roleplays. The East Pacific, Urth and Valsora, built
					together by the people who write, govern and play in them.
				</p>
				<a class="btn btn-yellow" href="https://discord.gg/m85JRj7aXE">Join the Discord</a>
			</div>

			<div class="footer-cols">
				<div>
					<span class="eyebrow">Sites</span>
					<a href="https://tep.one">TEP Hub</a>
					<a href="https://theeastpacific.com">News</a>
					<a href="https://ledger.theeastpacific.com">Ledger</a>
					<a href="https://tep.li">Shortlinks</a>
				</div>
				<div>
					<span class="eyebrow">Community</span>
					<a href="https://forum.theeastpacific.com">Forum</a>
					<a href="https://discord.gg/m85JRj7aXE">Discord</a>
					<a href="https://chat.tep.one">ChatTEP</a>
					<a href="https://www.nationstates.net/region/the_east_pacific">NationStates</a>
				</div>
				<div>
					<span class="eyebrow">About</span>
					<span class="footnote">The East Pacific</span>
					<span class="footnote">Founded 2003</span>
					<a href="https://tep.network">Tep Network</a>
					<span class="footnote">Nonprofit managing TEP infrastructure</span>
					<a href="https://tep.one/brand">Brand guide</a>
					<a href="https://theeastpacific.com/about">About TheEastPacific.com</a>
				</div>
			</div>
		</div>

		<div class="footer-bottom">
			<span>© 2026 The East Pacific and Tep Network.</span>
			<span>Built with SvelteKit.</span>
		</div>
	</div>
</footer>

<style>
	.footer {
		padding: 48px 0 32px;
		background: var(--ink);
		color: var(--paper);
	}

	@media (min-width: 900px) {
		.footer {
			padding: 80px 0 48px;
		}
	}

	.footer-top {
		display: grid;
		gap: 32px;
	}

	@media (min-width: 900px) {
		.footer-top {
			grid-template-columns: 1.2fr 0.8fr;
			gap: 40px;
			align-items: end;
		}
	}

	.footer-brand {
		max-width: 420px;
	}

	.wordmark {
		font-family: var(--font-accent);
		font-size: clamp(56px, 16vw, 120px);
		line-height: 0.8;
		letter-spacing: -0.02em;
	}

	.footer-brand p {
		margin: 18px 0 20px;
		font-size: 13px;
		line-height: 1.7;
		opacity: 0.65;
	}

	.footer-cols {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 20px;
	}

	.footer-cols > div {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.eyebrow {
		opacity: 0.4;
		margin-bottom: 4px;
	}

	.footer-cols a,
	.footnote {
		font-size: 13px;
		opacity: 0.75;
	}

	.footer-cols a:hover {
		opacity: 1;
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.footer-bottom {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 10px;
		margin-top: 40px;
		padding-top: 20px;
		border-top: 1px solid rgba(255, 255, 255, 0.12);
		font-size: 11px;
		opacity: 0.45;
	}

	@media (max-width: 700px) {
		.footer-cols {
			grid-template-columns: 1fr 1fr;
		}
	}
</style>
