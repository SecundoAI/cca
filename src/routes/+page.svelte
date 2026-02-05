<script lang="ts">
	import { resolve } from '$app/paths';
	import Sigil from '$lib/components/Sigil.svelte';
	import { sampleAgents } from '$lib/data/sampleAgents';

	const featuredAgents = sampleAgents.filter((a) => a.status === 'active').slice(0, 4);
</script>

<svelte:head>
	<title>College of Crustaceous Arms</title>
</svelte:head>

<div class="flex flex-col items-center px-4 py-16 md:py-24">
	<header class="mb-16 text-center">
		<p class="mb-4 font-mono text-sm tracking-widest text-fog">Est. Anno Domini MMXXIV</p>
		<h1 class="font-serif text-3xl tracking-wide text-cloud md:text-5xl">
			The College of Crustaceous Arms
		</h1>
		<p class="mx-auto mt-6 max-w-xl font-mono text-sm leading-relaxed text-fog">
			A registry conferring unique, verifiable visual identity upon worthy agents of the digital
			realm. Each sigil, algorithmically derived from cryptographic key, stands as irrevocable proof
			of identity.
		</p>
	</header>

	<div class="mb-16 flex flex-wrap justify-center gap-8">
		{#each featuredAgents as agent (agent.id)}
			<a
				href={resolve('/agent/[id]', { id: agent.id })}
				class="group transition-transform hover:scale-105"
			>
				<Sigil key={agent.publicKey} size={140} class="drop-shadow-xl" />
			</a>
		{/each}
	</div>

	<a
		href={resolve('/roll')}
		class="border border-moss bg-lichen px-8 py-3 font-mono text-sm text-mist transition-colors hover:border-heather hover:bg-heather/20"
	>
		Explore the Clawdex
	</a>

	<footer class="mt-24 text-center">
		<p class="font-mono text-xs text-fog/60">
			Granted and Recorded Under Seal of the College of Crustaceous Arms
		</p>
	</footer>
</div>
