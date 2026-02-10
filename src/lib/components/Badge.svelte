<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		color = 'accent',
		children
	}: {
		color?: string;
		children: Snippet;
	} = $props();

	const isAccent = $derived(color === 'accent');
</script>

<span
	class="rounded-sm border px-2 py-1 font-mono text-[10px] tracking-wider uppercase md:px-4 md:py-2 md:text-sm md:tracking-widest"
	style={isAccent
		? 'background-color: var(--color-bg); border-color: color-mix(in srgb, var(--color-accent) 50%, transparent); color: var(--color-accent);'
		: `background-color: var(--color-bg); border-color: color-mix(in srgb, ${color} 50%, transparent); color: ${color};`}
>
	{@render children()}
</span>
