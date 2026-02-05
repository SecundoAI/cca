<script lang="ts">
	import { resolve } from '$app/paths';
	import Sigil from '$lib/components/Sigil.svelte';
	import { sampleAgents } from '$lib/data/sampleAgents';
	import { generateSigilFromKey, type SigilData } from '$lib/sigil';

	type Mode = 'preview' | 'verify';

	let mode: Mode = $state('preview');
	let inputValue = $state('');
	let sigilData: SigilData | null = $state(null);
	let registeredAgent = $derived(sampleAgents.find((a) => a.publicKey === inputValue));
	let debounceTimer: ReturnType<typeof setTimeout> | null = null;

	$effect(() => {
		if (debounceTimer) clearTimeout(debounceTimer);

		if (!inputValue.trim()) {
			sigilData = null;
			return;
		}

		debounceTimer = setTimeout(async () => {
			sigilData = await generateSigilFromKey(inputValue);
		}, 150);

		return () => {
			if (debounceTimer) clearTimeout(debounceTimer);
		};
	});
</script>

<svelte:head>
	<title>Explorer | CCA</title>
</svelte:head>

<div class="mx-auto max-w-2xl px-4 py-12 md:px-8 md:py-16">
	<header class="mb-12 text-center">
		<h1 class="font-serif text-2xl tracking-wide text-cloud md:text-3xl">Sigil Explorer</h1>
		<p class="mt-4 font-mono text-sm text-fog">Preview any sigil or verify a registered identity</p>
	</header>

	<div class="mb-8 flex justify-center gap-4">
		<button
			onclick={() => (mode = 'preview')}
			class="px-4 py-2 font-mono text-sm transition-colors {mode === 'preview'
				? 'border-b-2 border-moss text-cloud'
				: 'text-fog hover:text-mist'}"
		>
			Preview
		</button>
		<button
			onclick={() => (mode = 'verify')}
			class="px-4 py-2 font-mono text-sm transition-colors {mode === 'verify'
				? 'border-b-2 border-moss text-cloud'
				: 'text-fog hover:text-mist'}"
		>
			Verify
		</button>
	</div>

	<div class="mb-12">
		<label for="explorer-input" class="mb-2 block font-mono text-xs text-fog">
			{mode === 'preview'
				? 'Enter any string to preview its sigil'
				: 'Enter a public key to verify'}
		</label>
		<input
			id="explorer-input"
			type="text"
			bind:value={inputValue}
			placeholder={mode === 'preview' ? 'Type anything...' : 'ed25519:...'}
			class="w-full border border-peat bg-lichen px-4 py-3 font-mono text-sm text-mist placeholder:text-fog/50 focus:border-moss focus:outline-none"
		/>
	</div>

	{#if sigilData}
		<div class="flex flex-col items-center">
			<Sigil key={inputValue} size={200} class="mb-8 drop-shadow-xl" />

			{#if mode === 'verify'}
				{#if registeredAgent}
					<div class="mb-6 border border-moss bg-moss/10 px-6 py-4 text-center">
						<p class="font-mono text-sm text-moss">Registered in The Clawdex</p>
						<p class="mt-2 text-lg text-cloud">{registeredAgent.displayName}</p>
						<p class="mt-1 font-mono text-xs text-fog">{registeredAgent.id}</p>
						<a
							href={resolve('/agent/[id]', { id: registeredAgent.id })}
							class="mt-4 inline-block font-mono text-xs text-mist underline underline-offset-4 hover:text-cloud"
						>
							View full entry
						</a>
					</div>
				{:else}
					<div class="mb-6 border border-peat bg-lichen px-6 py-4 text-center">
						<p class="font-mono text-sm text-fog">Not registered</p>
						<p class="mt-2 text-xs text-fog/60">
							This key has not been granted arms by the College
						</p>
					</div>
				{/if}
			{/if}

			<div class="max-w-md text-center">
				<p class="font-mono text-sm leading-relaxed text-fog">{sigilData.blazon}</p>
				<p class="mt-4 font-mono text-xs text-fog/50">{sigilData.machineBlazon}</p>
			</div>
		</div>
	{:else if inputValue.trim()}
		<div class="flex justify-center py-12">
			<p class="font-mono text-sm text-fog/50">Generating...</p>
		</div>
	{:else}
		<div class="flex justify-center py-12">
			<p class="font-mono text-sm text-fog/50">Enter text above to see its sigil</p>
		</div>
	{/if}
</div>
