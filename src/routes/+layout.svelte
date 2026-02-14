<script lang="ts">
	import './layout.css';
	import { PUBLIC_CONVEX_URL } from '$env/static/public';
	import { setupConvex } from 'convex-svelte';
	import { theme } from '$lib/stores/theme.svelte';
	import { monoFont } from '$lib/stores/monoFont.svelte';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import FontSwitcher from '$lib/components/FontSwitcher.svelte';
	let { children } = $props();

	setupConvex(PUBLIC_CONVEX_URL);

	$effect(() => {
		document.documentElement.setAttribute('data-theme', theme.current);
	});

	$effect(() => {
		document.documentElement.style.setProperty('--font-mono', monoFont.selected.family);
	});
</script>

<div class="flex min-h-screen flex-col">
	<Header />
	<main class="flex flex-1 flex-col">
		{@render children()}
	</main>
	<FontSwitcher />
	<Footer />
</div>
