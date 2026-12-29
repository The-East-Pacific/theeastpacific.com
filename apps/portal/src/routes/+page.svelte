<script lang="ts">
	import SiteHeader from '../../../../packages/ui/src/components/SiteHeader.svelte';
	import SiteFooter from '../../../../packages/ui/src/components/SiteFooter.svelte';

	const links = [
		{ href: '/', label: 'Portal' },
		{ href: 'https://forum.theeastpacific.com', label: 'Forum', external: true },
		{ href: 'https://theeastpacific.com', label: 'News', external: true },
		{ href: 'https://chat.tep.one', label: 'ChatTEP', external: true }
	];
</script>

<svelte:head>
	<title>TEP - Community Portal</title>
	<meta name="description" content="The East Pacific community portal - forum, news, wiki, Ledger, ChatTEP and more." />
</svelte:head>

<SiteHeader label="Community Portal" {links} active="/" />

<main>
	<section class="tiles-wrap">
		<div class="container tiles">
			<a class="tile wide green" href="https://forum.theeastpacific.com">
				<div class="tile-top">
					<span class="tile-kicker">Community - Discourse</span>
					<span class="tile-arrow">↗</span>
				</div>
				<div class="tile-body">
					<h2>TEP Forum</h2>
					<p>
						The East Pacific government and Urth nation roleplay
					</p>
					<span class="tile-url">forum.theeastpacific.com</span>
				</div>
			</a>

			<a class="tile" href="https://theeastpacific.com">
				<div class="tile-top">
					<span class="tile-kicker">News</span>
					<span class="tile-arrow">↗</span>
				</div>
				<div class="tile-body">
					<h2>TheEastPacific.com</h2>
					<p>Announcements and stories from TEP, Urth and Valsora.</p>
					<span class="tile-url">theeastpacific.com</span>
				</div>
			</a>

			<div class="tile wide wiki">
				<div class="wiki-head">
					<span class="tile-kicker">TEPwiki Network</span>
				</div>
				<div class="wiki-split">
					<a class="wiki-half urth" href="https://tep.wiki">
						<span class="wiki-tag">Urth</span>
						<h2>TEPwiki</h2>
						<p>Urth's Encyclopedia</p>
						<span class="tile-url">tep.wiki ↗</span>
					</a>
					<a class="wiki-half valsora" href="https://valsora.tep.wiki">
						<span class="wiki-tag">Valsora</span>
						<h2>ValsoraWiki</h2>
						<p>Lore and records from the Valsora RMB roleplay.</p>
						<span class="tile-url">valsora.tep.wiki ↗</span>
					</a>
				</div>
			</div>

			<a class="tile dark" href="https://chat.tep.one">
				<div class="tile-top">
					<span class="tile-kicker">AI Assistant</span>
					<span class="tile-arrow">↗</span>
				</div>
				<div class="tile-body">
					<h2>ChatTEP</h2>
					<p>Community Assistant</p>
					<span class="tile-url">chat.tep.one</span>
				</div>
			</a>

			<a class="tile" href="https://tep.li">
				<div class="tile-top">
					<span class="tile-kicker">Shortlinks</span>
					<span class="tile-arrow">↗</span>
				</div>
				<div class="tile-body">
					<h2>TEP Links</h2>
					<p>Short, memorable links to the things people ask for most.</p>
					<span class="tile-url">tep.li</span>
				</div>
			</a>

			<a class="tile" href="https://ledger.theeastpacific.com">
				<div class="tile-top">
					<span class="tile-kicker">Archive</span>
					<span class="tile-arrow">↗</span>
				</div>
				<div class="tile-body">
					<h2>Ledger</h2>
					<p>Search the public archive of TEP Discord messages.</p>
					<span class="tile-url">ledger.theeastpacific.com</span>
				</div>
			</a>

			<a class="tile" href="https://discord.gg/m85JRj7aXE">
				<div class="tile-top">
					<span class="tile-kicker">Live chat</span>
					<span class="tile-arrow">↗</span>
				</div>
				<div class="tile-body">
					<h2>Discord</h2>
					<p>Daily chatter, events and roleplay.</p>
					<span class="tile-url">Join the server</span>
				</div>
			</a>
		</div>
	</section>

</main>

<SiteFooter />

