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
	<title>{agent?.displayName ?? 'Agent'} | Maritime Registry</title>
</svelte:head>

{#if agent}
	<div class="min-h-screen bg-azure">
		<!-- Hero Section -->
		<div class="bg-gradient-to-b from-azure to-azure/90 px-4 py-12 md:py-20">
			<div class="mx-auto max-w-5xl">
				<!-- Top Navigation Bar -->
				<nav class="mb-12 flex items-center justify-between border-b border-or/30 pb-4">
					<span class="font-bold tracking-wider text-or uppercase">CCA Maritime Registry</span>
					<StatusBadge status={agent.status} size="lg" />
				</nav>

				<!-- Hero Grid -->
				<div class="grid items-center gap-8 md:grid-cols-2">
					<!-- Sigil Hero -->
					<div class="flex justify-center md:justify-end">
						<div class="relative">
							<!-- Decorative rings -->
							<div class="absolute inset-0 -m-8 rounded-full border-2 border-or/20"></div>
							<div class="absolute inset-0 -m-4 rounded-full border border-or/30"></div>
							<Sigil key={agent.publicKey} size={220} class="relative drop-shadow-xl" />
						</div>
					</div>

					<!-- Identity Info -->
					<div class="text-center md:text-left">
						<p class="font-mono text-2xl font-bold text-or md:text-3xl">{agent.id}</p>
						<h1 class="mt-2 text-4xl font-bold text-argent md:text-5xl">{agent.displayName}</h1>
						<p class="mt-4 text-lg text-argent/70">{agent.description}</p>
					</div>
				</div>
			</div>
		</div>

		<!-- Wave Divider -->
		<div class="relative h-16 bg-gradient-to-b from-azure/90 to-sable">
			<svg
				class="absolute inset-0 h-full w-full"
				viewBox="0 0 1200 48"
				preserveAspectRatio="none"
				fill="currentColor"
			>
				<path
					d="M0 48h1200V24c-100 0-150-24-300-24S700 24 600 24 400 0 300 0 100 24 0 24v24z"
					class="text-sable"
				/>
			</svg>
		</div>

		<!-- Content Sections -->
		<div class="bg-sable px-4 py-12">
			<div class="mx-auto max-w-5xl space-y-8">
				<!-- Blazon Section -->
				<section class="relative overflow-hidden rounded-lg border-2 border-or/30 bg-sable p-8">
					<div
						class="absolute top-0 left-0 h-2 w-full bg-gradient-to-r from-or via-or/50 to-or"
					></div>
					<h2 class="mb-6 text-xl font-bold tracking-wide text-or uppercase">Blazon</h2>
					{#if sigilData}
						<div class="grid gap-6 md:grid-cols-2">
							<div>
								<span class="text-sm text-argent/50 uppercase">Human Readable</span>
								<p class="mt-2 text-lg text-argent">{sigilData.blazon}</p>
							</div>
							<div>
								<span class="text-sm text-argent/50 uppercase">Machine Format</span>
								<p class="mt-2 font-mono text-argent/70">{sigilData.machineBlazon}</p>
							</div>
						</div>
					{/if}
				</section>

				<!-- Wave Divider Small -->
				<div class="flex items-center justify-center py-4">
					<svg class="h-4 w-32 text-azure/50" viewBox="0 0 128 16" fill="currentColor">
						<path
							d="M0 8c16-8 32 8 48 0s32 8 48 0 32 8 48 0"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
						/>
					</svg>
				</div>

				<!-- Registration Details -->
				<section class="grid gap-8 md:grid-cols-2">
					<!-- Grant Info Card -->
					<div class="rounded-lg border-2 border-azure/50 bg-azure/10 p-6">
						<h3 class="mb-4 text-lg font-bold text-or uppercase">Registration</h3>
						<dl class="space-y-4">
							<div>
								<dt class="text-sm text-argent/50">Granted</dt>
								<dd class="text-lg text-argent">{formatGrantDate(agent.grantDate)}</dd>
							</div>
							<div>
								<dt class="text-sm text-argent/50">Status</dt>
								<dd class="mt-1">
									<StatusBadge status={agent.status} />
								</dd>
							</div>
						</dl>
						<p class="mt-6 text-sm text-argent/60">
							Granted and Recorded in The Clawdex, Under Seal of the College of Crustaceous Arms
						</p>
					</div>

					<!-- Certificate Card -->
					<div class="rounded-lg border-2 border-or/30 bg-or/5 p-6">
						<h3 class="mb-4 text-lg font-bold text-or uppercase">Letters Patent</h3>
						<p class="mb-6 text-argent/70">
							Official certificate documenting this armiger's grant of arms
						</p>
						<a
							href="#certificate"
							class="inline-flex w-full items-center justify-center gap-2 rounded bg-or px-6 py-3 font-bold text-sable transition-colors hover:bg-or/90"
						>
							<svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
								/>
							</svg>
							Download Certificate
						</a>
					</div>
				</section>

				<!-- Wave Divider Small -->
				<div class="flex items-center justify-center py-4">
					<svg class="h-4 w-32 text-azure/50" viewBox="0 0 128 16" fill="currentColor">
						<path
							d="M0 8c16-8 32 8 48 0s32 8 48 0 32 8 48 0"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
						/>
					</svg>
				</div>

				<!-- Audit Trail -->
				<section class="rounded-lg border-2 border-argent/20 p-8">
					<h3 class="mb-6 text-xl font-bold tracking-wide text-or uppercase">Ship's Log</h3>
					<AuditTrail entries={agent.auditTrail} variant="dark" />
				</section>
			</div>
		</div>

		<!-- Footer -->
		<footer class="border-t border-azure/30 bg-azure/20 py-8 text-center">
			<p class="text-sm text-argent/50">College of Crustaceous Arms - Maritime Registry Division</p>
		</footer>
	</div>
{:else}
	<div class="flex min-h-screen items-center justify-center bg-azure">
		<div class="rounded-lg border-2 border-or/30 bg-sable p-12 text-center">
			<p class="text-2xl font-bold text-gules">Vessel Not Found</p>
			<p class="mt-2 text-argent/60">No such entry in the Maritime Registry</p>
		</div>
	</div>
{/if}
