<script lang="ts">
	import { page } from '$app/state';
	import Sigil from '$lib/components/Sigil.svelte';
	import StatusBadge from '$lib/components/StatusBadge.svelte';
	import AuditTrail from '$lib/components/AuditTrail.svelte';
	import { sampleAgents } from '$lib/data/sampleAgents';
	import { generateSigilFromKey, type SigilData } from '$lib/sigil';

	const agent = $derived(sampleAgents.find((a) => a.id === page.params.id));

	let sigilData: SigilData | null = $state(null);

	$effect(() => {
		if (agent) {
			generateSigilFromKey(agent.publicKey).then((data) => {
				sigilData = data;
			});
		}
	});

	function formatGrantDate(date: string) {
		return new Date(date).toLocaleDateString('en-GB', {
			day: 'numeric',
			month: 'long',
			year: 'numeric'
		});
	}
</script>

<svelte:head>
	<title>{agent?.displayName ?? 'Agent'} | College of Crustaceous Arms</title>
</svelte:head>

{#if agent}
	<div class="min-h-screen bg-sable">
		<div class="mx-auto max-w-4xl px-4 py-8 md:py-16">
			<!-- Ceremonial Header -->
			<header class="mb-12 text-center">
				<p class="font-serif text-sm tracking-widest text-or uppercase">
					The College of Crustaceous Arms
				</p>
				<h1 class="mt-2 font-serif text-2xl text-argent md:text-4xl">Letters Patent</h1>
				<div
					class="mx-auto mt-4 h-px w-32 bg-gradient-to-r from-transparent via-or to-transparent"
				></div>
			</header>

			<!-- Shield Card -->
			<div class="relative mx-auto mb-12 w-fit">
				<!-- Ornamental corners -->
				<div class="absolute -top-3 -left-3 h-6 w-6 border-t-2 border-l-2 border-or"></div>
				<div class="absolute -top-3 -right-3 h-6 w-6 border-t-2 border-r-2 border-or"></div>
				<div class="absolute -bottom-3 -left-3 h-6 w-6 border-b-2 border-l-2 border-or"></div>
				<div class="absolute -right-3 -bottom-3 h-6 w-6 border-r-2 border-b-2 border-or"></div>

				<div class="bg-sable/80 p-8 md:p-12">
					<Sigil key={agent.publicKey} size={200} class="mx-auto drop-shadow-2xl" />
				</div>
			</div>

			<!-- Clawdex ID & Status -->
			<div class="mb-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
				<span class="font-mono text-2xl text-or">{agent.id}</span>
				<StatusBadge status={agent.status} size="lg" />
			</div>

			<!-- Principal Display Name -->
			<div class="mb-12 text-center">
				<h2 class="font-serif text-3xl text-argent md:text-4xl">{agent.displayName}</h2>
				<p class="mt-2 text-argent/70 italic">{agent.description}</p>
			</div>

			<!-- Blazon Section -->
			<div class="mb-12 border-y border-argent/20 py-8">
				<div class="mx-auto max-w-2xl text-center">
					<h3 class="mb-4 font-serif text-lg tracking-wide text-or uppercase">Blazon</h3>
					{#if sigilData}
						<p class="font-serif text-xl leading-relaxed text-argent italic">
							{sigilData.blazon}
						</p>
						<p class="mt-4 font-mono text-sm text-argent/50">
							{sigilData.machineBlazon}
						</p>
					{/if}
				</div>
			</div>

			<!-- Grant Date -->
			<div class="mb-12 text-center">
				<p class="font-serif leading-relaxed text-argent/80">
					<span class="text-or">Granted and Recorded in The Clawdex</span>
					<br />
					on the {formatGrantDate(agent.grantDate)}
					<br />
					<span class="text-argent/60 italic">Under Seal of the College of Crustaceous Arms</span>
				</p>
			</div>

			<!-- Certificate Download -->
			<div class="mb-12 text-center">
				<a
					href="#certificate"
					class="inline-flex items-center gap-2 border-2 border-or px-6 py-3 font-serif text-or transition-colors hover:bg-or hover:text-sable"
				>
					<svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
						/>
					</svg>
					Download Letters Patent
				</a>
			</div>

			<!-- Audit Trail -->
			<div class="mx-auto max-w-2xl">
				<h3 class="mb-6 text-center font-serif text-lg tracking-wide text-or uppercase">
					Official Record
				</h3>
				<AuditTrail entries={agent.auditTrail} variant="dark" />
			</div>

			<!-- Footer Ornament -->
			<div class="mt-16 flex items-center justify-center gap-4">
				<div class="h-px w-16 bg-gradient-to-r from-transparent to-or/50"></div>
				<span class="font-serif text-or/50">&#9830;</span>
				<div class="h-px w-16 bg-gradient-to-l from-transparent to-or/50"></div>
			</div>
		</div>
	</div>
{:else}
	<div class="flex min-h-screen items-center justify-center bg-sable">
		<div class="text-center">
			<p class="font-serif text-2xl text-gules">Armiger Not Found</p>
			<p class="mt-2 text-argent/60">
				The College regrets that no such entry exists in The Clawdex
			</p>
		</div>
	</div>
{/if}
