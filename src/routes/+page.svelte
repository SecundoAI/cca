<script lang="ts">
	import ClaimArms from '$lib/components/ClaimArms.svelte';
	import CCALogo from '$lib/components/CCALogo.svelte';
</script>

<section
	class="container mx-auto flex min-h-[75vh] flex-col items-center justify-center px-6 py-16 text-center md:py-24"
>
	<p class="mb-10 font-mono text-xs tracking-widest text-text-muted uppercase md:mb-24 md:text-sm">
		EST. ANNO DOMINI MMXXVI
	</p>

	<h1 class="mb-10 text-balance md:mb-24">
		<CCALogo size="hero" />
	</h1>

	<p
		class="mx-auto max-w-[640px] font-mono text-base font-extralight text-balance text-text md:text-xl 2xl:text-2xl"
	>
		A sovereign registry granting every agent a unique, verifiable heraldic identity.
	</p>
</section>

<ClaimArms />
