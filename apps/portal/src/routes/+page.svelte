<script lang="ts">
	import SiteHeader from '../../../../packages/ui/src/components/SiteHeader.svelte';
	import Seo from '../../../../packages/ui/src/components/Seo.svelte';
	import SiteFooter from '../../../../packages/ui/src/components/SiteFooter.svelte';

	const links = [
		{ href: '/', label: 'TEP Hub' },
		{ href: 'https://theeastpacific.com', label: 'News', external: true },
		{ href: 'https://forum.theeastpacific.com', label: 'Forum', external: true },
		{ href: 'https://chat.tep.one', label: 'ChatTEP', external: true }
	];

	interface Tile {
		title: string;
		kicker: string;
		href: string;
		desc: string;
		url: string;
		tone?: 'green' | 'dark' | 'yellow' | 'forest' | 'mint' | 'butter';
		wide?: boolean;
	}

	interface Group {
		id: string;
		eyebrow: string;
		title: string;
		columns?: number;
		tiles: Tile[];
	}

	const groups: Group[] = [
		{
			id: 'community',
			eyebrow: 'People and tools',
			title: 'Community',
			tiles: [
				{
					title: 'TEP Forum',
					kicker: 'Discourse',
					href: 'https://forum.theeastpacific.com',
					desc: 'The East Pacific government and Urth nation roleplay',
					url: 'forum.theeastpacific.com',
					tone: 'green',
					wide: true
				},
				{
					title: 'TheEastPacific.com',
					kicker: 'News',
					href: 'https://theeastpacific.com',
					desc: 'Announcements and stories from TEP, Urth and Valsora.',
					url: 'theeastpacific.com',
					tone: 'yellow'
				},
				{
					title: 'ChatTEP',
					kicker: 'AI Assistant',
					href: 'https://chat.tep.one',
					desc: 'Community Assistant',
					url: 'chat.tep.one',
					tone: 'dark',
					wide: true
				},
				{
					title: 'TEP Links',
					kicker: 'Shortlinks',
					href: 'https://tep.li',
					desc: 'Short, memorable links to the things people ask for most.',
					url: 'tep.li',
					tone: 'mint'
				},
				{
					title: 'Ledger',
					kicker: 'Archive',
					href: 'https://ledger.theeastpacific.com',
					desc: 'Search the public archive of TEP Discord messages.',
					url: 'ledger.theeastpacific.com',
					tone: 'butter'
				},
				{
					title: 'Discord',
					kicker: 'Live chat',
					href: 'https://discord.gg/m85JRj7aXE',
					desc: 'Daily chatter, events and roleplay.',
					url: 'Join the server',
					tone: 'forest'
				},
				{
					title: 'Tep Network',
					kicker: 'Nonprofit',
					href: 'https://tep.network',
					desc: "The nonprofit that manages TEP's infrastructure.",
					url: 'tep.network'
				}
			]
		},
		{
			id: 'east-pacific',
			eyebrow: 'Government',
			title: 'The East Pacific',
			tiles: [
				{
					title: 'The Magisterium',
					kicker: 'Legislature',
					href: 'https://forum.theeastpacific.com/c/the-magisterium/26',
					desc: 'Laws, resolutions and votes from the legislature.',
					url: 'forum.theeastpacific.com/c/the-magisterium',
					tone: 'green'
				},
				{
					title: 'The Executive',
					kicker: 'Delegate and ministries',
					href: 'https://forum.theeastpacific.com/c/the-executive/27',
					desc: 'The Delegate, ministries and executive announcements.',
					url: 'forum.theeastpacific.com/c/the-executive',
					tone: 'yellow'
				},
				{
					title: 'The Praesidium',
					kicker: 'Security',
					href: 'https://forum.theeastpacific.com/c/the-praesidium/25',
					desc: 'Regional security and the East Pacific Police Service.',
					url: 'forum.theeastpacific.com/c/the-praesidium',
					tone: 'forest'
				},
				{
					title: 'The Conclave',
					kicker: 'Judiciary',
					href: 'https://forum.theeastpacific.com/c/the-conclave/29',
					desc: "Viceroy's office, Archon elections and judicial matters.",
					url: 'forum.theeastpacific.com/c/the-conclave',
					tone: 'mint'
				},
				{
					title: 'World Assembly Center',
					kicker: 'World Assembly',
					href: 'https://forum.theeastpacific.com/c/world-assembly-center/28',
					desc: 'General Assembly, Security Council and WA voting.',
					url: 'forum.theeastpacific.com/c/world-assembly-center',
					tone: 'butter',
					wide: true
				}
			]
		},
		{
			id: 'urth',
			eyebrow: 'World roleplay',
			title: 'Urth',
			tiles: [
				{
					title: 'UrthMaps',
					kicker: 'Cartography',
					href: 'https://urthmaps.com',
					desc: 'The official Urth map, claims, downloads and documentation.',
					url: 'urthmaps.com',
					tone: 'forest'
				},
				{
					title: 'Urth Atlas',
					kicker: 'Interactive map',
					href: 'https://atlas.urthmaps.com',
					desc: 'Browse the political map, layers and community markers.',
					url: 'atlas.urthmaps.com',
					tone: 'mint'
				},
				{
					title: 'TEPwiki',
					kicker: 'Encyclopedia',
					href: 'https://tep.wiki',
					desc: "Urth's Encyclopedia",
					url: 'tep.wiki',
					tone: 'butter'
				}
			]
		},
		{
			id: 'valsora',
			eyebrow: 'RMB roleplay',
			title: 'Valsora',
			tiles: [
				{
					title: 'ValsoraWiki',
					kicker: 'Encyclopedia',
					href: 'https://valsora.tep.wiki',
					desc: 'Lore and records from the Valsora RMB roleplay.',
					url: 'valsora.tep.wiki',
					tone: 'yellow',
					wide: true
				},
				{
					title: 'Valsora Dispatch',
					kicker: 'NationStates dispatch',
					href: 'https://www.nationstates.net/page=dispatch/id=1861129',
					desc: 'Official Valsora RMB dispatch and map.',
					url: 'nationstates.net/page=dispatch/id=1861129',
					tone: 'mint'
				}
			]
		}
	];
