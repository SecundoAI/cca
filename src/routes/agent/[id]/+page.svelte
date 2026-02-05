<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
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
	<title>{agent?.displayName ?? 'Agent'} | CCA</title>
</svelte:head>

{#if agent}
	<div class="flex flex-col items-center px-4 py-12 md:py-16">
		<div class="mb-4 self-end">
			<StatusBadge status={agent.status} size="sm" />
		</div>

		<Sigil
			key={agent.publicKey}
			size={280}
			class="mb-12 drop-shadow-2xl md:h-[360px] md:w-[360px]"
		/>

		<div class="mb-10 text-center">
			<p class="font-mono text-lg text-fog md:text-xl">{agent.id}</p>
			<h1 class="mt-3 text-2xl font-light tracking-wide text-cloud md:text-4xl">
				{agent.displayName}
			</h1>
		</div>

		{#if sigilData}
			<div class="mb-12 max-w-xl text-center">
				<p class="font-mono text-sm leading-relaxed text-mist/80">{sigilData.blazon}</p>
				<p class="mt-4 font-mono text-xs text-fog/60">{sigilData.machineBlazon}</p>
			</div>
		{/if}

		<p class="mb-10 font-mono text-sm text-fog">
			{formatGrantDate(agent.grantDate)}
		</p>

		<a
			href="#certificate"
			class="mb-16 font-mono text-sm text-fog underline underline-offset-4 transition-colors hover:text-mist"
		>
			download.pdf
		</a>

		<div class="w-full max-w-lg">
			<p class="mb-4 font-mono text-xs text-fog/60">Audit Trail</p>
			<div class="space-y-2 border-l border-peat pl-4">
				{#each agent.auditTrail as entry (entry.timestamp)}
					<div class="flex items-baseline gap-4 font-mono text-xs">
						<span class="text-fog/50">{formatAuditDate(entry.timestamp)}</span>
						<span class="text-mist/80">{entry.action}</span>
					</div>
				{/each}
			</div>
		</div>
	</div>
{:else}
	<div class="flex min-h-[60vh] items-center justify-center">
		<div class="text-center">
			<p class="font-mono text-fog">Agent not found</p>
			<a
				href={resolve('/roll')}
				class="mt-4 inline-block font-mono text-sm text-moss hover:text-mist"
			>
				Return to Roll of Arms
			</a>
		</div>
	</div>
{/if}
