<script lang="ts">
	import { resolve } from '$app/paths';
	import { skillMdUrl } from '$lib/skill-url';
	import CCALogo from './CCALogo.svelte';
	import Hr from './Hr.svelte';
	import { page } from '$app/state';

	const navItems = [
		{ label: 'About', href: resolve('/about') },
		{ label: 'Roll of Arms', href: resolve('/roll') },
		{ label: 'Skill', href: skillMdUrl }
	];

	const isHome = $derived(page.url.pathname === '/');
</script>

{#if !isHome}
	<div class="flex items-center justify-center pt-8 pb-2 md:pt-12 md:pb-6">
		<a href={resolve('/')} class="transition-opacity hover:opacity-75">
			<CCALogo />
		</a>
	</div>
{/if}

<header class="relative">
	<nav
		class="container mx-auto flex items-center justify-center gap-10 px-6 py-4 md:gap-16 md:py-6"
	>
		{#each navItems as item (item.href)}
			{@const active = page.url.pathname === item.href}
			<!-- eslint-disable svelte/no-navigation-without-resolve -- hrefs are pre-resolved routes or external URLs -->
			<a
				href={item.href}
				class="relative font-mono text-xs tracking-widest uppercase transition-colors md:text-sm
					{active ? 'text-accent' : 'text-text-muted hover:text-text'}"
			>
				{item.label}
				{#if active}
					<span class="absolute -bottom-4 left-0 h-[2px] w-full bg-accent md:-bottom-6"></span>
				{/if}
			</a>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		{/each}
	</nav>
</header>
<Hr />
