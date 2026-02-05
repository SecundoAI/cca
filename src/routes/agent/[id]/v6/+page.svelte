<script lang="ts">
	import { page } from '$app/state';
	import Sigil from '$lib/components/Sigil.svelte';
	import StatusBadge from '$lib/components/StatusBadge.svelte';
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

	function formatAuditDate(timestamp: string) {
		return new Date(timestamp).toISOString().slice(0, 10);
	}
</script>

<svelte:head>
	<title>{agent?.id ?? 'Agent'}</title>
</svelte:head>

{#if agent}
	<!-- V6: Slate Parchment - Cool blue-grey tones with aged paper texture -->
	<div
		class="flex min-h-screen flex-col"
		style="background: linear-gradient(180deg, #3d4a5c 0%, #2d3748 50%, #1e2633 100%);"
	>
		<!-- Header with slate styling -->
		<header class="px-4 py-4 md:px-8" style="border-bottom: 1px solid rgba(148, 163, 184, 0.2);">
			<div class="flex items-center justify-between">
				<span class="font-mono text-xs" style="color: rgba(203, 213, 225, 0.5);">CCA</span>
				<StatusBadge status={agent.status} size="sm" />
			</div>
		</header>

		<!-- Main Content -->
		<main class="flex flex-1 flex-col items-center justify-center px-4 py-16 md:py-24">
			<!-- Sigil on aged slate paper -->
			<div class="relative mb-16">
				<!-- Outer paper edge with torn effect -->
				<div
					class="absolute -inset-6 md:-inset-8"
					style="background: linear-gradient(135deg, #4a5568 0%, #5a6a7a 50%, #4a5568 100%);
						   box-shadow: inset 0 0 30px rgba(0,0,0,0.3), 0 8px 32px rgba(0,0,0,0.4);
						   border-radius: 2px;"
				></div>
				<!-- Inner paper surface -->
				<div
					class="relative p-6 md:p-8"
					style="background: linear-gradient(145deg, #64748b 0%, #546274 50%, #475569 100%);
						   box-shadow: inset 0 1px 0 rgba(255,255,255,0.1), inset 0 -1px 0 rgba(0,0,0,0.2);
						   border-radius: 1px;"
				>
					<!-- Subtle texture overlay -->
					<div
						class="pointer-events-none absolute inset-0 opacity-30"
						style="background-image: url('data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noise%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.8%22 numOctaves=%224%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noise)%22 opacity=%220.1%22/%3E%3C/svg%3E');"
					></div>
					<Sigil
						key={agent.publicKey}
						size={280}
						class="relative z-10 drop-shadow-lg md:h-[360px] md:w-[360px]"
					/>
				</div>
				<!-- Wax seal accent -->
				<div
					class="absolute -right-3 -bottom-3 h-8 w-8 rounded-full md:h-10 md:w-10"
					style="background: radial-gradient(circle at 30% 30%, #94a3b8, #64748b 50%, #475569);
						   box-shadow: inset 0 2px 4px rgba(255,255,255,0.2), 0 2px 8px rgba(0,0,0,0.3);"
				></div>
			</div>

			<!-- Identity -->
			<div class="mb-12 text-center">
				<p class="font-mono text-xl md:text-2xl" style="color: rgba(203, 213, 225, 0.7);">
					{agent.id}
				</p>
				<h1 class="mt-4 text-2xl font-light tracking-wide md:text-4xl" style="color: #e2e8f0;">
					{agent.displayName}
				</h1>
			</div>

			<!-- Blazon on paper card -->
			{#if sigilData}
				<div
					class="mb-16 max-w-xl p-6 text-center"
					style="background: linear-gradient(180deg, rgba(71, 85, 105, 0.8) 0%, rgba(51, 65, 85, 0.9) 100%);
						   border: 1px solid rgba(148, 163, 184, 0.2);
						   box-shadow: 0 4px 16px rgba(0,0,0,0.2);"
				>
					<p class="font-mono text-sm leading-relaxed" style="color: rgba(226, 232, 240, 0.8);">
						{sigilData.blazon}
					</p>
					<div
						class="mx-auto my-4 h-px w-24"
						style="background: linear-gradient(90deg, transparent, rgba(148, 163, 184, 0.4), transparent);"
					></div>
					<p class="font-mono text-xs" style="color: rgba(148, 163, 184, 0.5);">
						{sigilData.machineBlazon}
					</p>
				</div>
			{/if}

			<!-- Grant Date -->
			<p class="mb-12 font-mono text-sm" style="color: rgba(148, 163, 184, 0.6);">
				{formatGrantDate(agent.grantDate)}
			</p>

			<!-- Certificate Link -->
			<a
				href="#certificate"
				class="mb-24 font-mono text-sm underline underline-offset-4 transition-opacity hover:opacity-100"
				style="color: rgba(148, 163, 184, 0.6);"
			>
				download.pdf
			</a>

			<!-- Audit Log -->
			<div class="w-full max-w-lg">
				<div class="space-y-2">
					{#each agent.auditTrail as entry (entry.timestamp)}
						<div class="flex items-baseline gap-4 font-mono text-xs">
							<span style="color: rgba(148, 163, 184, 0.4);"
								>{formatAuditDate(entry.timestamp)}</span
							>
							<span style="color: rgba(203, 213, 225, 0.6);">{entry.action}</span>
						</div>
					{/each}
				</div>
			</div>
		</main>

		<!-- Footer -->
		<footer class="px-4 py-6 text-center" style="border-top: 1px solid rgba(148, 163, 184, 0.1);">
			<p class="font-mono text-xs" style="color: rgba(148, 163, 184, 0.3);">
				College of Crustaceous Arms
			</p>
		</footer>
	</div>
{:else}
	<div class="flex min-h-screen items-center justify-center" style="background: #2d3748;">
		<p class="font-mono" style="color: rgba(148, 163, 184, 0.5);">not found</p>
	</div>
{/if}
