<script lang="ts">
	let { active = '' }: { active?: string } = $props();
	let open = $state(false);

	const links = [
		{ href: '/', label: 'Home' },
		{ href: '/passport', label: 'Passport' },
		{ href: '/snapshot', label: 'Urth Snapshot' },
		{ href: '/how-it-works', label: 'How it works' }
	];
</script>

<header class="nav">
	<div class="nav-inner">
		<a class="brand" href="/" onclick={() => (open = false)}>
			<img class="logo" src="/icons/urth-icon.png" alt="" />
			<span class="brand-text">
				<strong>Urth</strong>
				<span>A TEP community</span>
			</span>
		</a>

		<nav class="nav-links" aria-label="Urth tools">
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

		<div class="nav-right">
			<a class="btn btn-yellow btn-sm hide-small" href="https://atlas.urthmaps.com" target="_blank" rel="noopener">
				Urth Atlas ↗
			</a>
			<form method="POST" action="/__logout" class="hide-small">
				<button class="lock-btn" type="submit">Lock preview</button>
			</form>
			<button
				class="menu-btn"
				type="button"
				aria-label="Menu"
				aria-expanded={open}
				onclick={() => (open = !open)}
			>
				{open ? '×' : '☰'}
			</button>
		</div>
	</div>

	{#if open}
		<nav class="mobile-menu" aria-label="Urth tools">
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
			<a href="https://atlas.urthmaps.com" target="_blank" rel="noopener" onclick={() => (open = false)}>
				Urth Atlas ↗
			</a>
			<form method="POST" action="/__logout" onsubmit={() => (open = false)}>
				<button class="mobile-lock" type="submit">Lock preview</button>
			</form>
		</nav>
	{/if}
</header>

<style>
	.nav {
		position: sticky;
		top: 0;
		z-index: 50;
		border-bottom: 1px solid var(--line);
		background: rgba(252, 252, 248, 0.94);
		backdrop-filter: blur(12px);
		-webkit-backdrop-filter: blur(12px);
	}

	.nav-inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		width: 100%;
		max-width: var(--max);
		min-height: 62px;
		margin: 0 auto;
		padding: 0 var(--gutter);
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		min-width: 0;
	}

	.logo {
		width: 36px;
		height: 36px;
		border-radius: 50%;
		object-fit: cover;
	}

	.brand-text {
		display: flex;
		flex-direction: column;
		line-height: 1.05;
	}

	.brand-text strong {
		font-family: var(--font-accent);
		font-size: 24px;
		font-weight: 400;
		line-height: 0.85;
		letter-spacing: 0;
	}

	.brand-text span {
		font-size: 10.5px;
		font-weight: 700;
		letter-spacing: 0.04em;
		color: var(--muted);
	}

	.nav-links {
		display: none;
		align-items: center;
		gap: 4px;
	}

	@media (min-width: 840px) {
		.nav-links {
			display: flex;
		}
	}

	.nav-links a {
		padding: 8px 12px;
		border-radius: var(--radius-pill);
		font-size: 12.5px;
		font-weight: 600;
		color: var(--muted);
	}

	.nav-links a:hover {
		color: var(--ink);
		background: var(--soft);
	}

	.nav-links a.active {
		color: var(--ink);
		background: var(--soft);
		box-shadow: inset 0 -2px 0 var(--green);
	}

	.nav-right {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.lock-btn {
		padding: 7px 10px;
		border: 0;
		border-radius: var(--radius-pill);
		background: transparent;
		color: var(--muted);
		font-size: 11.5px;
		font-weight: 600;
		cursor: pointer;
	}

	.lock-btn:hover {
		background: var(--soft);
		color: var(--ink);
	}

	.hide-small {
		display: none;
	}

	@media (min-width: 840px) {
		.hide-small {
			display: inline-flex;
		}

		form.hide-small {
			display: block;
		}
	}

	.menu-btn {
		display: grid;
		place-items: center;
		width: 40px;
		height: 40px;
		border: 1px solid var(--line);
		border-radius: var(--radius-pill);
		background: white;
		font-size: 18px;
		line-height: 1;
		cursor: pointer;
	}

	@media (min-width: 840px) {
		.menu-btn {
			display: none;
		}
	}

	.mobile-menu {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 12px var(--gutter) 18px;
		border-top: 1px solid var(--line);
		background: var(--paper);
		box-shadow: 0 20px 40px -20px rgba(0, 0, 0, 0.2);
	}

	.mobile-menu a {
		padding: 11px 12px;
		border-radius: var(--radius-sm);
		font-size: 14px;
		font-weight: 600;
	}

	.mobile-menu a.active {
		background: var(--soft);
	}

	.mobile-menu form {
		margin: 4px 0 0;
	}

	.mobile-lock {
		width: 100%;
		padding: 11px 12px;
		border: 1px solid var(--line);
		border-radius: var(--radius-sm);
		background: white;
		color: var(--muted);
		font-size: 12px;
		font-weight: 600;
		text-align: left;
		cursor: pointer;
	}
</style>
