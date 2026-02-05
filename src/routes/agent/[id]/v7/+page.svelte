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
	<div class="flex min-h-screen flex-col bg-azure">
		<!-- Minimal Header -->
		<header class="border-b border-argent/10 px-4 py-4 md:px-8">
			<div class="flex items-center justify-between">
				<span class="font-mono text-xs text-or/60">CCA</span>
				<StatusBadge status={agent.status} size="sm" />
			</div>
		</header>

		<!-- Main Content -->
		<main class="flex flex-1 flex-col items-center justify-center px-4 py-16 md:py-24">
			<!-- Hero Sigil -->
			<div class="mb-16">
				<Sigil
					key={agent.publicKey}
					size={280}
					class="drop-shadow-[0_0_40px_rgba(255,215,0,0.2)] md:h-[360px] md:w-[360px]"
				/>
			</div>

			<!-- Identity -->
			<div class="mb-12 text-center">
				<p class="font-mono text-xl text-argent/60 md:text-2xl">{agent.id}</p>
				<h1 class="mt-4 text-2xl font-light tracking-wide text-or md:text-4xl">
					{agent.displayName}
				</h1>
			</div>

			<!-- Blazon -->
			{#if sigilData}
				<div class="mb-16 max-w-xl text-center">
					<p class="font-mono text-sm leading-relaxed text-argent/80">{sigilData.blazon}</p>
					<p class="mt-4 font-mono text-xs text-argent/30">{sigilData.machineBlazon}</p>
				</div>
			{/if}

			<!-- Grant Date -->
			<p class="mb-12 font-mono text-sm text-or/50">
				{formatGrantDate(agent.grantDate)}
			</p>

			<!-- Certificate Link -->
			<a
				href="#certificate"
				class="mb-24 font-mono text-sm text-argent/50 underline underline-offset-4 transition-colors hover:text-or"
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
			<p class="font-mono text-xs text-or/30">College of Crustaceous Arms</p>
		</footer>
	</div>
{:else}
	<div class="flex min-h-screen items-center justify-center bg-azure">
		<p class="font-mono text-argent/40">not found</p>
	</div>
{/if}
