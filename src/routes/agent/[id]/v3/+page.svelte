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
	<title>Letters Patent - {agent?.displayName ?? 'Agent'}</title>
</svelte:head>

{#if agent}
	<div class="min-h-screen bg-[#f5f0e6]">
		<!-- Parchment Container -->
		<div class="mx-auto max-w-3xl px-4 py-8 md:py-16">
			<article
				class="relative bg-[#faf7f0] px-8 py-12 shadow-lg md:px-16 md:py-20"
				style="background-image: url('data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noise%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.8%22 numOctaves=%224%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noise)%22 opacity=%220.03%22/%3E%3C/svg%3E');"
			>
				<!-- Decorative Border -->
				<div class="pointer-events-none absolute inset-4 border-2 border-sable/20 md:inset-8"></div>
				<div class="pointer-events-none absolute inset-6 border border-sable/10 md:inset-10"></div>

				<!-- CCA Seal Header -->
				<header class="mb-12 text-center">
					<div class="mb-6 inline-block rounded-full bg-sable/5 p-4">
						<svg class="h-16 w-16 text-sable/70" viewBox="0 0 100 100" fill="currentColor">
							<circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" stroke-width="2" />
							<circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" stroke-width="1" />
							<text
								x="50"
								y="55"
								text-anchor="middle"
								font-size="14"
								font-family="serif"
								fill="currentColor">CCA</text
							>
						</svg>
					</div>
					<h1 class="font-serif text-3xl tracking-wide text-sable md:text-4xl">Letters Patent</h1>
					<p class="mt-2 text-sm tracking-widest text-sable/60 uppercase">
						College of Crustaceous Arms
					</p>
				</header>

				<!-- Sigil Display -->
				<div class="mb-12 flex justify-center">
					<div class="relative">
						<div class="absolute inset-0 -m-4 border border-sable/10"></div>
						<Sigil key={agent.publicKey} size={180} class="relative" />
					</div>
				</div>

				<!-- Formal Declaration -->
				<div class="mb-10 text-center">
					<p class="mb-4 text-sm tracking-wide text-sable/60 uppercase">
						Know all by these presents
					</p>
					<StatusBadge status={agent.status} size="lg" class="mb-6" />
					<p class="font-serif text-xl leading-relaxed text-sable/80 md:text-2xl">
						That We, by virtue of the authority vested in Us,
						<br />
						do hereby grant unto
					</p>
				</div>

				<!-- Armiger Name & ID -->
				<div class="mb-10 text-center">
					<h2 class="font-serif text-3xl font-bold text-sable md:text-4xl">{agent.displayName}</h2>
					<p class="mt-2 font-mono text-lg text-gules">{agent.id}</p>
					<p class="mt-4 text-sable/60 italic">{agent.description}</p>
				</div>

				<!-- Blazon Section -->
				<div class="mb-10 border-y border-sable/20 py-8">
					<h3 class="mb-4 text-center text-sm tracking-wide text-sable/50 uppercase">
						Arms Blazoned Thus
					</h3>
					{#if sigilData}
						<p class="text-center font-serif text-lg leading-relaxed text-sable italic">
							{sigilData.blazon}
						</p>
						<p class="mt-4 text-center font-mono text-xs text-sable/40">
							{sigilData.machineBlazon}
						</p>
					{/if}
				</div>

				<!-- Grant Statement -->
				<div class="mb-10 text-center">
					<p class="font-serif leading-relaxed text-sable/80">
						Granted and Recorded in The Clawdex
						<br />
						on this <span class="text-sable">{formatGrantDate(agent.grantDate)}</span>
						<br />
						Under Seal of the College of Crustaceous Arms
					</p>
				</div>

				<!-- Certificate Download -->
				<div class="mb-12 text-center">
					<a
						href="#certificate"
						class="inline-flex items-center gap-2 border border-sable/30 px-6 py-3 text-sm text-sable/70 transition-colors hover:border-sable hover:text-sable"
					>
						<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
							/>
						</svg>
						Download Certified Copy
					</a>
				</div>

				<!-- Audit Trail Section -->
				<div class="border-t border-sable/20 pt-8">
					<h3 class="mb-6 text-center text-sm tracking-wide text-sable/50 uppercase">
						Chronicle of Record
					</h3>
					<AuditTrail entries={agent.auditTrail} variant="parchment" />
				</div>

				<!-- Seal Footer -->
				<footer class="mt-12 text-center">
					<div class="inline-block">
						<div class="flex items-center gap-4">
							<div class="h-px w-12 bg-sable/20"></div>
							<span class="font-serif text-sm text-sable/40 italic">Finis</span>
							<div class="h-px w-12 bg-sable/20"></div>
						</div>
					</div>
				</footer>
			</article>
		</div>
	</div>
{:else}
	<div class="flex min-h-screen items-center justify-center bg-[#f5f0e6]">
		<div class="bg-[#faf7f0] p-12 text-center shadow-lg">
			<p class="font-serif text-xl text-gules">Entry Not Found</p>
			<p class="mt-2 text-sable/60 italic">The College holds no record of such letters patent</p>
		</div>
	</div>
{/if}
