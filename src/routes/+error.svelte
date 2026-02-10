<script lang="ts">
	import { page } from '$app/state';
	import ErrorPage from '$lib/components/ErrorPage.svelte';
</script>

<svelte:head>
	<title>Error | CCA</title>
</svelte:head>

<ErrorPage status={page.status} title={page.error?.title} />
