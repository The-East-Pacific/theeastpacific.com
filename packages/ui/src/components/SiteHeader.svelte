<script lang="ts">
	export interface NavLink {
		href: string;
		label: string;
		external?: boolean;
	}

	let {
		name = 'TEP',
		label,
		links,
		active = '',
		ctaHref = 'https://discord.gg/m85JRj7aXE',
		ctaLabel = 'Join Discord'
	}: {
		name?: string;
		label: string;
		links: NavLink[];
		active?: string;
		ctaHref?: string;
		ctaLabel?: string;
	} = $props();

	let open = $state(false);
</script>

<header class="nav">
	<div class="nav-inner">
		<a class="brand" href="/" onclick={() => (open = false)}>
			<img class="logo" src="/logo.png" alt="TEP" />
			<span class="brand-text">
				<strong>{#if name.slice(0, 3).toLowerCase() === 'tep'}<span class="brand-tep">{name.slice(0, 3)}</span>{name.slice(3)}{:else}{name}{/if}</strong>
				<span>{label}</span>
			</span>
		</a>

		<nav class="nav-links" aria-label="Site">
			{#each links as link}
				<a
					href={link.href}
					target={link.external ? '_blank' : undefined}
					rel={link.external ? 'noopener' : undefined}
					aria-current={link.href === active ? 'page' : undefined}
				>
					{link.label}
				</a>
			{/each}
		</nav>

		<div class="nav-right">
			<a class="btn btn-yellow btn-sm hide-small" href={ctaHref}>{ctaLabel}</a>
			<button
				class="menu-btn"
				type="button"
				aria-label="Menu"
				aria-expanded={open}
				onclick={() => (open = !open)}
			>
				{open ? 'Close' : 'Menu'}
			</button>
		</div>
	</div>

	{#if open}
		<nav class="mobile-menu" aria-label="Site">
			{#each links as link}
				<a
					href={link.href}
					target={link.external ? '_blank' : undefined}
					rel={link.external ? 'noopener' : undefined}
					aria-current={link.href === active ? 'page' : undefined}
					onclick={() => (open = false)}
				>
					{link.label}
				</a>
			{/each}
			<a class="btn btn-yellow" href={ctaHref}>{ctaLabel}</a>
		</nav>
	{/if}
</header>

<style>
	.nav {
		border-bottom: 1px solid var(--line);
		background: rgba(242, 242, 240, 0.94);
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
		min-height: 64px;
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
		object-fit: contain;
		flex: none;
	}

	@media (min-width: 900px) {
		.logo {
			width: 40px;
			height: 40px;
		}
	}

	.brand-text {
		display: flex;
		flex-direction: column;
		line-height: 1.05;
		min-width: 0;
	}

	.brand-text strong {
		display: inline-flex;
		align-items: baseline;
		gap: 4px;
		font-family: var(--font-display);
		font-size: 18px;
		font-weight: 900;
		letter-spacing: -0.02em;
	}

	.brand-tep {
		font-family: var(--font-accent);
		font-size: 22px;
		font-weight: 400;
		line-height: 0.8;
		letter-spacing: -0.01em;
	}

	.brand-text > span {
		font-size: 11px;
		letter-spacing: 0.02em;
		font-weight: 700;
		color: var(--muted);
		white-space: nowrap;
	}

	.nav-links {
		display: none;
		align-items: center;
		gap: 20px;
		margin-left: auto;
	}

	@media (min-width: 800px) {
		.nav-links {
			display: flex;
		}
	}

	.nav-links a {
		padding: 8px 2px;
		font-size: 12.5px;
		font-weight: 600;
		color: var(--muted);
	}

	.nav-links a:hover {
		color: var(--ink);
	}

	.nav-right {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.menu-btn {
		display: grid;
		place-items: center;
		height: 36px;
		padding: 0 12px;
		border: 1px solid var(--line);
		border-radius: var(--radius-pill);
		background: #fff;
		font-size: 12px;
		font-weight: 600;
		color: var(--ink);
		cursor: pointer;
	}

	@media (min-width: 800px) {
		.menu-btn {
			display: none;
		}
	}

	.hide-small {
		display: none;
	}

	@media (min-width: 800px) {
		.hide-small {
			display: inline-flex;
		}
	}

	.mobile-menu {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 16px var(--gutter) 20px;
		border-bottom: 1px solid var(--line);
		background: var(--paper);
		box-shadow: 0 20px 40px -20px rgba(0, 0, 0, 0.2);
	}

	.mobile-menu a {
		padding: 11px 12px;
		border-radius: 10px;
		font-size: 14px;
		font-weight: 600;
	}

	.mobile-menu a:hover {
		background: var(--soft);
	}
</style>
