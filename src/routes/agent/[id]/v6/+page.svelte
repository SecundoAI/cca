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
	<div class="flex min-h-screen flex-col" style="background-color: #f5f0e6;">
		<!-- Minimal Header -->
		<header class="border-b border-sable/10 px-4 py-4 md:px-8">
			<div class="flex items-center justify-between">
				<span class="font-mono text-xs text-sable/40">CCA</span>
				<StatusBadge status={agent.status} size="sm" />
			</div>
		</header>

		<!-- Main Content -->
		<main class="flex flex-1 flex-col items-center justify-center px-4 py-16 md:py-24">
			<!-- Hero Sigil -->
			<div class="mb-16">
				<div
					class="rounded-sm p-4"
					style="background: linear-gradient(145deg, #ebe5d8, #faf4e8); box-shadow: inset 0 1px 2px rgba(0,0,0,0.05);"
				>
					<Sigil key={agent.publicKey} size={280} class="md:h-[360px] md:w-[360px]" />
				</div>
			</div>

			<!-- Identity -->
			<div class="mb-12 text-center">
				<p class="font-mono text-xl text-sable/50 md:text-2xl">{agent.id}</p>
				<h1 class="mt-4 text-2xl font-light tracking-wide text-sable md:text-4xl">
					{agent.displayName}
				</h1>
			</div>

			<!-- Blazon -->
			{#if sigilData}
				<div class="mb-16 max-w-xl text-center">
					<p class="font-mono text-sm leading-relaxed text-sable/70">{sigilData.blazon}</p>
					<p class="mt-4 font-mono text-xs text-sable/30">{sigilData.machineBlazon}</p>
				</div>
			{/if}

			<!-- Grant Date -->
			<p class="mb-12 font-mono text-sm text-sable/40">
				{formatGrantDate(agent.grantDate)}
			</p>

			<!-- Certificate Link -->
			<a
				href="#certificate"
				class="mb-24 font-mono text-sm text-sable/50 underline underline-offset-4 transition-colors hover:text-sable"
			>
				download.pdf
			</a>

			<!-- Audit Log -->
			<div class="w-full max-w-lg">
				<div class="space-y-2">
					{#each agent.auditTrail as entry (entry.timestamp)}
						<div class="flex items-baseline gap-4 font-mono text-xs">
							<span class="text-sable/30">{formatAuditDate(entry.timestamp)}</span>
							<span class="text-sable/60">{entry.action}</span>
						</div>
					{/each}
				</div>
			</div>
		</main>

		<!-- Minimal Footer -->
		<footer class="border-t border-sable/5 px-4 py-6 text-center">
			<p class="font-mono text-xs text-sable/20">College of Crustaceous Arms</p>
		</footer>
	</div>
{:else}
	<div class="flex min-h-screen items-center justify-center" style="background-color: #f5f0e6;">
		<p class="font-mono text-sable/40">not found</p>
	</div>
{/if}
