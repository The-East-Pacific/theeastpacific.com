<script lang="ts">
	import { discordUrl, globalLinks } from '../../../../../packages/ui/src/nav';

	let { active = '' }: { active?: string } = $props();
	let open = $state(false);

	const links = [
		{ href: '/', label: 'Home' },
		{ href: '/passport', label: 'Passport' },
		{ href: '/snapshot', label: 'Snapshot' },
		{ href: '/snapshot/review', label: 'Review' },
		{ href: '/how-it-works', label: 'How it works' }
	];
</script>

<header class="masthead">
	<div class="masthead-inner">
		<a class="brand" href="/" onclick={() => (open = false)}>
			<img class="brand-icon" src="/icons/urth-icon.png" alt="" />
			<span class="brand-text">
				<strong>Urth</strong>
				<span>A TEP community</span>
			</span>
		</a>

		<nav class="links" aria-label="TEP sites">
			{#each globalLinks as link}
				<a href={link.href} target="_blank" rel="noopener">{link.label}</a>
			{/each}
		</nav>

		<div class="tools">
			<a class="small-link" href="https://atlas.urthmaps.com" target="_blank" rel="noopener">Urth Atlas ↗</a>
			<form method="POST" action="/__logout">
				<button class="small-button" type="submit">Lock</button>
			</form>
			<a class="join-link" href={discordUrl}>Join Discord</a>
			<button
				class="menu-button"
				type="button"
				aria-label="Menu"
				aria-expanded={open}
				onclick={() => (open = !open)}
			>
				{open ? 'Close' : 'Menu'}
			</button>
		</div>
	</div>

	<div class="subnav-row">
		<nav class="subnav" aria-label="Urth tools">
			{#each links as link}
				<a
					class:active={link.href === active}
					href={link.href}
					aria-current={link.href === active ? 'page' : undefined}
				>
					{link.label}
				</a>
			{/each}
		</nav>
	</div>

	{#if open}
		<nav class="mobile-links" aria-label="Site">
			<span class="mobile-heading">TEP sites</span>
			{#each globalLinks as link}
				<a href={link.href} target="_blank" rel="noopener" onclick={() => (open = false)}>{link.label}</a>
			{/each}
			<span class="mobile-heading">Urth tools</span>
			{#each links as link}
				<a
					class:active={link.href === active}
					href={link.href}
					aria-current={link.href === active ? 'page' : undefined}
					onclick={() => (open = false)}
				>
					{link.label}
				</a>
			{/each}
			<a href="https://atlas.urthmaps.com" target="_blank" rel="noopener" onclick={() => (open = false)}>Urth Atlas ↗</a>
			<a href={discordUrl} onclick={() => (open = false)}>Join Discord</a>
			<form method="POST" action="/__logout" onsubmit={() => (open = false)}>
				<button class="mobile-lock" type="submit">Lock preview</button>
			</form>
		</nav>
	{/if}
</header>

<style>
	.masthead {
		border-bottom: 1px solid var(--line);
		background: var(--paper);
	}

	.masthead-inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 18px;
		width: 100%;
		max-width: 1060px;
		min-height: 58px;
		margin: 0 auto;
		padding: 0 var(--gutter);
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: 9px;
		flex: 0 0 auto;
	}

	.brand-icon {
		width: 28px;
		height: 28px;
		border-radius: 50%;
		object-fit: cover;
	}

	.brand-text {
		display: flex;
		flex-direction: column;
		line-height: 1;
	}

	.brand-text strong {
		font-family: var(--font-accent);
		font-size: 22px;
		font-weight: 400;
		line-height: 0.82;
	}

	.brand-text span {
		margin-top: 3px;
		color: var(--muted);
		font-size: 9px;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.links {
		display: none;
		align-items: center;
		gap: 18px;
		margin-left: 12px;
		margin-right: auto;
	}

	@media (min-width: 760px) {
		.links {
			display: flex;
		}
	}

	.links a {
		padding: 16px 0 14px;
		color: var(--muted);
		font-size: 12px;
		font-weight: 600;
	}

	.links a:hover {
		color: var(--ink);
	}

	.tools {
		display: flex;
		align-items: center;
		gap: 12px;
		flex: 0 0 auto;
	}

	.small-link,
	.small-button {
		display: none;
		color: var(--muted);
		font-size: 11.5px;
		font-weight: 600;
	}

	.small-button {
		padding: 0;
		border: 0;
		background: transparent;
		cursor: pointer;
	}

	.join-link {
		display: none;
		align-items: center;
		justify-content: center;
		min-height: 30px;
		padding: 0 12px;
		border-radius: 999px;
		background: var(--yellow);
		color: var(--ink);
		font-size: 11.5px;
		font-weight: 700;
	}

	@media (min-width: 760px) {
		.small-link,
		.small-button {
			display: inline;
		}

		.join-link {
			display: inline-flex;
		}

		.tools form {
			display: block;
		}
	}

	.small-link:hover,
	.small-button:hover {
		color: var(--ink);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.tools form {
		display: none;
		margin: 0;
	}

	.menu-button {
		padding: 5px 8px;
		border: 1px solid var(--line);
		background: transparent;
		color: var(--ink);
		font-size: 11px;
		font-weight: 700;
	}

	@media (min-width: 760px) {
		.menu-button {
			display: none;
		}
	}

	.subnav-row {
		display: none;
		border-top: 1px solid var(--line);
	}

	@media (min-width: 760px) {
		.subnav-row {
			display: block;
		}
	}

	.subnav {
		display: flex;
		align-items: center;
		gap: 20px;
		width: 100%;
		max-width: 1060px;
		margin: 0 auto;
		padding: 8px var(--gutter);
	}

	.subnav a {
		padding: 2px 0;
		border-bottom: 2px solid transparent;
		color: var(--muted);
		font-size: 12px;
		font-weight: 600;
	}

	.subnav a:hover {
		color: var(--ink);
	}

	.subnav a.active {
		border-bottom-color: var(--green);
		color: var(--ink);
	}

	.mobile-links {
		display: flex;
		flex-direction: column;
		border-top: 1px solid var(--line);
		background: var(--paper);
	}

	.mobile-heading {
		padding: 12px var(--gutter) 4px;
		color: var(--muted);
		font-size: 10px;
		font-weight: 700;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.mobile-links a {
		padding: 10px var(--gutter);
		border-bottom: 1px solid var(--line);
		font-size: 13px;
		font-weight: 600;
	}

	.mobile-links a.active {
		color: var(--green);
	}

	.mobile-links form {
		margin: 0;
	}

	.mobile-lock {
		width: 100%;
		padding: 10px var(--gutter);
		border: 0;
		border-bottom: 1px solid var(--line);
		background: transparent;
		color: var(--muted);
		font-size: 12px;
		text-align: left;
		cursor: pointer;
	}
</style>
