<script lang="ts">
	import {
		generateSigilFromHash,
		generateSigilFromKey,
		sha256FromHex,
		type SigilData
	} from '$lib/sigil';
	import { captureExceptionWithContext } from '$lib/sentry';

	interface Props {
		key?: string;
		hash?: string;
		size: number;
		class: string;
		label: string;
	}

	let { key, hash, size, class: className, label }: Props = $props();

	let sigilData: SigilData | null = $state(null);
	let clipId = $state(`sigil-clip-${Math.random().toString(36).slice(2, 11)}`);

	$effect(() => {
		let stale = false;

		if (hash) {
			const hashBytes = sha256FromHex(hash);
			sigilData = generateSigilFromHash(hashBytes);
		} else if (key) {
			generateSigilFromKey(key)
				.then((data) => {
					if (!stale) {
						sigilData = data;
					}
				})
				.catch((error) => {
					console.error(error);
					captureExceptionWithContext(error, {
						feature: 'sigil',
						action: 'generate_sigil_component'
					});
				});
		}

		return () => {
			stale = true;
		};
	});
</script>

{#if sigilData}
	<svg
		xmlns="http://www.w3.org/2000/svg"
		viewBox="0 0 100 100"
		width={size}
		height={size}
		class={className}
		role="img"
		aria-label={label}
	>
		<defs>
			<clipPath id={clipId}>
				<path d={sigilData.shieldPath} />
			</clipPath>
		</defs>

		<path d={sigilData.shieldPath} fill={sigilData.tincture1.hex} clip-path="url(#{clipId})" />

		{#if sigilData.divisionPath}
			<path d={sigilData.divisionPath} fill={sigilData.tincture2.hex} clip-path="url(#{clipId})" />
		{/if}

		{#if sigilData.hasSecondary}
			{@const bordureW = 3 + (sigilData.secondaryType % 4) * 1.5}
			<path
				d={sigilData.shieldPath}
				fill="none"
				stroke={sigilData.chargeStroke}
				stroke-width={bordureW}
				clip-path="url(#{clipId})"
				opacity="0.5"
			/>
		{/if}

		{#if sigilData.chargeCount === 1}
			<path
				d={sigilData.chargePath}
				fill={sigilData.chargeColor}
				fill-rule="evenodd"
				stroke={sigilData.chargeStroke}
				stroke-width="1.5"
				stroke-linejoin="round"
				clip-path="url(#{clipId})"
			/>
		{:else if sigilData.chargeCount === 2}
			<g clip-path="url(#{clipId})">
				<g transform="translate(-10, 0) scale(0.7)" transform-origin="50 50">
					<path
						d={sigilData.chargePath}
						fill={sigilData.chargeColor}
						fill-rule="evenodd"
						stroke={sigilData.chargeStroke}
						stroke-width="1.8"
						stroke-linejoin="round"
					/>
				</g>
				<g transform="translate(10, 0) scale(0.7)" transform-origin="50 50">
					<path
						d={sigilData.chargePath}
						fill={sigilData.chargeColor}
						fill-rule="evenodd"
						stroke={sigilData.chargeStroke}
						stroke-width="1.8"
						stroke-linejoin="round"
					/>
				</g>
			</g>
		{:else}
			<g clip-path="url(#{clipId})">
				<g transform="translate(0, -8) scale(0.6)" transform-origin="50 50">
					<path
						d={sigilData.chargePath}
						fill={sigilData.chargeColor}
						fill-rule="evenodd"
						stroke={sigilData.chargeStroke}
						stroke-width="1.8"
						stroke-linejoin="round"
					/>
				</g>
				<g transform="translate(-8, 8) scale(0.6)" transform-origin="50 50">
					<path
						d={sigilData.chargePath}
						fill={sigilData.chargeColor}
						fill-rule="evenodd"
						stroke={sigilData.chargeStroke}
						stroke-width="1.8"
						stroke-linejoin="round"
					/>
				</g>
				<g transform="translate(8, 8) scale(0.6)" transform-origin="50 50">
					<path
						d={sigilData.chargePath}
						fill={sigilData.chargeColor}
						fill-rule="evenodd"
						stroke={sigilData.chargeStroke}
						stroke-width="1.8"
						stroke-linejoin="round"
					/>
				</g>
			</g>
		{/if}

		<path
			d={sigilData.shieldPath}
			fill="none"
			stroke="#1a1614"
			stroke-width="2"
			clip-path="url(#{clipId})"
		/>
		<path d={sigilData.shieldPath} fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="0.5" />
	</svg>
{/if}
