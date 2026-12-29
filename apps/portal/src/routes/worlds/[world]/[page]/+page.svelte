<script lang="ts">
	import DocPage from '../../../../lib/components/DocPage.svelte';
	import { worldPages, worlds } from '../../../../lib/data';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const doc = $derived(data.doc);
	const world = $derived(worlds.find((item) => item.id === doc.world));
	const nav = $derived(
		worldPages.map((item) => ({
			href: `/worlds/${doc.world}/${item.page}`,
			label: item.label
		}))
	);
</script>

<DocPage
	{doc}
	breadcrumb={`Worlds / ${world?.name ?? 'TEP'}`}
	{nav}
	active={`/worlds/${doc.world}/${doc.page}`}
/>
