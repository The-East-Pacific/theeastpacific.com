<script lang="ts">
	import SiteFooter from '../../../../../packages/ui/src/components/SiteFooter.svelte';
	import UrthHeader from '../../lib/components/UrthHeader.svelte';
	import ToolsNav from '../../lib/components/ToolsNav.svelte';

	let { children } = $props();
</script>

<UrthHeader active="/tools" />
<ToolsNav />

{@render children()}

<SiteFooter />
