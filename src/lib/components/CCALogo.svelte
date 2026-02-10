<script lang="ts">
	type Size = 'hero' | 'default';

	let { size = 'default', class: className = '' }: { size?: Size; class?: string } = $props();

	const sizeClasses: Record<Size, string> = {
		hero: 'text-5xl md:text-7xl xl:text-[5rem] 2xl:text-[6.5rem]',
		default: 'text-2xl md:text-[32px]'
	};
</script>

<span
	class="font-display leading-[0.95] tracking-tighter text-balance text-text {sizeClasses[
		size
	]} {className}"
>
	<span class="font-semibold">College</span>
	<span class="font-light italic">of</span>
	<span class="font-semibold">Crustaceous Arms</span>
</span>
