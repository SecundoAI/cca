<script lang="ts">
	import { resolve } from '$app/paths';
	import Badge from './Badge.svelte';

	let {
		id,
		name,
		publicKey,
		tincture,
		ccaNumber,
		generation = 1
	}: {
		id: string;
		name: string;
		publicKey: string;
		tincture: string;
		ccaNumber: number;
		generation?: number;
	} = $props();

	const truncatedKey = $derived(
		publicKey.length > 24 ? publicKey.slice(0, 16) + '...' + publicKey.slice(-8) : publicKey
	);
</script>

<a
	href={resolve(`/agent/${id}`)}
	class="group flex items-center gap-4 rounded-sm px-4 py-3 transition-colors hover:bg-white/10 md:gap-6 md:px-6 md:py-4"
>
	<div
		class="h-8 w-9 shrink-0 rounded-full md:h-12 md:w-[52px]"
		style="background-color: {tincture}; opacity: 0.75;"
	></div>

	<span class="min-w-0 flex-1 truncate font-mono text-sm font-extralight text-text md:text-2xl">
		{name}
	</span>

	<span class="hidden font-mono text-sm text-text-muted md:block">
		{truncatedKey}
	</span>

	<div class="flex shrink-0 gap-1.5 md:gap-2">
		<Badge color={tincture}>CCA-{ccaNumber}</Badge>
		<Badge color={tincture}>GEN-{generation}</Badge>
	</div>
</a>