<style>
	.hero {
		padding: 48px 0 28px;
	}

	@media (min-width: 900px) {
		.hero {
			padding: 64px 0 36px;
		}
	}

	.mark {
		width: 52px;
		height: 52px;
		object-fit: contain;
		margin-bottom: 14px;
	}

	.hero h1 {
		margin-top: 14px;
		font-size: clamp(44px, 12vw, 64px);
		line-height: 0.82;
		letter-spacing: -0.04em;
	}

	@media (min-width: 900px) {
		.hero h1 {
			font-size: clamp(64px, 7vw, 96px);
		}
	}

	.hero h1 span {
		color: var(--green);
	}

	.desc {
		max-width: 560px;
		margin-top: 18px;
		color: var(--muted);
		font-size: 14.5px;
		line-height: 1.65;
	}

	.tiles-wrap {
		padding: 28px 0 32px;
	}

	@media (min-width: 900px) {
		.tiles-wrap {
			padding-top: 40px;
		}
	}

	.tiles {
		display: grid;
		gap: 12px;
		grid-template-columns: 1fr;
	}

	@media (min-width: 700px) {
		.tiles {
			grid-template-columns: repeat(3, 1fr);
		}
		.wide {
			grid-column: span 2;
		}
	}

	.tile {
		display: flex;
		flex-direction: column;
		min-height: 210px;
		padding: 20px;
		border: 1px solid var(--line);
		border-radius: var(--radius-xl);
		background: white;
		transition:
			transform 0.18s ease,
			border-color 0.18s ease,
			box-shadow 0.18s ease;
	}

	@media (min-width: 900px) {
		.tile {
			min-height: 230px;
			padding: 24px;
		}
	}

	.tile:hover {
		transform: translateY(-2px);
		border-color: var(--ink);
		box-shadow: 0 14px 32px -22px rgba(0, 0, 0, 0.35);
	}

	.tile-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
	}

	.tile-kicker {
		font-size: 10px;
		letter-spacing: 0.15em;
		text-transform: uppercase;
		font-weight: 800;
		opacity: 0.55;
	}

	.tile-arrow {
		font-size: 18px;
		opacity: 0.55;
	}

	.tile-body {
		display: flex;
		flex-direction: column;
		flex: 1;
		margin-top: auto;
		padding-top: 28px;
	}

	.tile h2 {
		font-size: clamp(26px, 5vw, 36px);
		line-height: 0.95;
	}

	.wide h2 {
		font-size: clamp(32px, 6vw, 48px);
	}

	.tile p {
		margin-top: 8px;
		max-width: 46ch;
		color: var(--muted);
		font-size: 13px;
		line-height: 1.55;
	}

	.tile-url {
		margin-top: 16px;
		font-size: 11.5px;
		font-weight: 700;
		color: var(--green);
	}

	.green {
		border-color: var(--green);
		background: var(--green);
		color: white;
	}

	.green .tile-kicker,
	.green .tile-arrow,
	.green p {
		color: rgba(255, 255, 255, 0.76);
		opacity: 1;
	}

	.green .tile-url {
		color: var(--yellow);
	}

	.dark {
		border-color: var(--ink);
		background: var(--ink);
		color: var(--paper);
	}

	.dark .tile-kicker,
	.dark .tile-arrow,
	.dark p {
		color: rgba(255, 255, 255, 0.66);
		opacity: 1;
	}

	.dark .tile-url {
		color: var(--yellow);
	}

	.wiki {
		padding: 0;
		overflow: hidden;
	}

	.wiki:hover {
		transform: translateY(-2px);
	}

	.wiki-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		padding: 16px 20px;
		border-bottom: 1px solid var(--line);
	}

	.wiki-head .muted {
		font-size: 11px;
	}

	.wiki-split {
		display: grid;
		grid-template-columns: 1fr;
		flex: 1;
	}

	@media (min-width: 520px) {
		.wiki-split {
			grid-template-columns: 1fr 1fr;
		}
	}

	.wiki-half {
		display: flex;
		flex-direction: column;
		padding: 18px 20px 22px;
		transition: background 0.15s ease;
	}

	.wiki-half + .wiki-half {
		border-top: 1px solid var(--line);
	}

	@media (min-width: 520px) {
		.wiki-half + .wiki-half {
			border-top: 0;
			border-left: 1px solid var(--line);
		}
	}

	.wiki-half.urth {
		background: var(--green-soft, #e7f0e9);
	}

	.wiki-half.valsora {
		background: var(--yellow-soft, #fff8c9);
	}

	.wiki-half:hover {
		filter: brightness(0.97);
	}

	.wiki-tag {
		align-self: flex-start;
		padding: 3px 9px;
		border-radius: var(--radius-pill);
		background: white;
		font-size: 9px;
		font-weight: 800;
		letter-spacing: 0.12em;
		text-transform: uppercase;
	}

	.wiki-half h2 {
		margin-top: 12px;
		font-size: 26px;
	}

	.wiki-half p {
		flex: 1;
		margin-top: 6px;
		font-size: 12.5px;
	}

	.wiki-half.urth .tile-url {
		color: var(--green);
	}

	.wiki-half.valsora .tile-url {
		color: #6b5300;
	}

	.docs-strip {
		display: grid;
		gap: 24px;
	}

	@media (min-width: 900px) {
		.docs-strip {
			grid-template-columns: 1fr auto;
			align-items: end;
			gap: 48px;
		}
	}

	.docs-strip .lede {
		max-width: 58ch;
		margin-top: 14px;
	}

	.docs-links {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
</style>
