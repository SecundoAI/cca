<script lang="ts">
	import Sigil from '$lib/components/Sigil.svelte';
	import { sampleAgents } from '$lib/data/sampleAgents';
	import { generateSigilFromKey } from '$lib/sigil';

	let blazon = $state('');

	$effect(() => {
		generateSigilFromKey(sampleAgents[0].publicKey).then((data) => {
			blazon = data.blazon;
		});
	});
</script>

<main class="min-h-screen p-8">
	<header class="mb-12 text-center">
		<h1 class="font-serif text-4xl font-bold text-or">The College of Crustaceous Arms</h1>
		<p class="mt-2 text-argent/70 italic">Algorithmic Sigil Generator</p>
	</header>

	<section class="mx-auto max-w-4xl">
		<h2 class="mb-6 font-serif text-2xl text-or">Sample Agents from The Clawdex</h2>

		<div class="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-5">
			{#each sampleAgents as agent (agent.id)}
				<div class="rounded border border-argent/20 bg-sable p-4 text-center">
					<Sigil key={agent.publicKey} size={120} class="mx-auto drop-shadow-lg" />
					<p class="mt-3 font-serif text-sm text-or">{agent.displayName}</p>
					<p class="mt-1 font-mono text-xs text-argent/50">{agent.id}</p>
					<span
						class="mt-2 inline-block rounded px-2 py-0.5 text-xs font-medium"
						class:bg-vert={agent.status === 'active'}
						class:text-argent={agent.status === 'active'}
						class:bg-or={agent.status === 'suspended'}
						class:text-sable={agent.status === 'suspended'}
						class:bg-gules={agent.status === 'revoked'}
					>
						{agent.status}
					</span>
				</div>
			{/each}
		</div>

		<div class="mt-12 rounded border border-argent/20 bg-sable p-6">
			<h3 class="mb-4 font-serif text-xl text-or">Sample Blazon</h3>
			<p class="font-serif text-argent/80 italic">{blazon}</p>
		</div>
	</section>
</main>
