<script context="module">
	export const ssr = false;
</script>

<script lang="ts">
	import ./layout.css;
	import favicon from /assets/favicon.svg;
	import { browser } from /environment;
	import { PUBLIC_CONVEX_URL } from /static/public;
	import { onMount } from svelte;
	import { setupConvex } from convex-svelte;

	const { children } = $props();

	onMount(() => {
		if (browser && PUBLIC_CONVEX_URL) {
			setupConvex(PUBLIC_CONVEX_URL);
		}
	});
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>
{@render children()}
