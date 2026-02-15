<script lang="ts">
	import { resolve } from '$app/paths';
	import { captureExceptionWithContext } from '$lib/sentry';
	import { generateSigilFromKey } from '$lib/sigil';
	import Badge from './Badge.svelte';
	import Sigil from './Sigil.svelte';

	let {
		name,
		publicKey,
		ccaNumber,
		generation = 1
	}: {
		name: string;
		publicKey: string;
		ccaNumber: number;
		generation?: number;
	} = $props();

	let accentColor: string | null = $state(null);

	$effect(() => {
		let stale = false;
		generateSigilFromKey(publicKey)
			.then((sigil) => {
				if (!stale) accentColor = sigil.accentColor;
			})
			.catch((error) => {
				if (!stale) {
					console.error(error);
					captureExceptionWithContext(error, {
						feature: 'sigil',
						action: 'generate_list_item_sigil',
						route: '/roll',
						agentId: String(ccaNumber)
					});
				}
			});
		return () => {
			stale = true;
		};
	});

	const truncatedKey = $derived(
		publicKey.length > 24 ? publicKey.slice(0, 16) + '...' + publicKey.slice(-8) : publicKey
	);
</script>

<a
	href={resolve(`/agent/${ccaNumber}`)}
	class="group flex items-center gap-4 rounded-sm px-4 py-3 transition-colors hover:bg-white/10 md:gap-6 md:px-6 md:py-4"
>
	<Sigil
		key={publicKey}
		size={48}
		class="h-8 w-8 shrink-0 md:h-12 md:w-12"
		label="Heraldic sigil for {name}"
	/>

	<span class="min-w-0 flex-1 truncate font-mono text-sm font-extralight text-text md:text-2xl">
		{name}
	</span>

	<span class="hidden font-mono text-sm text-text-muted md:block">
		{truncatedKey}
	</span>

	<div class="flex shrink-0 gap-1.5 md:gap-2">
		<Badge color={accentColor ?? 'accent'}>CCA-{ccaNumber}</Badge>
		<Badge color={accentColor ?? 'accent'}>Gen-{generation}</Badge>
	</div>
</a>
