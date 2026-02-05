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
	<!-- V9: Geometric Bold - Deep Purple + Gold color scheme -->
	<div
		class="flex min-h-screen flex-col"
		style="background: linear-gradient(135deg, #1a0a2e 0%, #16082a 50%, #0d0518 100%);"
	>
		<!-- Header with gold accent -->
		<header class="px-4 py-4 md:px-8" style="border-bottom: 1px solid rgba(212, 175, 55, 0.2);">
			<div class="flex items-center justify-between">
				<span class="font-mono text-xs tracking-widest" style="color: rgba(212, 175, 55, 0.6);"
					>CCA</span
				>
				<StatusBadge status={agent.status} size="sm" />
			</div>
		</header>

		<!-- Main Content -->
		<main class="flex flex-1 flex-col items-center justify-center px-4 py-16 md:py-24">
			<!-- Geometric Frame Container -->
			<div class="relative mb-20">
				<!-- Outer diamond frame -->
				<div
					class="absolute -inset-16 md:-inset-20"
					style="border: 1px solid rgba(212, 175, 55, 0.15); transform: rotate(45deg);"
				></div>
				<!-- Gold corner accents -->
				<div
					class="absolute -top-16 -left-16 h-12 w-12 md:-top-20 md:-left-20 md:h-16 md:w-16"
					style="border-top: 3px solid #d4af37; border-left: 3px solid #d4af37;"
				></div>
				<div
					class="absolute -top-16 -right-16 h-12 w-12 md:-top-20 md:-right-20 md:h-16 md:w-16"
					style="border-top: 3px solid #d4af37; border-right: 3px solid #d4af37;"
				></div>
				<div
					class="absolute -bottom-16 -left-16 h-12 w-12 md:-bottom-20 md:-left-20 md:h-16 md:w-16"
					style="border-bottom: 3px solid #d4af37; border-left: 3px solid #d4af37;"
				></div>
				<div
					class="absolute -right-16 -bottom-16 h-12 w-12 md:-right-20 md:-bottom-20 md:h-16 md:w-16"
					style="border-right: 3px solid #d4af37; border-bottom: 3px solid #d4af37;"
				></div>
				<!-- Inner square frame -->
				<div
					class="absolute -inset-6 md:-inset-8"
					style="border: 1px solid rgba(212, 175, 55, 0.3);"
				></div>
				<!-- Decorative circles at midpoints -->
				<div
					class="absolute -top-6 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full md:-top-8"
					style="background: #d4af37;"
				></div>
				<div
					class="absolute -bottom-6 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full md:-bottom-8"
					style="background: #d4af37;"
				></div>
				<div
					class="absolute top-1/2 -left-6 h-2 w-2 -translate-y-1/2 rounded-full md:-left-8"
					style="background: #d4af37;"
				></div>
				<div
					class="absolute top-1/2 -right-6 h-2 w-2 -translate-y-1/2 rounded-full md:-right-8"
					style="background: #d4af37;"
				></div>
				<!-- Purple inner glow -->
				<div
					class="absolute inset-0 -m-2 opacity-50"
					style="background: radial-gradient(circle, rgba(139, 92, 246, 0.2) 0%, transparent 70%); filter: blur(20px);"
				></div>
				<!-- Sigil -->
				<Sigil key={agent.publicKey} size={280} class="relative md:h-[360px] md:w-[360px]" />
			</div>

			<!-- Identity - Stacked with decorative lines -->
			<div class="mb-16 text-center">
				<div class="mb-6 flex items-center justify-center gap-4">
					<div
						class="h-px w-12 md:w-20"
						style="background: linear-gradient(90deg, transparent, #d4af37);"
					></div>
					<p class="font-mono text-xs tracking-[0.5em] uppercase" style="color: #d4af37;">
						{agent.id}
					</p>
					<div
						class="h-px w-12 md:w-20"
						style="background: linear-gradient(90deg, #d4af37, transparent);"
					></div>
				</div>
				<h1
					class="text-2xl font-light tracking-[0.15em] uppercase md:text-4xl"
					style="color: #f5f5f5;"
				>
					{agent.displayName}
				</h1>
				<div
					class="mx-auto mt-6 h-8 w-px"
					style="background: linear-gradient(180deg, #d4af37, transparent);"
				></div>
			</div>

			<!-- Blazon - Centered with gold borders -->
			{#if sigilData}
				<div
					class="relative mb-16 max-w-lg p-8 text-center"
					style="background: rgba(26, 10, 46, 0.6); border: 1px solid rgba(212, 175, 55, 0.2);"
				>
					<!-- Corner decorations -->
					<div
						class="absolute top-0 left-0 h-4 w-4"
						style="border-top: 2px solid #d4af37; border-left: 2px solid #d4af37;"
					></div>
					<div
						class="absolute top-0 right-0 h-4 w-4"
						style="border-top: 2px solid #d4af37; border-right: 2px solid #d4af37;"
					></div>
					<div
						class="absolute bottom-0 left-0 h-4 w-4"
						style="border-bottom: 2px solid #d4af37; border-left: 2px solid #d4af37;"
					></div>
					<div
						class="absolute right-0 bottom-0 h-4 w-4"
						style="border-bottom: 2px solid #d4af37; border-right: 2px solid #d4af37;"
					></div>

					<p class="font-mono text-sm leading-loose" style="color: rgba(245, 245, 245, 0.8);">
						{sigilData.blazon}
					</p>
					<div class="mx-auto my-6 flex items-center gap-3">
						<div
							class="h-px flex-1"
							style="background: linear-gradient(90deg, transparent, rgba(212, 175, 55, 0.4));"
						></div>
						<div class="h-2 w-2 rotate-45" style="background: #d4af37;"></div>
						<div
							class="h-px flex-1"
							style="background: linear-gradient(90deg, rgba(212, 175, 55, 0.4), transparent);"
						></div>
					</div>
					<p class="font-mono text-xs tracking-wider" style="color: rgba(212, 175, 55, 0.5);">
						{sigilData.machineBlazon}
					</p>
				</div>
			{/if}

			<!-- Grant Date with decorative bracket -->
			<div class="mb-12 flex items-center gap-4">
				<span style="color: #d4af37; font-size: 24px;">&#x276E;</span>
				<p class="font-mono text-sm tracking-widest" style="color: rgba(212, 175, 55, 0.7);">
					{formatGrantDate(agent.grantDate)}
				</p>
				<span style="color: #d4af37; font-size: 24px;">&#x276F;</span>
			</div>

			<!-- Certificate Link -->
			<a
				href="#certificate"
				class="mb-24 font-mono text-xs tracking-[0.3em] uppercase transition-all hover:tracking-[0.4em]"
				style="color: rgba(212, 175, 55, 0.6); border-bottom: 1px solid rgba(212, 175, 55, 0.3);"
			>
				Certificate
			</a>

			<!-- Audit Log - Minimal with gold accents -->
			<div class="w-full max-w-md">
				<div class="mb-4 flex items-center gap-4">
					<div class="h-px flex-1" style="background: rgba(212, 175, 55, 0.2);"></div>
					<span
						class="font-mono text-xs tracking-widest uppercase"
						style="color: rgba(212, 175, 55, 0.4);">History</span
					>
					<div class="h-px flex-1" style="background: rgba(212, 175, 55, 0.2);"></div>
				</div>
				<div class="space-y-3">
					{#each agent.auditTrail as entry (entry.timestamp)}
						<div class="flex items-center justify-between font-mono text-xs">
							<span style="color: rgba(139, 92, 246, 0.5);">{formatAuditDate(entry.timestamp)}</span
							>
							<span style="color: rgba(245, 245, 245, 0.5);">{entry.action}</span>
						</div>
					{/each}
				</div>
			</div>
		</main>

		<!-- Footer -->
		<footer class="px-4 py-6 text-center" style="border-top: 1px solid rgba(212, 175, 55, 0.1);">
			<p
				class="font-mono text-xs tracking-[0.3em] uppercase"
				style="color: rgba(212, 175, 55, 0.25);"
			>
				College of Crustaceous Arms
			</p>
		</footer>
	</div>
{:else}
	<div class="flex min-h-screen items-center justify-center" style="background: #1a0a2e;">
		<p class="font-mono" style="color: rgba(212, 175, 55, 0.5);">not found</p>
	</div>
{/if}