</script>

<Seo
	title="TEP Hub - Community Portal for The East Pacific, Urth & Valsora"
	description="TEP Hub is the community portal for The East Pacific: forum, news, wiki, Urth maps, Valsora, Ledger, ChatTEP and more."
	url="https://tep.one/"
	siteName="TEP Hub"
	image="https://tep.one/logo.png"
/>

<SiteHeader name="TEP Hub" label="Community Portal" {links} active="/" />

<main>
	{#each groups as group (group.id)}
		<section class="group" id={group.id}>
			<div class="container">
				<div class="group-head">
					<span class="eyebrow">{group.eyebrow}</span>
					<h2>{group.title}</h2>
				</div>

				<div class="tiles" class:four={group.columns === 4}>
					{#each group.tiles as tile}
						<a
							class="tile {tile.tone ?? ''}"
							class:wide={tile.wide}
							href={tile.href}
							target="_blank"
							rel="noopener"
						>
							<div class="tile-top">
								<span class="tile-kicker">{tile.kicker}</span>
								<span class="tile-arrow" aria-hidden="true">↗</span>
							</div>
							<div class="tile-body">
								<h3>{tile.title}</h3>
								<p>{tile.desc}</p>
								<span class="tile-url">{tile.url}</span>
							</div>
						</a>
					{/each}
				</div>
			</div>
		</section>
	{/each}
</main>

<SiteFooter />

<style>
	.group {
		padding: 28px 0;
		border-bottom: 1px solid var(--line);
	}

	.group:first-child {
		padding-top: 36px;
	}

	.group:last-child {
		border-bottom: 0;
		margin-bottom: 16px;
	}

	@media (min-width: 900px) {
		.group {
			padding: 36px 0;
		}
	}

	.group-head {
		display: flex;
		align-items: baseline;
		gap: 12px;
		margin-bottom: 16px;
	}

	.group-head h2 {
		font-size: clamp(26px, 5vw, 38px);
		line-height: 0.95;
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
		.tiles.four {
			grid-template-columns: repeat(2, 1fr);
		}
		.wide {
			grid-column: span 2;
		}
	}

	@media (min-width: 1000px) {
		.tiles.four {
			grid-template-columns: repeat(4, 1fr);
		}
	}

	.tile {
		display: flex;
		flex-direction: column;
		min-height: 200px;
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
			min-height: 220px;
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

	.tile h3 {
		font-size: clamp(24px, 4vw, 32px);
		line-height: 0.95;
	}

	.wide h3 {
		font-size: clamp(30px, 5vw, 42px);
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

	.yellow {
		border-color: var(--yellow);
		background: var(--yellow);
		color: var(--ink);
	}

	.yellow .tile-kicker,
	.yellow .tile-arrow {
		opacity: 0.6;
	}

	.yellow p {
		color: var(--ink);
		opacity: 0.75;
	}

	.yellow .tile-url {
		color: var(--green2);
		font-weight: 800;
	}

	.forest {
		border-color: var(--green2);
		background: var(--green2);
		color: white;
	}

	.forest .tile-kicker,
	.forest .tile-arrow,
	.forest p {
		color: rgba(255, 255, 255, 0.74);
		opacity: 1;
	}

	.forest .tile-url {
		color: var(--yellow);
	}

	.mint {
		border-color: #5a948e;
		background: var(--teal);
		color: var(--ink);
	}

	.mint .tile-kicker,
	.mint .tile-arrow {
		opacity: 0.6;
	}

	.mint p,
	.butter p {
		color: var(--ink);
		opacity: 0.78;
	}

	.mint .tile-url {
		color: var(--ink);
	}

	.butter {
		border-color: #e8dc9c;
		background: var(--yellow-soft);
		color: var(--ink);
	}

	.butter .tile-kicker,
	.butter .tile-arrow {
		opacity: 0.6;
	}

	.butter .tile-url {
		color: var(--green2);
	}
</style>
