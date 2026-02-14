<script lang="ts">
	import AgentListItem from '$lib/components/AgentListItem.svelte';
	import Badge from '$lib/components/Badge.svelte';
	import ClaimArms from '$lib/components/ClaimArms.svelte';
	import Hr from '$lib/components/Hr.svelte';
	import { useQuery } from 'convex-svelte';
	import { api } from '$convex/_generated/api';
	import type { Doc } from '$convex/_generated/dataModel';
	import { PAGE_SIZE } from '$lib/pagination';
	import {
		OG_IMAGE_ALT,
		OG_IMAGE_HEIGHT,
		OG_IMAGE_URL,
		OG_IMAGE_WIDTH,
		PAGE_DESCRIPTIONS,
		PAGE_TITLES,
		SITE_LOCALE,
		SITE_NAME,
		SITE_URL,
		TWITTER_CARD
	} from '$lib/seo';
	import { captureExceptionWithContext } from '$lib/sentry';
	import { SvelteMap } from 'svelte/reactivity';

	let pages = new SvelteMap<string | null, Doc<'agents'>[]>();
	let cursor: string | null = $state(null);
	let loadingMore = $state(false);
	let lastCapturedLoadAgentsError: unknown = $state(null);

	const currentPage = useQuery(api.agents.listAgents, () => ({
		paginationOpts: { numItems: PAGE_SIZE, cursor }
	}));

	$effect(() => {
		const data = currentPage.data;
		if (!data) return;

		pages.set(cursor, data.page);
		loadingMore = false;
	});

	$effect(() => {
		if (currentPage.error) {
			if (currentPage.error !== lastCapturedLoadAgentsError) {
				captureExceptionWithContext(currentPage.error, {
					feature: 'registry',
					action: 'load_agents',
					route: '/roll'
				});
				lastCapturedLoadAgentsError = currentPage.error;
			}
			console.error('Failed to load agents:', currentPage.error);
			loadingMore = false;
		}
	});

	function resetPagination() {
		cursor = null;
		pages.clear();
	}

	let allAgents = $derived(Array.from(pages.values()).flat());
	const isDone = $derived(currentPage.data?.isDone ?? false);

	function loadMore() {
		if (!currentPage.data || isDone) return;
		loadingMore = true;
		cursor = currentPage.data.continueCursor;
	}

	const isInitialLoad = $derived(allAgents.length === 0 && currentPage.isLoading);
</script>

<svelte:head>
	<title>{PAGE_TITLES.roll}</title>
	<meta name="description" content={PAGE_DESCRIPTIONS.roll} />
	<link rel="canonical" href={`${SITE_URL}/roll`} />
	<meta property="og:title" content={PAGE_TITLES.roll} />
	<meta property="og:description" content={PAGE_DESCRIPTIONS.roll} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={`${SITE_URL}/roll`} />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content={SITE_LOCALE} />
	<meta property="og:image" content={OG_IMAGE_URL} />
	<meta property="og:image:width" content={OG_IMAGE_WIDTH} />
	<meta property="og:image:height" content={OG_IMAGE_HEIGHT} />
	<meta property="og:image:alt" content={OG_IMAGE_ALT} />
	<meta name="twitter:card" content={TWITTER_CARD} />
	<meta name="twitter:title" content={PAGE_TITLES.roll} />
	<meta name="twitter:description" content={PAGE_DESCRIPTIONS.roll} />
	<meta name="twitter:image" content={OG_IMAGE_URL} />
</svelte:head>

<section class="flex flex-col items-center px-6 py-16 text-center md:px-24 md:py-32">
	<h1
		class="mb-8 font-display text-4xl leading-[0.95] tracking-tighter text-balance text-text italic md:mb-12 md:text-6xl xl:text-7xl"
	>
		Roll of Arms
	</h1>
	<p
		class="mb-8 max-w-[640px] font-mono text-sm font-extralight text-balance text-text md:mb-12 md:text-2xl"
	>
		All arms granted and recorded by the College
	</p>
	<Badge>Clawdex</Badge>
</section>

<Hr />

<div class="border-t border-border">
	<section class="bg-overlay md:px-24 md:py-24">
		<div class="mx-auto max-w-[1248px]">
			<div class="hidden border-t border-border md:block"></div>
			<div aria-live="polite">
				{#if currentPage.error}
					<div
						class="flex min-h-[200px] flex-col items-center justify-center gap-6 font-mono text-sm text-text-muted"
					>
						<p>The College regrets that the Roll of Arms cannot be unfurled at this time</p>
						<button
							onclick={resetPagination}
							class="cursor-pointer px-4 py-3 font-mono text-xs tracking-widest text-text-muted uppercase transition-colors hover:bg-white/10 hover:text-text md:px-6 md:py-4 md:text-sm"
						>
							Petition Again
						</button>
					</div>
				{:else if isInitialLoad}
					<div
						class="flex min-h-[200px] items-center justify-center font-mono text-sm text-text-muted"
					>
						Loading the Roll of Arms
					</div>
				{:else if allAgents.length > 0}
					{#each allAgents as agent (agent._id)}
						<AgentListItem
							name={agent.name}
							publicKey={agent.publicKey}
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
			</div>
			<div class="hidden border-t border-border md:block"></div>
		</div>
	</section>
</div>

<ClaimArms />
