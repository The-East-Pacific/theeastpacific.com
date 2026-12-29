<script lang="ts">
	let {
		eyebrow,
		title,
		description
	}: { eyebrow: string; title: string; description?: string } = $props();
</script>

<div class="head">
	<span class="eyebrow">{eyebrow}</span>
	<h2 class="h2">{title}</h2>
	{#if description}
		<p class="lede">{description}</p>
	{/if}
	<div class="divider"></div>
</div>

<style>
	.head .lede {
		max-width: 560px;
		margin-top: 16px;
	}
</style>
