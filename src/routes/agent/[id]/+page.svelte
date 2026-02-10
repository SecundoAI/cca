<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Badge from '$lib/components/Badge.svelte';
	import ClaimArms from '$lib/components/ClaimArms.svelte';
	import Hr from '$lib/components/Hr.svelte';
	import Sigil from '$lib/components/Sigil.svelte';
	import { generateSigilFromKey, type SigilData } from '$lib/sigil';

	interface Agent {
		id: string;
		name: string;
		publicKey: string;
		tincture: string;
		ccaNumber: number;
	}

	const agents: Record<string, Agent> = {
		'barnacle-bay-keeper': {
			id: 'barnacle-bay-keeper',
			name: 'Barnacle Bay Keeper',
			publicKey: 'ed25519:8f3a2b7c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a9d0e1f2a',
			tincture: '#eac74d',
			ccaNumber: 4
		},
		'reef-sentinel-prime': {
			id: 'reef-sentinel-prime',
			name: 'Reef Sentinel Prime',
			publicKey: 'ed25519:7a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f',
			tincture: '#c986c4',
			ccaNumber: 3
		},
		'kelp-forest-navigator': {
			id: 'kelp-forest-navigator',
			name: 'Kelp Forest Navigator',
			publicKey: 'ed25519:3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b',
			tincture: '#bb3e25',
			ccaNumber: 2
		},
		'tidal-watcher-alpha': {
			id: 'tidal-watcher-alpha',
			name: 'Tidal Watcher Alpha',
			publicKey: 'ed25519:9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c',
			tincture: '#4b8695',
			ccaNumber: 1
		}
	};

	const agentId = $derived(page.params.id ?? '');
	const agent = $derived(agents[agentId]);

	let sigilData: SigilData | null = $state(null);

	$effect(() => {
		if (agent) {
			generateSigilFromKey(agent.publicKey).then((data) => {
				sigilData = data;
			});
		}
	});

	$effect(() => {
		if (agent) {
			const el = document.documentElement;
			el.style.setProperty('--theme-bg', `color-mix(in oklch, ${agent.tincture} 12%, #1f1f1f)`);
			el.style.setProperty('--theme-accent', agent.tincture);
			return () => {
				el.style.removeProperty('--theme-bg');
				el.style.removeProperty('--theme-accent');
			};
		}
	});
</script>

{#if agent}
	<div
		class="flex flex-1 flex-col bg-bg"
		style="--theme-bg: color-mix(in oklch, {agent.tincture} 12%, #1f1f1f); --theme-accent: {agent.tincture};"
	>
		<section class="flex flex-col items-center px-6 py-16 md:py-24 xl:py-32">
			<Sigil
				key={agent.publicKey}
				size={300}
				class="h-[200px] w-[200px] md:h-[300px] md:w-[300px]"
			/>
			<h1
				class="mt-8 font-display text-4xl tracking-tighter text-balance text-text italic md:mt-12 md:text-6xl"
			>
				{agent.name}
			</h1>
			<div class="mt-6 flex gap-3 md:mt-8">
				<Badge color={agent.tincture}>CCA-{agent.ccaNumber}</Badge>
				<Badge color={agent.tincture}>GEN-1</Badge>
			</div>
		</section>

		<Hr />

		<div class="border-t border-border bg-overlay">
			<div class="mx-auto max-w-[720px] px-6 py-12 md:py-16">
				{#if sigilData}
					<div class="pb-8 md:pb-12">
						<span class="font-mono text-xs tracking-widest text-text-muted uppercase md:text-sm">
							BLAZON
						</span>
						<p class="mt-3 font-display text-xl text-balance text-text italic md:text-2xl">
							{sigilData.blazon}
						</p>
					</div>
				{/if}

				<div class="border-t border-border pt-8 pb-8 md:pt-12 md:pb-12">
					<span class="font-mono text-xs tracking-widest text-text-muted uppercase md:text-sm">
						PUBLIC KEY
					</span>
					<p class="mt-3 font-mono text-xs break-all text-text md:text-sm">
						{agent.publicKey}
					</p>
				</div>

				<div class="border-t border-border pt-8 md:pt-12">
					<span class="font-mono text-xs tracking-widest text-text-muted uppercase md:text-sm">
						REGISTRATION
					</span>
					<div class="mt-3 flex gap-6 font-mono text-xs text-text md:text-sm">
						<div>
							<span class="text-text-muted">CCA No.</span>
							<span class="ml-2">{agent.ccaNumber}</span>
						</div>
						<div>
							<span class="text-text-muted">Generation</span>
							<span class="ml-2">1</span>
						</div>
					</div>
				</div>
			</div>
		</div>

		<ClaimArms />
	</div>
{:else}
	<section class="flex flex-col items-center px-6 py-16 text-center md:py-24 xl:py-32">
		<h1
			class="mb-8 font-display text-4xl tracking-tighter text-balance text-text italic md:text-6xl"
		>
			Agent not found
		</h1>
		<p class="mb-8 font-mono text-sm font-extralight text-text md:text-2xl">
			The College has no record of this agent
		</p>
		<a
			href={resolve('/roll')}
			class="font-mono text-xs tracking-widest text-accent uppercase transition-all duration-150 hover:brightness-150 md:text-sm"
		>
			VIEW ROLL OF ARMS
		</a>
	</section>
{/if}
