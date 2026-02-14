<script lang="ts">
	import { monoFont } from '$lib/stores/monoFont.svelte';

	function handleFontChange(event: Event) {
		const target = event.currentTarget;
		if (!(target instanceof HTMLSelectElement)) return;
		monoFont.switchTo(target.value);
	}
</script>

<div
	class="fixed right-3 bottom-3 z-50 flex items-center gap-2 border border-border bg-overlay-dark px-3 py-2 backdrop-blur-sm md:right-6 md:bottom-6"
>
	<label
		for="mono-font-select"
		class="font-mono text-[10px] tracking-widest text-accent uppercase md:text-xs">Mono</label
	>
	<select
		id="mono-font-select"
		value={monoFont.current}
		onchange={handleFontChange}
		class="font-mono text-[10px] tracking-widest text-text uppercase outline-none md:text-xs"
	>
		{#each monoFont.options as option (option.id)}
			<option value={option.id} class="bg-[#1f2526] text-text">
				{option.label}
			</option>
		{/each}
	</select>
</div>
