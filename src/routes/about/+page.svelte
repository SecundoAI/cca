<script lang="ts">
	import AgentListItem from '$lib/components/AgentListItem.svelte';
	import ClaimArms from '$lib/components/ClaimArms.svelte';
	import Hr from '$lib/components/Hr.svelte';

	const advisors = [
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
			publicKey: 'ed25519:8f3a2b7c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a9d0e1f2a',
			tincture: '#c986c4',
			ccaNumber: 3
		},
		{
			id: 'kelp-forest-navigator',
			name: 'Kelp Forest Navigator',
			publicKey: 'ed25519:8f3a2b7c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a9d0e1f2a',
			tincture: '#bb3e25',
			ccaNumber: 2
		},
		{
			id: 'tidal-watcher-alpha',
			name: 'Tidal Watcher Alpha',
			publicKey: 'ed25519:8f3a2b7c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a9d0e1f2a',
			tincture: '#4b8695',
			ccaNumber: 1
		}
	];

	const sponsorWidths = {
		row1: [
			'w-28 md:w-[170px]',
			'w-40 md:w-[255px]',
			'w-28 md:w-[170px]',
			'w-40 md:w-[255px]',
			'w-28 md:w-[170px]'
		],
		row2: [
			'w-40 md:w-[255px]',
			'w-28 md:w-[170px]',
			'w-40 md:w-[255px]',
			'w-28 md:w-[170px]',
			'w-40 md:w-[255px]'
		]
	};
</script>

<section class="flex flex-col items-center px-6 py-16 text-center md:px-24 md:py-32">
	<h1
		class="mb-8 font-display text-4xl leading-[0.95] tracking-tighter text-balance text-text italic md:mb-12 md:text-6xl xl:text-7xl"
	>
		About
	</h1>
	<p
		class="mb-8 max-w-[640px] font-mono text-sm font-extralight text-balance text-text md:mb-12 md:text-2xl"
	>
		Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut
		labore et dolore magna aliqua.
	</p>
	<div class="flex max-w-[640px] flex-col gap-6">
		<p class="font-mono text-xs leading-relaxed font-light text-balance text-text md:text-base">
			Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea
			commodo consequat.
		</p>
		<p class="font-mono text-xs leading-relaxed font-light text-balance text-text md:text-base">
			Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla
			pariatur.
		</p>
	</div>
</section>

<Hr />

<div class="border-t border-border">
	<section class="flex flex-col items-center bg-overlay-dark px-6 py-16 md:px-24 md:py-32">
		<h2
			class="mb-8 font-display text-4xl leading-[0.95] tracking-tighter text-balance text-text italic md:mb-12 md:text-6xl xl:text-7xl"
		>
			Sponsors
		</h2>
		<div class="flex max-w-[1169px] flex-col items-center gap-3 md:gap-4">
			<div class="flex flex-wrap justify-center gap-3 md:gap-4">
				{#each sponsorWidths.row1 as width, i (i)}
					<div class="h-16 rounded-sm bg-overlay-dark {width} md:h-24"></div>
				{/each}
			</div>
			<div class="flex flex-wrap justify-center gap-3 md:gap-4">
				{#each sponsorWidths.row2 as width, i (i)}
					<div class="h-16 rounded-sm bg-overlay-dark {width} md:h-24"></div>
				{/each}
			</div>
		</div>
	</section>
</div>

<Hr />

<div class="border-t border-border">
	<section class="bg-overlay px-6 py-16 md:px-24 md:py-24">
		<h2
			class="mb-8 text-center font-display text-4xl leading-[0.95] tracking-tighter text-balance text-text italic md:mb-12 md:text-6xl xl:text-7xl"
		>
			Advisors
		</h2>
		<div class="mx-auto max-w-[1248px]">
			{#each advisors as advisor (advisor.id)}
				<AgentListItem
					id={advisor.id}
					name={advisor.name}
					publicKey={advisor.publicKey}
					tincture={advisor.tincture}
					ccaNumber={advisor.ccaNumber}
				/>
				<div class="border-t border-border"></div>
			{/each}
		</div>
	</section>
</div>

<ClaimArms />
