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
	<title>{agent?.displayName ?? 'Agent'} | CCA Registry</title>
</svelte:head>

{#if agent}
	<div class="min-h-screen bg-argent">
		<div class="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
			<!-- Header Bar -->
			<header class="mb-8 flex items-center justify-between border-b border-sable/10 pb-4">
				<span class="text-sm font-medium tracking-wide text-sable/60 uppercase">CCA Registry</span>
				<span class="font-mono text-sm text-sable/40">Agent Detail View</span>
			</header>

			<!-- Main Grid -->
			<div class="grid gap-8 lg:grid-cols-3">
				<!-- Left Column: Sigil & Identity -->
				<div class="lg:col-span-1">
					<!-- Sigil Card -->
					<div class="mb-6 rounded-lg bg-white p-6 shadow-sm">
						<Sigil key={agent.publicKey} size={180} class="mx-auto" />
					</div>

					<!-- Identity Card -->
					<div class="rounded-lg bg-white p-6 shadow-sm">
						<div class="mb-4 flex items-center justify-between">
							<span class="font-mono text-lg font-bold text-sable">{agent.id}</span>
							<StatusBadge status={agent.status} size="sm" />
						</div>
						<h1 class="text-xl font-semibold text-sable">{agent.displayName}</h1>
						<p class="mt-2 text-sm text-sable/60">{agent.description}</p>
					</div>
				</div>

				<!-- Right Column: Details -->
				<div class="space-y-6 lg:col-span-2">
					<!-- Registration Info Card -->
					<div class="rounded-lg bg-white p-6 shadow-sm">
						<h2 class="mb-4 text-sm font-semibold tracking-wide text-sable/60 uppercase">
							Registration Details
						</h2>
						<dl class="grid gap-4 sm:grid-cols-2">
							<div>
								<dt class="text-xs text-sable/50 uppercase">Grant Date</dt>
								<dd class="mt-1 text-sable">{formatGrantDate(agent.grantDate)}</dd>
							</div>
							<div>
								<dt class="text-xs text-sable/50 uppercase">Status</dt>
								<dd class="mt-1">
									<StatusBadge status={agent.status} size="sm" />
								</dd>
							</div>
							<div class="sm:col-span-2">
								<dt class="text-xs text-sable/50 uppercase">Public Key</dt>
								<dd class="mt-1 truncate font-mono text-sm text-sable/80">{agent.publicKey}</dd>
							</div>
						</dl>
					</div>

					<!-- Blazon Card -->
					<div class="rounded-lg bg-white p-6 shadow-sm">
						<h2 class="mb-4 text-sm font-semibold tracking-wide text-sable/60 uppercase">Blazon</h2>
						{#if sigilData}
							<div class="space-y-4">
								<div>
									<span class="text-xs text-sable/50 uppercase">Human Readable</span>
									<p class="mt-1 text-sable">{sigilData.blazon}</p>
								</div>
								<div>
									<span class="text-xs text-sable/50 uppercase">Machine Format</span>
									<p class="mt-1 font-mono text-sm text-sable/70">{sigilData.machineBlazon}</p>
								</div>
							</div>
						{/if}
					</div>

					<!-- Certificate Card -->
					<div class="rounded-lg bg-white p-6 shadow-sm">
						<h2 class="mb-4 text-sm font-semibold tracking-wide text-sable/60 uppercase">
							Certificate
						</h2>
						<p class="mb-4 text-sm text-sable/60">
							Granted and Recorded in The Clawdex, Under Seal of the College of Crustaceous Arms
						</p>
						<a
							href="#certificate"
							class="inline-flex items-center gap-2 rounded bg-azure px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-azure/90"
						>
							<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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

					<!-- Audit Trail Card -->
					<div class="rounded-lg bg-white p-6 shadow-sm">
						<h2 class="mb-4 text-sm font-semibold tracking-wide text-sable/60 uppercase">
							Audit Trail
						</h2>
						<AuditTrail entries={agent.auditTrail} variant="light" />
					</div>
				</div>
			</div>
		</div>
	</div>
{:else}
	<div class="flex min-h-screen items-center justify-center bg-argent">
		<div class="rounded-lg bg-white p-8 text-center shadow-sm">
			<p class="text-lg font-semibold text-gules">Agent Not Found</p>
			<p class="mt-2 text-sm text-sable/60">No entry exists with this identifier</p>
		</div>
	</div>
{/if}
