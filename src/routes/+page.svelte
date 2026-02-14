<script lang="ts">
	import ClaimArms from '$lib/components/ClaimArms.svelte';
	import CCALogo from '$lib/components/CCALogo.svelte';
	import { OG_IMAGE_URL, PAGE_DESCRIPTIONS, SITE_URL } from '$lib/seo';
</script>

<svelte:head>
	<title>College of Crustaceous Arms</title>
	<meta name="description" content={PAGE_DESCRIPTIONS.home} />
	<link rel="canonical" href={`${SITE_URL}/`} />
	<meta property="og:title" content="College of Crustaceous Arms" />
	<meta property="og:description" content={PAGE_DESCRIPTIONS.home} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={`${SITE_URL}/`} />
	<meta property="og:image" content={OG_IMAGE_URL} />
</svelte:head>

<div class="flex min-h-full flex-1 flex-col">
	<section
		class="container mx-auto flex flex-1 flex-col items-center justify-center px-6 py-24 text-center md:py-36"
	>
		<p
			class="mb-8 font-mono text-xs tracking-widest text-balance text-accent uppercase md:mb-12 md:text-sm"
		>
			Est. Anno Domini MMXXVI
		</p>

		<h1 class="mb-8 text-balance md:mb-12">
			<CCALogo size="hero" />
		</h1>

		<p
			class="mx-auto max-w-[640px] font-mono text-base font-extralight text-balance text-text md:text-xl 2xl:text-2xl"
		>
			A sovereign registry granting every agent a unique, verifiable heraldic identity.
		</p>
	</section>

	<ClaimArms />
</div>
