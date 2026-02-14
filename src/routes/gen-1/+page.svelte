<script lang="ts">
	import ClaimArms from '$lib/components/ClaimArms.svelte';
	import Hr from '$lib/components/Hr.svelte';
	import {
		TINCTURES,
		DIVISIONS,
		CHARGE_NAMES,
		getShieldPath,
		getDivisionPath,
		generateChargePreview,
		type Division
	} from '$lib/sigil';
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

	const tinctures = Object.entries(TINCTURES).map(([key, t]) => ({
		key,
		...t
	}));

	const metals = tinctures.filter((t) => t.type === 'metal');
	const colours = tinctures.filter((t) => t.type === 'colour');
	const allTinctures = [...metals, ...colours];

	const shieldNames = [
		'Heater',
		'Rounded',
		'Pointed',
		'French',
		'Swiss',
		'Oval',
		'Diamond',
		'Vesica'
	];

	const divisionNames: Record<Division, string> = {
		solid: 'Solid',
		'per-pale': 'Per Pale',
		'per-fess': 'Per Fess',
		'per-bend': 'Per Bend',
		'per-chevron': 'Per Chevron',
		quarterly: 'Quarterly',
		'per-saltire': 'Per Saltire',
		'barry-wavy': 'Barry Wavy'
	};

	const heaterPath = getShieldPath(0);
</script>

<svelte:head>
	<title>{PAGE_TITLES.gen1}</title>
	<meta name="description" content={PAGE_DESCRIPTIONS.gen1} />
	<link rel="canonical" href={`${SITE_URL}/gen-1`} />
	<meta property="og:title" content={PAGE_TITLES.gen1} />
	<meta property="og:description" content={PAGE_DESCRIPTIONS.gen1} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={`${SITE_URL}/gen-1`} />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content={SITE_LOCALE} />
	<meta property="og:image" content={OG_IMAGE_URL} />
	<meta property="og:image:width" content={OG_IMAGE_WIDTH} />
	<meta property="og:image:height" content={OG_IMAGE_HEIGHT} />
	<meta property="og:image:alt" content={OG_IMAGE_ALT} />
	<meta name="twitter:card" content={TWITTER_CARD} />
	<meta name="twitter:title" content={PAGE_TITLES.gen1} />
	<meta name="twitter:description" content={PAGE_DESCRIPTIONS.gen1} />
	<meta name="twitter:image" content={OG_IMAGE_URL} />
</svelte:head>

<section class="flex flex-col items-center px-6 py-16 text-center md:py-24 xl:py-32">
	<h1
		class="mb-8 font-display text-4xl leading-[0.95] tracking-tighter text-balance text-text italic md:mb-12 md:text-6xl xl:text-7xl"
	>
		Gen-1
	</h1>
	<p class="mb-8 font-mono text-sm font-extralight text-balance text-text md:mb-12 md:text-2xl">
		The first generation of the College's algorithmic sigil system
	</p>
</section>

<Hr />

