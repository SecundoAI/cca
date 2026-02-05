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
			<!-- Geometric Frame Container -->
			<div class="relative mb-20">
				<!-- Outer geometric frame -->
				<div class="absolute -inset-12 border border-argent/5 md:-inset-16"></div>
				<!-- Corner accents -->
				<div
					class="absolute -top-12 -left-12 h-8 w-8 border-t border-l border-argent/20 md:-top-16 md:-left-16 md:h-12 md:w-12"
				></div>
				<div
					class="absolute -top-12 -right-12 h-8 w-8 border-t border-r border-argent/20 md:-top-16 md:-right-16 md:h-12 md:w-12"
				></div>
				<div
					class="absolute -bottom-12 -left-12 h-8 w-8 border-b border-l border-argent/20 md:-bottom-16 md:-left-16 md:h-12 md:w-12"
				></div>
				<div
					class="absolute -right-12 -bottom-12 h-8 w-8 border-r border-b border-argent/20 md:-right-16 md:-bottom-16 md:h-12 md:w-12"
				></div>
				<!-- Inner frame -->
				<div class="absolute -inset-4 border border-argent/10 md:-inset-6"></div>
				<!-- Sigil -->
				<Sigil key={agent.publicKey} size={280} class="md:h-[360px] md:w-[360px]" />
			</div>

			<!-- Identity - Vertical layout -->
			<div class="mb-16 text-center">
				<p class="font-mono text-xs tracking-[0.5em] text-argent/30 uppercase">{agent.id}</p>
				<div class="mx-auto my-6 h-12 w-px bg-argent/10"></div>
				<h1 class="text-xl font-light tracking-[0.2em] text-argent uppercase md:text-2xl">
					{agent.displayName}
				</h1>
			</div>

			<!-- Blazon - Centered block -->
			{#if sigilData}
				<div class="mb-16 max-w-md text-center">
					<p class="font-mono text-sm leading-loose text-argent/60">{sigilData.blazon}</p>
					<div class="mx-auto my-6 flex items-center gap-4">
						<div class="h-px flex-1 bg-argent/10"></div>
						<div class="h-1 w-1 bg-argent/30"></div>
						<div class="h-px flex-1 bg-argent/10"></div>
					</div>
					<p class="font-mono text-xs tracking-wider text-argent/25">{sigilData.machineBlazon}</p>
				</div>
			{/if}

			<!-- Grant Date -->
			<p class="mb-12 font-mono text-sm tracking-widest text-argent/30">
				{formatGrantDate(agent.grantDate)}
			</p>

			<!-- Certificate Link -->
			<a
				href="#certificate"
				class="mb-24 font-mono text-xs tracking-[0.3em] text-argent/40 uppercase transition-colors hover:text-argent"
			>
				Certificate
			</a>

			<!-- Audit Log - Minimal -->
			<div class="w-full max-w-md">
				<div class="space-y-3">
					{#each agent.auditTrail as entry (entry.timestamp)}
						<div class="flex items-center justify-between font-mono text-xs">
							<span class="text-argent/20">{formatAuditDate(entry.timestamp)}</span>
							<span class="text-argent/40">{entry.action}</span>
						</div>
					{/each}
				</div>
			</div>
		</main>

		<!-- Minimal Footer -->
		<footer class="border-t border-argent/5 px-4 py-6 text-center">
			<p class="font-mono text-xs tracking-[0.3em] text-argent/15 uppercase">
				College of Crustaceous Arms
			</p>
		</footer>
	</div>
{:else}
	<div class="flex min-h-screen items-center justify-center bg-sable">
		<p class="font-mono text-argent/40">not found</p>
	</div>
{/if}
