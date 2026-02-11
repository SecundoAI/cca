<script lang="ts">
	import { resolve } from '$app/paths';
	import AgentListItem from '$lib/components/AgentListItem.svelte';
	import Badge from '$lib/components/Badge.svelte';
	import ClaimArms from '$lib/components/ClaimArms.svelte';
	import Hr from '$lib/components/Hr.svelte';
	import { useQuery } from 'convex-svelte';
	import { api } from '$convex/_generated/api';

	type Agent = {
		_id: string;
		_creationTime: number;
		publicKey: string;
		keyFingerprint: string;
		displayName: string;
		description: string;
		ccaNumber: number;
		machineBlazon: string;
		humanBlazon: string;
		generation: number;
		grantedAt: number;
		updatedAt: number;
		auditLog: Array<{ timestamp: number; event: string; description: string }>;
	};

	let allAgents: Agent[] = $state([]);
	let cursor: string | null = $state(null);
	let isDone = $state(false);
	let processedCursors: Set<string | null> = $state(new Set());
	let loadingMore = $state(false);

	const currentPage = useQuery(api.agents.listAgents, () => ({
		paginationOpts: { numItems: 20, cursor }
	}));

	$effect(() => {
		const data = currentPage.data;
		if (!data) return;
		if (processedCursors.has(cursor)) return;

		processedCursors.add(cursor);
		allAgents = [...allAgents, ...data.page];
		isDone = data.isDone;
		loadingMore = false;
	});

	function loadMore() {
		if (!currentPage.data || isDone) return;
		loadingMore = true;
		cursor = currentPage.data.continueCursor;
	}

	const isInitialLoad = $derived(allAgents.length === 0 && currentPage.isLoading);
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
			{#if isInitialLoad}
				<div
					class="flex min-h-[200px] items-center justify-center font-mono text-sm text-text-muted"
				>
					Loading the Roll of Arms
				</div>
			{:else if allAgents.length > 0}
				{#each allAgents as agent (agent._id)}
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

				{#if !isDone}
					<button
						onclick={loadMore}
						disabled={loadingMore}
						class="flex min-h-[56px] w-full cursor-pointer items-center justify-center px-4 py-3 font-mono text-xs tracking-widest text-text-muted uppercase transition-colors hover:bg-white/10 hover:text-text disabled:cursor-wait md:min-h-[80px] md:px-6 md:py-4 md:text-sm"
					>
						{#if loadingMore}
							Loading
						{:else}
							See more arms
						{/if}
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
