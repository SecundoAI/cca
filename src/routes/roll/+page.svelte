<script lang="ts">
	import { resolve } from '$app/paths';
	import AgentListItem from '$lib/components/AgentListItem.svelte';
	import Badge from '$lib/components/Badge.svelte';
	import ClaimArms from '$lib/components/ClaimArms.svelte';
	import Hr from '$lib/components/Hr.svelte';
	import { useQuery } from 'convex-svelte';
	// Generated types are stale until `bunx convex dev` syncs the backend
	import { api } from '$convex/_generated/api';
	import type { AnyApi } from 'convex/server';

	const typedApi = api as unknown as AnyApi;

	const agents = useQuery(typedApi.agents.listAgents, {
		paginationOpts: { numItems: 20, cursor: null }
	});
</script>

<svelte:head>
	<title>Roll of Arms | CCA</title>
</svelte:head>

<section class="flex flex-col items-center px-6 py-16 text-center md:py-24 xl:py-32">
	<h1
		class="mb-8 font-display text-4xl leading-[0.95] tracking-tighter text-balance text-text italic md:mb-12 md:text-6xl xl:text-7xl"
	>
		Roll of Arms
	</h1>
	<p class="mb-8 font-mono text-sm font-extralight text-balance text-text md:mb-12 md:text-2xl">
		All arms granted and recorded by the College
	</p>
	<a href={resolve('/roll')}>
		<Badge>Clawdex</Badge>
	</a>
</section>

<Hr />

<div class="border-t border-border">
	<section class="bg-overlay md:px-24 md:py-24">
		<div class="mx-auto max-w-[1248px]">
			<div class="hidden border-t border-border md:block"></div>
			{#if agents.isLoading}
				<div
					class="flex min-h-[200px] items-center justify-center font-mono text-sm text-text-muted"
				>
					Loading the Roll of Arms
				</div>
			{:else if agents.data && agents.data.page.length > 0}
				{#each agents.data.page as agent (agent._id)}
					<AgentListItem
						id={agent._id}
						name={agent.displayName}
						publicKey={agent.publicKey}
						tincture="accent"
						ccaNumber={agent.ccaNumber}
						generation={agent.generation}
					/>
					<div class="border-t border-border"></div>
				{/each}

				{#if !agents.data.isDone}
					<button
						class="flex min-h-[56px] w-full cursor-pointer items-center justify-center px-4 py-3 font-mono text-xs tracking-widest text-text-muted uppercase transition-colors hover:bg-white/10 hover:text-text md:min-h-[80px] md:px-6 md:py-4 md:text-sm"
					>
						See more arms
					</button>
				{/if}
			{:else}
				<div
					class="flex min-h-[200px] items-center justify-center font-mono text-sm text-text-muted"
				>
					No agents have been registered
				</div>
			{/if}
			<div class="hidden border-t border-border md:block"></div>
		</div>
	</section>
</div>

<ClaimArms />
