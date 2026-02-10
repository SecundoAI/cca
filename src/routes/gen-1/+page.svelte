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
					>TINCTURES</span
				>
			</div>
			<div class="border-t border-border"></div>

			{#each allTinctures as tincture (tincture.key)}
				<div class="flex items-center gap-4 px-4 py-3 md:gap-6 md:px-6 md:py-4">
					<div class="flex h-10 w-10 shrink-0 items-center justify-center md:h-[60px] md:w-[60px]">
						<div class="h-6 w-6 md:h-8 md:w-8" style="background-color: {tincture.hex};"></div>
					</div>
					<span
						class="min-w-0 flex-1 truncate font-mono text-sm font-extralight text-text md:text-2xl"
					>
						{tincture.name}
					</span>
					<span class="font-mono text-xs text-text-muted md:text-sm">
						{tincture.type === 'metal' ? 'Metal' : 'Colour'} · {tincture.oklch}
					</span>
				</div>
				<div class="border-t border-border"></div>
			{/each}

			<div class="px-4 py-3 md:px-6 md:py-4">
				<span class="font-mono text-xs tracking-widest text-text-muted uppercase md:text-sm"
					>SHIELDS</span
				>
			</div>
			<div class="border-t border-border"></div>

			{#each shieldNames as name, i (name)}
				<div class="flex items-center gap-4 px-4 py-3 md:gap-6 md:px-6 md:py-4">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						viewBox="0 0 100 100"
						class="h-10 w-10 shrink-0 md:h-[60px] md:w-[60px]"
					>
						<path
							d={getShieldPath(i)}
							fill="rgba(255,255,255,0.12)"
							stroke="rgba(255,255,255,0.25)"
							stroke-width="2"
						/>
					</svg>
					<span
						class="min-w-0 flex-1 truncate font-mono text-sm font-extralight text-text md:text-2xl"
					>
						{name}
					</span>
				</div>
				<div class="border-t border-border"></div>
			{/each}

			<div class="px-4 py-3 md:px-6 md:py-4">
				<span class="font-mono text-xs tracking-widest text-text-muted uppercase md:text-sm"
					>FIELD DIVISIONS</span
				>
			</div>
			<div class="border-t border-border"></div>

			{#each DIVISIONS as division, i (division)}
				{@const clipId = `gen1-div-clip-${i}`}
				<div class="flex items-center gap-4 px-4 py-3 md:gap-6 md:px-6 md:py-4">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						viewBox="0 0 100 100"
						class="h-10 w-10 shrink-0 md:h-[60px] md:w-[60px]"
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
						<path d={heaterPath} fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="2" />
					</svg>
					<span
						class="min-w-0 flex-1 truncate font-mono text-sm font-extralight text-text md:text-2xl"
					>
						{divisionNames[division]}
					</span>
				</div>
				<div class="border-t border-border"></div>
			{/each}

			<div class="px-4 py-3 md:px-6 md:py-4">
				<span class="font-mono text-xs tracking-widest text-text-muted uppercase md:text-sm"
					>CHARGES</span
				>
			</div>
			<div class="border-t border-border"></div>

			{#each CHARGE_NAMES as name, i (name)}
				{@const clipId = `gen1-charge-clip-${i}`}
				<div class="flex items-center gap-4 px-4 py-3 md:gap-6 md:px-6 md:py-4">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						viewBox="0 0 100 100"
						class="h-10 w-10 shrink-0 md:h-[60px] md:w-[60px]"
					>
						<defs>
							<clipPath id={clipId}>
								<path d={heaterPath} />
							</clipPath>
						</defs>
						<path d={heaterPath} fill={TINCTURES.sable.hex} clip-path="url(#{clipId})" />
						<path
							d={generateChargePreview(i, 50, 50)}
							fill={TINCTURES.or.hex}
							stroke={TINCTURES.sable.hex}
							stroke-width="1.5"
							stroke-linejoin="round"
							clip-path="url(#{clipId})"
						/>
						<path d={heaterPath} fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="2" />
					</svg>
					<span
						class="min-w-0 flex-1 truncate font-mono text-sm font-extralight text-text md:text-2xl"
					>
						{name}
					</span>
				</div>
				<div class="border-t border-border"></div>
			{/each}

			<div class="hidden border-t border-border md:block"></div>
		</div>
	</section>
</div>

<ClaimArms />
