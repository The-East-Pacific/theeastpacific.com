<script lang="ts">
	import { page } from '$app/state';

	const links = [
		{ href: '/tools', label: 'Tools index' },
		{ href: '/tools/passport', label: 'Passport' },
		{ href: '/tools/characters', label: 'Characters' },
		{ href: '/tools/snapshot', label: 'Snapshot' },
		{ href: '/tools/snapshot/check', label: 'Check' },
		{ href: '/tools/founding-office', label: 'Founding Office' },
		{ href: '/tools/neighbors', label: 'Neighbors' },
		{ href: '/tools/chronicle', label: 'Chronicle' },
		{ href: '/tools/conlang-forge', label: 'Conlang Forge' },
		{ href: '/tools/how-it-works', label: 'How it works' }
	];

	const path = $derived(page.url.pathname.replace(/\/+$/, '') || '/');
</script>

<div class="tools-subnav-row">
	<nav class="wrap tools-subnav" aria-label="Urth tools">
		{#each links as link (link.href)}
			<a href={link.href} class:active={path === link.href} aria-current={path === link.href ? 'page' : undefined}>
				{link.label}
			</a>
		{/each}
	</nav>
</div>

<style>
	.tools-subnav-row {
		border-top: 1px solid var(--line);
		border-bottom: 1px solid var(--line);
		background: var(--paper);
	}

	.tools-subnav {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 2px clamp(10px, 1.6vw, 18px);
		padding-top: 7px;
		padding-bottom: 7px;
	}

	.tools-subnav a {
		padding: 2px 0;
		border-bottom: 2px solid transparent;
		color: var(--muted);
		font-size: 11.5px;
		font-weight: 600;
		white-space: nowrap;
	}

	.tools-subnav a:hover {
		color: var(--ink);
	}

	.tools-subnav a.active {
		border-bottom-color: var(--green);
		color: var(--ink);
	}
</style>
