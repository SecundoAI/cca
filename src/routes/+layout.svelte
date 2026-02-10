<script lang="ts">
	import './layout.css';
	import { theme } from '$lib/stores/theme.svelte';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	let { children } = $props();

	$effect(() => {
		document.documentElement.setAttribute('data-theme', theme.current);
	});
</script>

<div class="flex min-h-screen flex-col">
	<Header />
	<main class="flex flex-1 flex-col">
		{@render children()}
	</main>
	<Footer />
</div>
