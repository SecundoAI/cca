<script lang="ts">
	import Badge from '$lib/components/Badge.svelte';

	interface Props {
		status: number;
		title?: string;
	}

	const defaults: Record<number, string> = {
		403: 'Forbidden',
		404: 'Page not found',
		500: 'Internal error'
	};

	const fallback = 'An error occurred';

	let { status, title }: Props = $props();

	const displayTitle = $derived(title ?? defaults[status] ?? fallback);
</script>

<section class="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
	<h1 class="mb-8 font-display text-4xl tracking-tighter text-balance text-text italic md:text-6xl">
		{displayTitle}
	</h1>
	<div>
		<Badge>Error {status}</Badge>
	</div>
</section>
