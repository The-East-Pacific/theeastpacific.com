<script lang="ts">
	import '@tep/ui/tokens.css';
	import '@tep/ui/base.css';
	import '../app.css';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

{@render children()}
