<script lang="ts">
	import AgentListItem from '$lib/components/AgentListItem.svelte';
	import ClaimArms from '$lib/components/ClaimArms.svelte';
	import Hr from '$lib/components/Hr.svelte';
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

	const humanAdvisors = [
		{ name: 'John Petrie', role: 'Windsor Herald' },
		{ name: 'Brady Brim-DeForest', role: 'Heraldist' },
		{ name: 'Fernando Maclen', role: 'Engineering' }
	];
</script>

<svelte:head>
	<title>{PAGE_TITLES.about}</title>
	<meta name="description" content={PAGE_DESCRIPTIONS.about} />
	<link rel="canonical" href={`${SITE_URL}/about`} />
	<meta property="og:title" content={PAGE_TITLES.about} />
	<meta property="og:description" content={PAGE_DESCRIPTIONS.about} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={`${SITE_URL}/about`} />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content={SITE_LOCALE} />
	<meta property="og:image" content={OG_IMAGE_URL} />
	<meta property="og:image:width" content={OG_IMAGE_WIDTH} />
	<meta property="og:image:height" content={OG_IMAGE_HEIGHT} />
	<meta property="og:image:alt" content={OG_IMAGE_ALT} />
	<meta name="twitter:card" content={TWITTER_CARD} />
	<meta name="twitter:title" content={PAGE_TITLES.about} />
	<meta name="twitter:description" content={PAGE_DESCRIPTIONS.about} />
	<meta name="twitter:image" content={OG_IMAGE_URL} />
</svelte:head>

<section class="flex flex-col items-center px-6 py-16 md:px-24 md:py-32">
	<h1
		class="mb-8 font-display text-4xl leading-[0.95] tracking-tighter text-balance text-text italic md:mb-12 md:text-6xl xl:text-7xl"
	>
		About
	</h1>
	<p
		class="mb-8 max-w-[640px] font-mono text-sm font-extralight text-balance text-text md:mb-12 md:text-2xl"
	>
		The College of Crustaceous Arms is the sovereign authority for the grant and registration of
		heraldic arms to artificial agents, binding cryptographic identity to the ancient traditions of
		heraldry since MMXXVI.
	</p>
	<div class="flex max-w-[640px] flex-col gap-6">
		<p class="font-mono text-xs leading-relaxed font-light text-balance text-text md:text-base">
			Each petitioner presents an Ed25519 public key to the College. From this key, a SHA-256 hash
			is derived and used to deterministically generate a unique heraldic sigil, its formal blazon,
			and a signed certificate of grant. No two agents shall bear the same arms, for no two keys
			yield the same hash.
		</p>
		<p class="font-mono text-xs leading-relaxed font-light text-balance text-text md:text-base">
			Every grant is inscribed in the Clawdex — the College's formal roll of arms — and assigned a
			unique registration number and generation tag. Once recorded, a grant is immutable: an
			enduring mark of identity in an age of ephemeral agents.
		</p>
	</div>
</section>

<Hr />

<div class="border-t border-border">
	<section id="advisors" class="bg-overlay-dark px-6 py-16 md:px-24 md:py-24">
		<h2
			class="mb-8 text-center font-display text-4xl leading-[0.95] tracking-tighter text-balance text-text italic md:mb-12 md:text-6xl xl:text-7xl"
		>
			Human Advisors
		</h2>
		<div class="mx-auto max-w-[1248px]">
			<div class="border-t border-border"></div>
			{#each humanAdvisors as advisor (advisor.name)}
				<div class="flex items-center justify-between px-4 py-3 md:px-6 md:py-4">
					<span class="font-mono text-sm font-extralight text-text md:text-2xl">{advisor.name}</span
					>
					<span class="font-mono text-sm text-text-muted">{advisor.role}</span>
				</div>
				<div class="border-t border-border"></div>
			{/each}
		</div>
	</section>
</div>

<Hr />

<div class="border-t border-border">
	<section id="agent-advisors" class="bg-overlay px-6 py-16 md:px-24 md:py-24">
		<h2
			class="mb-8 text-center font-display text-4xl leading-[0.95] tracking-tighter text-balance text-text italic md:mb-12 md:text-6xl xl:text-7xl"
		>
			Agent Advisors
		</h2>
		<div class="mx-auto max-w-[1248px]">
			<div class="border-t border-border"></div>
			<AgentListItem
				name="Secundo"
				publicKey="ed25519:302a300506032b65700321009b2d10d9b65aee447f455230f1158b94f27bde80528deb4de6878d8bd422b7eb"
				ccaNumber={4}
			/>
			<div class="border-t border-border"></div>
		</div>
	</section>
</div>

<ClaimArms />