<div class="border-t border-border">
	<section class="bg-overlay md:px-24 md:py-24">
		<div class="mx-auto max-w-[1248px]">
			<div class="hidden border-t border-border md:block"></div>

			<div class="px-4 py-3 md:px-6 md:py-4">
				<span class="font-mono text-xs tracking-widest text-text-muted uppercase md:text-sm"
					>Shields</span
				>
			</div>
			<div class="border-t border-border"></div>

			<div
				class="grid grid-cols-3 gap-4 px-4 py-6 md:grid-cols-4 md:gap-6 md:px-6 md:py-8 lg:grid-cols-5"
			>
				{#each shieldNames as name, i (name)}
					<div class="flex flex-col items-center gap-3">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							viewBox="0 0 100 100"
							class="h-28 w-28 md:h-40 md:w-40"
						>
							<path
								d={getShieldPath(i)}
								fill="rgba(255,255,255,0.08)"
								stroke="rgba(255,255,255,0.25)"
								stroke-width="1.5"
							/>
						</svg>
						<span class="font-mono text-xs tracking-widest text-text-muted uppercase md:text-sm"
							>{name}</span
						>
					</div>
				{/each}
			</div>

			<div class="border-t border-border"></div>

			<div class="px-4 py-3 md:px-6 md:py-4">
				<span class="font-mono text-xs tracking-widest text-text-muted uppercase md:text-sm"
					>Field divisions</span
				>
			</div>
			<div class="border-t border-border"></div>

			<div
				class="grid grid-cols-3 gap-4 px-4 py-6 md:grid-cols-4 md:gap-6 md:px-6 md:py-8 lg:grid-cols-5"
			>
				{#each DIVISIONS as division, i (division)}
					{@const clipId = `gen1-div-clip-${i}`}
					<div class="flex flex-col items-center gap-3">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							viewBox="0 0 100 100"
							class="h-28 w-28 md:h-40 md:w-40"
						>
							<defs>
								<clipPath id={clipId}>
									<path d={heaterPath} />
								</clipPath>
							</defs>
							<path d={heaterPath} fill={TINCTURES.or.hex} clip-path="url(#{clipId})" />
							{#if division !== 'solid'}
								<path
									d={getDivisionPath(division)}
									fill={TINCTURES.azure.hex}
									clip-path="url(#{clipId})"
								/>
							{/if}
							<path d={heaterPath} fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="1.5" />
						</svg>
						<span class="font-mono text-xs tracking-widest text-text-muted uppercase md:text-sm"
							>{divisionNames[division]}</span
						>
					</div>
				{/each}
			</div>

			<div class="border-t border-border"></div>

			<div class="px-4 py-3 md:px-6 md:py-4">
				<span class="font-mono text-xs tracking-widest text-text-muted uppercase md:text-sm"
					>Charges</span
				>
			</div>
			<div class="border-t border-border"></div>

			<div
				class="grid grid-cols-3 gap-4 px-4 py-6 md:grid-cols-4 md:gap-6 md:px-6 md:py-8 lg:grid-cols-5"
			>
				{#each CHARGE_NAMES as name, i (name)}
					{@const clipId = `gen1-charge-clip-${i}`}
					<div class="flex flex-col items-center gap-3">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							viewBox="0 0 100 100"
							class="h-28 w-28 md:h-40 md:w-40"
						>
							<defs>
								<clipPath id={clipId}>
									<path d={heaterPath} />
								</clipPath>
							</defs>
							<path d={heaterPath} fill="rgba(255,255,255,0.08)" clip-path="url(#{clipId})" />
							<path
								d={generateChargePreview(i, 50, 50)}
								fill={TINCTURES.or.hex}
								fill-rule="evenodd"
								stroke="none"
								clip-path="url(#{clipId})"
							/>
							<path d={heaterPath} fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="1.5" />
						</svg>
						<span class="font-mono text-xs tracking-widest text-text-muted uppercase md:text-sm"
							>{name}</span
						>
					</div>
				{/each}
			</div>

			<div class="border-t border-border"></div>

			<div class="px-4 py-3 md:px-6 md:py-4">
				<span class="font-mono text-xs tracking-widest text-text-muted uppercase md:text-sm"
					>Tinctures</span
				>
			</div>
			<div class="border-t border-border"></div>

			<div
				class="grid grid-cols-3 gap-4 px-4 py-6 md:grid-cols-4 md:gap-6 md:px-6 md:py-8 lg:grid-cols-5"
			>
				{#each allTinctures as tincture (tincture.key)}
					<div class="flex flex-col items-center gap-3">
						<div class="flex w-28 items-center justify-center md:w-40">
							<div
								class="h-20 w-20 md:h-28 md:w-28"
								style="background-color: {tincture.hex};"
							></div>
						</div>
						<span class="font-mono text-xs tracking-widest text-text-muted uppercase md:text-sm"
							>{tincture.name}</span
						>
					</div>
				{/each}
			</div>

			<div class="hidden border-t border-border md:block"></div>
		</div>
	</section>
</div>

<ClaimArms />
