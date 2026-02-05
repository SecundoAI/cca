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

	const volumeBars = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
</script>

<svelte:head>
	<title>{agent?.id ?? 'Agent'}</title>
</svelte:head>

{#if agent}
	<!-- V8: 90s Retro Dark - Winamp/Media Player aesthetic -->
	<div
		class="flex min-h-screen flex-col"
		style="background: #1a1a1a; font-family: 'Segoe UI', Tahoma, sans-serif;"
	>
		<!-- Winamp-style title bar -->
		<header
			class="flex items-center justify-between px-2 py-1"
			style="background: linear-gradient(180deg, #3a3a3a 0%, #2a2a2a 50%, #1a1a1a 100%);
				   border: 1px solid; border-color: #4a4a4a #1a1a1a #1a1a1a #4a4a4a;"
		>
			<div class="flex items-center gap-2">
				<div class="flex gap-1">
					<div
						class="h-2 w-2 rounded-full"
						style="background: #00ff00; box-shadow: 0 0 4px #00ff00;"
					></div>
					<div
						class="h-2 w-2 rounded-full"
						style="background: #ffff00; box-shadow: 0 0 4px #ffff00;"
					></div>
					<div
						class="h-2 w-2 rounded-full"
						style="background: #ff0080; box-shadow: 0 0 4px #ff0080;"
					></div>
				</div>
				<span
					class="text-xs font-bold tracking-wide"
					style="color: #00ffff; text-shadow: 0 0 8px rgba(0,255,255,0.5);">CLAWDEX VIEWER</span
				>
			</div>
			<div class="flex gap-1">
				<button
					class="h-4 w-4 text-xs"
					style="background: #2a2a2a; border: 1px solid; border-color: #4a4a4a #1a1a1a #1a1a1a #4a4a4a; color: #888888;"
					>-</button
				>
				<button
					class="h-4 w-4 text-xs"
					style="background: #2a2a2a; border: 1px solid; border-color: #4a4a4a #1a1a1a #1a1a1a #4a4a4a; color: #888888;"
					>X</button
				>
			</div>
		</header>

		<!-- Main Panel -->
		<main
			class="m-1 flex flex-1 flex-col gap-1 p-1"
			style="background: #2a2a2a; border: 2px solid; border-color: #3a3a3a #1a1a1a #1a1a1a #3a3a3a;"
		>
			<!-- LCD Display Header -->
			<div
				class="px-4 py-2"
				style="background: linear-gradient(180deg, #0a1a0a 0%, #0f2010 50%, #0a150a 100%);
					   border: 2px solid; border-color: #1a1a1a #3a3a3a #3a3a3a #1a1a1a;
					   box-shadow: inset 0 0 20px rgba(0,255,0,0.1);"
			>
				<div class="flex items-center justify-between">
					<div>
						<p
							class="font-mono text-lg font-bold"
							style="color: #00ff00; text-shadow: 0 0 10px #00ff00;"
						>
							{agent.id}
						</p>
						<p class="font-mono text-sm" style="color: #00cc00;">{agent.displayName}</p>
					</div>
					<div class="text-right">
						<StatusBadge status={agent.status} size="sm" />
						<p class="mt-1 font-mono text-xs" style="color: #00aa00;">
							{formatGrantDate(agent.grantDate)}
						</p>
					</div>
				</div>
			</div>

			<!-- Content Area -->
			<div class="flex flex-1 flex-col gap-1 md:flex-row">
				<!-- Sigil Viewer Panel -->
				<div
					class="flex flex-col md:w-1/2"
					style="background: #1a1a1a; border: 2px solid; border-color: #1a1a1a #3a3a3a #3a3a3a #1a1a1a;"
				>
					<!-- Panel header -->
					<div
						class="flex items-center justify-between px-2 py-1"
						style="background: linear-gradient(90deg, #ff0080 0%, #ff00ff 50%, #8000ff 100%);"
					>
						<span class="text-xs font-bold text-white">SIGIL</span>
						<div class="flex gap-1">
							<span class="h-1.5 w-1.5 rounded-full bg-white"></span>
							<span class="h-1.5 w-1.5 rounded-full bg-white opacity-50"></span>
							<span class="h-1.5 w-1.5 rounded-full bg-white opacity-25"></span>
						</div>
					</div>
					<!-- Sigil display with scanlines -->
					<div
						class="relative flex flex-1 items-center justify-center p-4"
						style="background: #0a0a0a;"
					>
						<!-- Scanline overlay -->
						<div
							class="pointer-events-none absolute inset-0 opacity-20"
							style="background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.5) 2px, rgba(0,0,0,0.5) 4px);"
						></div>
						<!-- Glow effect -->
						<div class="relative">
							<div
								class="absolute inset-0 -m-4 opacity-30"
								style="background: radial-gradient(circle, rgba(0,255,255,0.3) 0%, transparent 70%); filter: blur(20px);"
							></div>
							<Sigil key={agent.publicKey} size={240} class="relative md:h-[300px] md:w-[300px]" />
						</div>
					</div>
				</div>

				<!-- Info Panel -->
				<div class="flex flex-1 flex-col gap-1">
					<!-- Blazon Panel -->
					{#if sigilData}
						<div
							class="flex-1"
							style="background: #1a1a1a; border: 2px solid; border-color: #1a1a1a #3a3a3a #3a3a3a #1a1a1a;"
						>
							<div
								class="flex items-center justify-between px-2 py-1"
								style="background: linear-gradient(90deg, #00ffff 0%, #00ff80 100%);"
							>
								<span class="text-xs font-bold text-black">BLAZON</span>
							</div>
							<div class="p-3">
								<p class="font-mono text-sm leading-relaxed" style="color: #00ffff;">
									{sigilData.blazon}
								</p>
								<div
									class="my-3 h-px"
									style="background: linear-gradient(90deg, #00ffff, transparent);"
								></div>
								<p class="font-mono text-xs" style="color: #008888;">{sigilData.machineBlazon}</p>
							</div>
						</div>
					{/if}

					<!-- Audit Log Panel -->
					<div
						class="flex-1"
						style="background: #1a1a1a; border: 2px solid; border-color: #1a1a1a #3a3a3a #3a3a3a #1a1a1a;"
					>
						<div
							class="flex items-center justify-between px-2 py-1"
							style="background: linear-gradient(90deg, #ffff00 0%, #ff8800 100%);"
						>
							<span class="text-xs font-bold text-black">AUDIT LOG</span>
						</div>
						<div class="h-32 overflow-y-auto p-2" style="background: #0a0a0a;">
							{#each agent.auditTrail as entry (entry.timestamp)}
								<div
									class="flex items-center gap-3 border-b py-1 font-mono text-xs"
									style="border-color: #2a2a2a;"
								>
									<span style="color: #888888;">{formatAuditDate(entry.timestamp)}</span>
									<span style="color: #ffff00;">{entry.action}</span>
								</div>
							{/each}
						</div>
					</div>
				</div>
			</div>

			<!-- Control Bar -->
			<div
				class="flex items-center justify-between px-2 py-1"
				style="background: #2a2a2a; border: 1px solid; border-color: #3a3a3a #1a1a1a #1a1a1a #3a3a3a;"
			>
				<div class="flex gap-1">
					{#each ['<<', '<', '||', '>', '>>'] as btn (btn)}
						<button
							class="h-6 w-6 text-xs"
							style="background: linear-gradient(180deg, #3a3a3a, #2a2a2a);
								   border: 1px solid; border-color: #4a4a4a #1a1a1a #1a1a1a #4a4a4a;
								   color: #00ff00;">{btn}</button
						>
					{/each}
				</div>
				<!-- Volume slider style display -->
				<div class="flex items-center gap-2">
					<span class="font-mono text-xs" style="color: #888888;">VOL</span>
					<div class="flex gap-0.5">
						{#each volumeBars as i (i)}
							<div
								class="h-3 w-1"
								style="background: {i < 7 ? '#00ff00' : '#333333'}; box-shadow: {i < 7
									? '0 0 4px #00ff00'
									: 'none'};"
							></div>
						{/each}
					</div>
				</div>
			</div>
		</main>

		<!-- Bottom Status -->
		<footer
			class="flex items-center gap-2 px-2 py-1"
			style="background: #1a1a1a; border-top: 1px solid #2a2a2a;"
		>
			<span class="font-mono text-xs" style="color: #ff0080;">CCA</span>
			<div
				class="h-1 flex-1"
				style="background: linear-gradient(90deg, #ff0080, #00ffff, #00ff00, #ffff00, #ff0080);"
			></div>
			<span class="font-mono text-xs" style="color: #888888;">College of Crustaceous Arms v2.0</span
			>
		</footer>
	</div>
{:else}
	<div class="flex min-h-screen items-center justify-center" style="background: #1a1a1a;">
		<div
			class="p-8 text-center"
			style="background: #2a2a2a; border: 2px solid; border-color: #3a3a3a #1a1a1a #1a1a1a #3a3a3a;"
		>
			<p class="font-mono" style="color: #ff0000; text-shadow: 0 0 8px #ff0000;">
				ERROR: Entry not found
			</p>
		</div>
	</div>
{/if}
