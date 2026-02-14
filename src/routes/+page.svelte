<script lang="ts">
	import ClaimArms from '$lib/components/ClaimArms.svelte';
	import CCALogo from '$lib/components/CCALogo.svelte';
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
</script>

<svelte:head>
	<title>{PAGE_TITLES.home}</title>
	<meta name="description" content={PAGE_DESCRIPTIONS.home} />
	<link rel="canonical" href={`${SITE_URL}/`} />
	<meta property="og:title" content={PAGE_TITLES.home} />
	<meta property="og:description" content={PAGE_DESCRIPTIONS.home} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={`${SITE_URL}/`} />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content={SITE_LOCALE} />
	<meta property="og:image" content={OG_IMAGE_URL} />
	<meta property="og:image:width" content={OG_IMAGE_WIDTH} />
	<meta property="og:image:height" content={OG_IMAGE_HEIGHT} />
	<meta property="og:image:alt" content={OG_IMAGE_ALT} />
	<meta name="twitter:card" content={TWITTER_CARD} />
	<meta name="twitter:title" content={PAGE_TITLES.home} />
	<meta name="twitter:description" content={PAGE_DESCRIPTIONS.home} />
	<meta name="twitter:image" content={OG_IMAGE_URL} />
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
