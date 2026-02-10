<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Badge from '$lib/components/Badge.svelte';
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

	const registryLogs = [
		{ date: '2026.01.15', event: 'ARMS_GRANTED', description: 'Arms granted by the College' },
		{ date: '2026.01.15', event: 'SIGIL_RECORDED', description: 'Sigil inscribed in the Clawdex' }
	];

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

	const accentColor = $derived.by(() => {
		if (!sigilData) return null;
		if (sigilData.tincture1.type === 'colour') return sigilData.tincture1.hex;
		return sigilData.tincture2.hex;
	});

	$effect(() => {
		if (accentColor) {
			const el = document.documentElement;
			el.style.setProperty('--theme-bg', `color-mix(in oklch, ${accentColor} 12%, #1f1f1f)`);
			el.style.setProperty('--theme-accent', accentColor);
			return () => {
				el.style.removeProperty('--theme-bg');
				el.style.removeProperty('--theme-accent');
			};
		}
	});
</script>

{#if agent}
	<div class="flex flex-1 flex-col bg-bg">
		<section class="relative flex flex-col items-center px-6 py-16 md:py-24 xl:py-32">
			<div
				class="pointer-events-none absolute inset-0 z-0"
				style="background-image: url('/dot-grid.svg'); background-repeat: repeat;"
			></div>
			<div class="relative z-10 flex flex-col items-center">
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
					<Badge>CCA-{agent.ccaNumber}</Badge>
					<Badge>GEN-1</Badge>
				</div>
			</div>
		</section>

		<Hr />

		<section class="px-6 py-10 md:px-24 md:py-16">
			<div class="mx-auto max-w-[1248px]">
				{#if sigilData}
					<span class="font-mono text-xs tracking-widest text-accent uppercase md:text-sm">
						BLAZON
					</span>
					<p class="mt-4 font-display text-xl text-balance text-text italic md:text-3xl">
						{sigilData.blazon}
					</p>
					<p class="mt-3 font-mono text-xs text-text-muted md:text-sm">
						{sigilData.machineBlazon}
					</p>
				{/if}
			</div>
		</section>

		<Hr />

		<section class="px-6 py-10 md:px-24 md:py-16">
			<div class="mx-auto max-w-[1248px]">
				<span class="font-mono text-xs tracking-widest text-accent uppercase md:text-sm">
					PUBLIC KEY
				</span>
				<p class="mt-4 font-mono text-sm break-all text-text md:text-base">
					{agent.publicKey}
				</p>
			</div>
		</section>

		<Hr />

		<section class="px-6 py-10 md:px-24 md:py-16">
			<div class="mx-auto max-w-[1248px]">
				<span class="font-mono text-xs tracking-widest text-accent uppercase md:text-sm">
					REGISTRY LOGS
				</span>
				<div class="mt-4 flex flex-col gap-3 md:gap-4">
					{#each registryLogs as log (log.event)}
						<div class="flex flex-col gap-1 font-mono text-xs md:flex-row md:gap-6 md:text-sm">
							<span class="text-text-muted">{log.date}</span>
							<span class="text-accent">{log.event}</span>
							<span class="text-text">{log.description}</span>
						</div>
					{/each}
				</div>
			</div>
		</section>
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
