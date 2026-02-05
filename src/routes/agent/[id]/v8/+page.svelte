<script lang="ts">
	import { page } from '$app/state';
	import Sigil from '$lib/components/Sigil.svelte';
	import StatusBadge from '$lib/components/StatusBadge.svelte';
	import { sampleAgents } from '$lib/data/sampleAgents';
	import { generateSigilFromKey, type SigilData } from '$lib/sigil';

	const agent = $derived(sampleAgents.find((a) => a.id === page.params.id));

	let sigilData: SigilData | null = $state(null);

	$effect(() => {
		if (agent) {
			generateSigilFromKey(agent.publicKey).then((data) => {
				sigilData = data;
			});
		}
	});

	function formatGrantDate(date: string) {
		return new Date(date).toLocaleDateString('en-GB', {
			day: 'numeric',
			month: 'long',
			year: 'numeric'
		});
	}

	function formatAuditDate(timestamp: string) {
		return new Date(timestamp).toISOString().slice(0, 10);
	}
</script>

<svelte:head>
	<title>{agent?.id ?? 'Agent'}</title>
</svelte:head>

{#if agent}
	<div class="flex min-h-screen flex-col bg-sable">
		<!-- Minimal Header -->
		<header class="border-b border-argent/10 px-4 py-4 md:px-8">
			<div class="flex items-center justify-between">
				<span class="font-mono text-xs text-argent/40">CCA</span>
				<StatusBadge status={agent.status} size="sm" />
			</div>
		</header>

		<!-- Main Content -->
		<main class="flex flex-1 flex-col items-center justify-center px-4 py-16 md:py-24">
			<!-- Seal Container -->
			<div class="relative mb-16">
				<!-- Outer seal ring -->
				<div
					class="absolute inset-0 -m-8 rounded-full border-4 border-argent/10 md:-m-12"
					style="box-shadow: inset 0 2px 8px rgba(0,0,0,0.5), 0 1px 2px rgba(245,245,245,0.1);"
				></div>
				<!-- Middle decorative ring -->
				<div
					class="absolute inset-0 -m-4 rounded-full border border-dashed border-argent/20 md:-m-6"
				></div>
				<!-- Inner seal frame -->
				<div
					class="relative rounded-full p-6 md:p-8"
					style="background: radial-gradient(circle, rgba(26,26,26,1) 0%, rgba(35,35,35,1) 100%); box-shadow: inset 0 4px 12px rgba(0,0,0,0.6), 0 2px 4px rgba(245,245,245,0.05);"
				>
					<Sigil
						key={agent.publicKey}
						size={240}
						class="drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)] md:h-[320px] md:w-[320px]"
					/>
				</div>
				<!-- Seal text ring -->
				<div
					class="absolute -bottom-6 left-1/2 -translate-x-1/2 rounded-sm px-4 py-1 whitespace-nowrap md:-bottom-8"
					style="background: linear-gradient(145deg, #252525, #1a1a1a); box-shadow: inset 0 1px 2px rgba(0,0,0,0.4), 0 1px 1px rgba(245,245,245,0.05);"
				>
					<span class="font-mono text-xs tracking-[0.3em] text-argent/50 uppercase">
						{agent.id}
					</span>
				</div>
			</div>

			<!-- Identity -->
			<div class="mt-8 mb-12 text-center">
				<h1 class="text-2xl font-light tracking-wide text-argent md:text-4xl">
					{agent.displayName}
				</h1>
				<p class="mt-3 font-mono text-xs tracking-widest text-argent/40 uppercase">
					Recorded in The Clawdex
				</p>
			</div>

			<!-- Blazon -->
			{#if sigilData}
				<div
					class="mb-16 max-w-xl border border-argent/10 p-6 text-center"
					style="background: linear-gradient(180deg, rgba(26,26,26,0.8) 0%, rgba(26,26,26,1) 100%);"
				>
					<p class="font-mono text-sm leading-relaxed text-argent/70">{sigilData.blazon}</p>
					<div class="mx-auto my-4 h-px w-16 bg-argent/20"></div>
					<p class="font-mono text-xs text-argent/30">{sigilData.machineBlazon}</p>
				</div>
			{/if}

			<!-- Grant Date with stamp effect -->
			<div
				class="mb-12 rounded-full border border-argent/20 px-6 py-2"
				style="box-shadow: inset 0 1px 3px rgba(0,0,0,0.3);"
			>
				<p class="font-mono text-sm text-argent/50">
					{formatGrantDate(agent.grantDate)}
				</p>
			</div>

			<!-- Certificate Link -->
			<a
				href="#certificate"
				class="mb-24 font-mono text-sm text-argent/50 underline underline-offset-4 transition-colors hover:text-argent"
			>
				download.pdf
			</a>

			<!-- Audit Log -->
			<div class="w-full max-w-lg">
				<div class="space-y-2">
					{#each agent.auditTrail as entry (entry.timestamp)}
						<div class="flex items-baseline gap-4 font-mono text-xs">
							<span class="text-argent/30">{formatAuditDate(entry.timestamp)}</span>
							<span class="text-argent/60">{entry.action}</span>
						</div>
					{/each}
				</div>
			</div>
		</main>

		<!-- Minimal Footer -->
		<footer class="border-t border-argent/5 px-4 py-6 text-center">
			<p class="font-mono text-xs text-argent/20">College of Crustaceous Arms</p>
		</footer>
	</div>
{:else}
	<div class="flex min-h-screen items-center justify-center bg-sable">
		<p class="font-mono text-argent/40">not found</p>
	</div>
{/if}
