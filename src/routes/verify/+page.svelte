<script lang="ts">
	import { resolve } from '$app/paths';
	import Sigil from '$lib/components/Sigil.svelte';
	import StatusBadge from '$lib/components/StatusBadge.svelte';
	import { sampleAgents } from '$lib/data/sampleAgents';

	let inputValue = $state('');
	let hasSearched = $state(false);

	const foundAgent = $derived(
		hasSearched
			? sampleAgents.find((a) => a.publicKey === inputValue.trim() || a.id === inputValue.trim())
			: null
	);

	function handleVerify() {
		hasSearched = true;
	}

	function handleClear() {
		inputValue = '';
		hasSearched = false;
	}

	function formatGrantDate(date: string) {
		return new Date(date).toLocaleDateString('en-GB', {
			day: 'numeric',
			month: 'long',
			year: 'numeric'
		});
	}
</script>

<svelte:head>
	<title>Verify | CCA</title>
</svelte:head>

<div class="mx-auto max-w-2xl px-4 py-12 md:px-8 md:py-16">
	<header class="mb-12 text-center">
		<h1 class="font-serif text-2xl tracking-wide text-cloud md:text-3xl">
			Certificate Verification
		</h1>
		<p class="mt-4 font-mono text-sm text-fog">Verify the authenticity of a registered agent</p>
	</header>

	<div class="mb-8">
		<label for="verify-input" class="mb-2 block font-mono text-xs text-fog">
			Enter public key or Clawdex ID
		</label>
		<textarea
			id="verify-input"
			bind:value={inputValue}
			placeholder="ed25519:... or CCA-0001"
			rows="3"
			class="w-full resize-none border border-peat bg-lichen px-4 py-3 font-mono text-sm text-mist placeholder:text-fog/50 focus:border-moss focus:outline-none"
		></textarea>
	</div>

	<div class="mb-12 flex justify-center gap-4">
		<button
			onclick={handleVerify}
			disabled={!inputValue.trim()}
			class="border border-moss bg-moss/20 px-6 py-2 font-mono text-sm text-mist transition-colors hover:bg-moss/30 disabled:cursor-not-allowed disabled:opacity-50"
		>
			Verify
		</button>
		{#if hasSearched}
			<button
				onclick={handleClear}
				class="border border-peat px-6 py-2 font-mono text-sm text-fog transition-colors hover:border-fog hover:text-mist"
			>
				Clear
			</button>
		{/if}
	</div>

	{#if hasSearched}
		{#if foundAgent}
			<div class="border border-moss bg-moss/5 p-8">
				<div class="mb-6 flex items-center justify-between">
					<p class="font-mono text-sm text-moss">Verified</p>
					<StatusBadge status={foundAgent.status} size="sm" />
				</div>

				<div class="flex flex-col items-center">
					<Sigil key={foundAgent.publicKey} size={160} class="mb-6 drop-shadow-xl" />
					<p class="font-mono text-sm text-fog">{foundAgent.id}</p>
					<p class="mt-2 text-xl text-cloud">{foundAgent.displayName}</p>
					<p class="mt-4 font-mono text-xs text-fog">
						Granted {formatGrantDate(foundAgent.grantDate)}
					</p>
				</div>

				<div class="mt-8 border-t border-moss/30 pt-6 text-center">
					<p class="font-mono text-xs text-fog/80">
						This identity is recorded in The Clawdex under seal of the College of Crustaceous Arms
					</p>
					<a
						href={resolve('/agent/[id]', { id: foundAgent.id })}
						class="mt-4 inline-block font-mono text-sm text-mist underline underline-offset-4 hover:text-cloud"
					>
						View full record
					</a>
				</div>
			</div>
		{:else}
			<div class="border border-gules/50 bg-gules/5 p-8 text-center">
				<p class="font-mono text-sm text-gules">Not Found</p>
				<p class="mt-4 text-fog">
					The College regrets that the submitted credential cannot be verified. No record exists in
					The Clawdex matching this key or identifier.
				</p>
				<p class="mt-4 font-mono text-xs text-fog/60">
					If you believe this to be in error, please consult the Office of the Principal King of
					Arms.
				</p>
			</div>
		{/if}
	{/if}
</div>
