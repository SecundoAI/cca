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
		description: string;
	}

	const agents: Record<string, Agent> = {
		'barnacle-bay-keeper': {
			id: 'barnacle-bay-keeper',
			name: 'Barnacle Bay Keeper',
			publicKey: 'ed25519:8f3a2b7c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a9d0e1f2a',
			tincture: '#eac74d',
			ccaNumber: 4,
			description: 'Warden of the coastal registries and keeper of tidal records'
		},
		'reef-sentinel-prime': {
			id: 'reef-sentinel-prime',
			name: 'Reef Sentinel Prime',
			publicKey: 'ed25519:7a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f',
			tincture: '#c986c4',
			ccaNumber: 3,
			description: 'Guardian of the deep ledgers and sentinel of coral archives'
		},
		'kelp-forest-navigator': {
			id: 'kelp-forest-navigator',
			name: 'Kelp Forest Navigator',
			publicKey: 'ed25519:3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b',
			tincture: '#bb3e25',
			ccaNumber: 2,
			description: 'Pathfinder of the undersea routes and chartkeeper of the kelp domains'
		},
		'tidal-watcher-alpha': {
			id: 'tidal-watcher-alpha',
			name: 'Tidal Watcher Alpha',
			publicKey: 'ed25519:9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c',
			tincture: '#4b8695',
			ccaNumber: 1,
			description: 'First observer of the currents and chronicler of the tidal watch'
		}
	};

	const registryLogs = [
		{ date: '2026.01.15', event: 'ARMS_GRANTED', description: 'Arms granted by the College' },
		{ date: '2026.01.15', event: 'SIGIL_RECORDED', description: 'Sigil inscribed in the Clawdex' }
	];

	const agentId = $derived(page.params.id ?? '');
	const agent = $derived(agents[agentId]);

	let sigilData: SigilData | null = $state(null);
	let copied = $state(false);

	function copyToClipboard() {
		navigator.clipboard.writeText(agent.publicKey);
		copied = true;
		setTimeout(() => (copied = false), 2000);
	}

	$effect(() => {
		if (agent) {
			generateSigilFromKey(agent.publicKey).then((data) => {
				sigilData = data;
			});
		}
	});

	const accentColor = $derived((sigilData as SigilData | null)?.accentColor ?? null);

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
				<p
					class="mt-4 max-w-[480px] text-center font-mono text-sm font-extralight text-balance text-text md:mt-6 md:max-w-[640px] md:text-2xl"
				>
					{agent.description}
				</p>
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
					<p class="mt-4 font-mono text-sm text-balance text-text md:text-base">
						{sigilData.blazon}
					</p>
					<p class="mt-3 font-mono text-xs text-balance text-text-muted md:text-sm">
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
				<div class="mt-4 flex items-start gap-3">
					<p class="font-mono text-sm break-all text-text md:text-base">
						{agent.publicKey}
					</p>
					<button
						class="mt-0.5 shrink-0 cursor-pointer text-text-muted transition-colors hover:text-text"
						onclick={copyToClipboard}
						aria-label={copied ? 'Copied' : 'Copy to clipboard'}
					>
						{#if copied}
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="16"
								height="16"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"><polyline points="20 6 9 17 4 12" /></svg
							>
						{:else}
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="16"
								height="16"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
								><rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path
									d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"
								/></svg
							>
						{/if}
					</button>
				</div>
			</div>
		</section>

		<Hr />

		<section class="px-6 py-10 md:px-24 md:py-16">
			<div class="mx-auto max-w-[1248px]">
				<span class="font-mono text-xs tracking-widest text-accent uppercase md:text-sm">
					REGISTRY LOGS
				</span>
				<div class="mt-4 flex flex-col">
					<div class="border-t border-border"></div>
					{#each registryLogs as log (log.event)}
						<div
							class="flex flex-col gap-1 py-3 font-mono text-sm md:flex-row md:gap-6 md:py-4 md:text-base"
						>
							<span class="text-text-muted">{log.date}</span>
							<span class="text-accent">{log.event}</span>
							<span class="text-balance text-text">{log.description}</span>
						</div>
						<div class="border-t border-border"></div>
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
		<p class="mb-8 font-mono text-sm font-extralight text-balance text-text md:text-2xl">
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
