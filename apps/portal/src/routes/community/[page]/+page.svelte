<script lang="ts">
	import DocPage from '../../../lib/components/DocPage.svelte';
	import { communityPages } from '../../../lib/data';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const doc = $derived(data.doc);
	const nav = $derived(
		communityPages.map((item) => ({
			href: `/community/${item.id}`,
			label: item.label
		}))
	);
</script>

<DocPage {doc} breadcrumb="Community" {nav} active={`/community/${doc.page}`} />
