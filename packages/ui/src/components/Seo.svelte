<script lang="ts">
	interface Props {
		title: string;
		description: string;
		url: string;
		type?: string;
		siteName?: string;
		image?: string;
		imageAlt?: string;
		noindex?: boolean;
		publishedTime?: string;
	}

	let {
		title,
		description,
		url,
		type = 'website',
		siteName = 'TEP',
		image = 'https://tep.one/logo.png',
		imageAlt = 'The East Pacific',
		noindex = false,
		publishedTime
	}: Props = $props();
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	{#if noindex}
		<meta name="robots" content="noindex, follow" />
	{:else}
		<link rel="canonical" href={url} />
	{/if}
	<meta property="og:site_name" content={siteName} />
	<meta property="og:type" content={type} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={url} />
	<meta property="og:image" content={image} />
	<meta property="og:image:alt" content={imageAlt} />
	{#if publishedTime}
		<meta property="article:published_time" content={publishedTime} />
	{/if}
	<meta name="twitter:card" content="summary" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={image} />
</svelte:head>
