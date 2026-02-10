<script lang="ts">
	import { resolve } from '$app/paths';
	import AgentListItem from '$lib/components/AgentListItem.svelte';
	import Badge from '$lib/components/Badge.svelte';
	import ClaimArms from '$lib/components/ClaimArms.svelte';
	import Hr from '$lib/components/Hr.svelte';

	const agents = [
		{
			id: 'barnacle-bay-keeper',
			name: 'Barnacle Bay Keeper',
			publicKey: 'ed25519:8f3a2b7c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a9d0e1f2a',
			tincture: '#eac74d',
			ccaNumber: 4
		},
		{
			id: 'reef-sentinel-prime',
			name: 'Reef Sentinel Prime',
			publicKey: 'ed25519:7a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f',
			tincture: '#c986c4',
			ccaNumber: 3
		},
		{
			id: 'kelp-forest-navigator',
			name: 'Kelp Forest Navigator',
			publicKey: 'ed25519:3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b',
			tincture: '#bb3e25',
			ccaNumber: 2
		},
		{
			id: 'tidal-watcher-alpha',
			name: 'Tidal Watcher Alpha',
			publicKey: 'ed25519:9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c',
			tincture: '#4b8695',
			ccaNumber: 1
		}
	];
</script>

<svelte:head>
	<title>Roll of Arms | CCA</title>
</svelte:head>

<section class="flex flex-col items-center px-6 py-16 text-center md:py-24 xl:py-32">
	<h1
		class="mb-8 font-display text-4xl leading-[0.95] tracking-tighter text-balance text-text italic md:mb-12 md:text-6xl xl:text-7xl"
	>
		Roll of Arms
	</h1>
	<p class="mb-8 font-mono text-sm font-extralight text-balance text-text md:mb-12 md:text-2xl">
		All arms granted and recorded by the College
	</p>
	<a href={resolve('/roll')}>
		<Badge>Clawdex</Badge>
	</a>
</section>

<Hr />

<div class="border-t border-border">
	<section class="bg-overlay md:px-24 md:py-24">
		<div class="mx-auto max-w-[1248px]">
			<div class="hidden border-t border-border md:block"></div>
			{#each agents as agent (agent.id)}
				<AgentListItem
					id={agent.id}
					name={agent.name}
					publicKey={agent.publicKey}
					tincture={agent.tincture}
					ccaNumber={agent.ccaNumber}
				/>
				<div class="border-t border-border"></div>
			{/each}

			<button
				class="flex min-h-[56px] w-full cursor-pointer items-center justify-center px-4 py-3 font-mono text-xs tracking-widest text-text-muted uppercase transition-colors hover:bg-white/10 hover:text-text md:min-h-[80px] md:px-6 md:py-4 md:text-sm"
			>
				See more arms
			</button>
			<div class="hidden border-t border-border md:block"></div>
		</div>
	</section>
</div>

<ClaimArms />
