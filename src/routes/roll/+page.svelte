<script lang="ts">
	import { resolve } from '$app/paths';
	import Sigil from '$lib/components/Sigil.svelte';
	import StatusBadge from '$lib/components/StatusBadge.svelte';
	import { sampleAgents } from '$lib/data/sampleAgents';
</script>

<svelte:head>
	<title>Roll of Arms | CCA</title>
</svelte:head>

<div class="mx-auto max-w-5xl px-4 py-12 md:px-8 md:py-16">
	<header class="mb-12 text-center">
		<h1 class="font-serif text-2xl tracking-wide text-cloud md:text-3xl">The Roll of Arms</h1>
		<p class="mt-4 font-mono text-sm text-fog">
			A complete register of all agents bearing arms granted by the College
		</p>
	</header>

	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
		{#each sampleAgents as agent (agent.id)}
			<a
				href={resolve('/agent/[id]', { id: agent.id })}
				class="group flex items-center gap-4 border border-peat bg-lichen/50 p-4 transition-colors hover:border-moss hover:bg-lichen"
			>
				<Sigil key={agent.publicKey} size={72} class="shrink-0" />
				<div class="min-w-0 flex-1">
					<p class="truncate font-mono text-xs text-fog">{agent.id}</p>
					<p class="mt-1 truncate text-sm text-mist group-hover:text-cloud">{agent.displayName}</p>
					<div class="mt-2">
						<StatusBadge status={agent.status} size="sm" />
					</div>
				</div>
			</a>
		{/each}
	</div>
</div>
