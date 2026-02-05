<script lang="ts">
	import { page } from '$app/state';
	import Sigil from '$lib/components/Sigil.svelte';
	import StatusBadge from '$lib/components/StatusBadge.svelte';
	import { sampleAgents } from '$lib/data/sampleAgents';
	import { generateSigilFromKey, type SigilData } from '$lib/sigil';

	const agent = $derived(sampleAgents.find((a) => a.id === page.params.id));

	let sigilData: SigilData | null = $state(null);
	let cursorVisible = $state(true);

	$effect(() => {
		if (agent) {
			generateSigilFromKey(agent.publicKey).then((data) => {
				sigilData = data;
			});
		}
	});

	$effect(() => {
		const interval = setInterval(() => {
			cursorVisible = !cursorVisible;
		}, 530);
		return () => clearInterval(interval);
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
	<!-- V10: Terminal/CRT - Green phosphor on black with scanlines -->
	<div
		class="relative flex min-h-screen flex-col overflow-hidden"
		style="background: #0a0a0a; font-family: 'Courier New', Courier, monospace;"
	>
		<!-- CRT screen curvature effect -->
		<div
			class="pointer-events-none absolute inset-0"
			style="background: radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.3) 90%, rgba(0,0,0,0.8) 100%);"
		></div>

		<!-- Scanline overlay -->
		<div
			class="pointer-events-none absolute inset-0 z-10 opacity-10"
			style="background: repeating-linear-gradient(0deg, transparent 0px, transparent 1px, rgba(0,0,0,0.8) 1px, rgba(0,0,0,0.8) 2px);"
		></div>

		<!-- Phosphor glow effect -->
		<div
			class="pointer-events-none absolute inset-0"
			style="box-shadow: inset 0 0 100px rgba(0, 255, 65, 0.05);"
		></div>

		<!-- Terminal Header -->
		<header class="relative z-20 px-4 py-2" style="border-bottom: 1px solid rgba(0, 255, 65, 0.3);">
			<div class="flex items-center justify-between">
				<span style="color: #00ff41; text-shadow: 0 0 10px rgba(0, 255, 65, 0.5);">
					CCA Terminal v3.1.4 - Session Active
				</span>
				<div class="flex items-center gap-4">
					<StatusBadge status={agent.status} size="sm" />
					<span style="color: #00ff41; opacity: 0.5;">PID: 31337</span>
				</div>
			</div>
		</header>

		<!-- Main Terminal Content -->
		<main class="relative z-20 flex-1 overflow-auto p-4">
			<!-- Command prompt -->
			<div class="mb-4" style="color: #00ff41; text-shadow: 0 0 8px rgba(0, 255, 65, 0.3);">
				<span style="color: #00aa30;">root@clawdex</span>:<span style="color: #4080ff;">~</span>$
				query --agent {agent.id}
			</div>

			<!-- Output header -->
			<div class="mb-6" style="color: #00ff41;">
				<pre style="text-shadow: 0 0 8px rgba(0, 255, 65, 0.3);">
╔══════════════════════════════════════════════════════════════════╗
║                    CLAWDEX REGISTRY ENTRY                        ║
╚══════════════════════════════════════════════════════════════════╝</pre>
			</div>

			<!-- Two column layout -->
			<div class="flex flex-col gap-6 md:flex-row md:gap-8">
				<!-- Left: Sigil -->
				<div class="shrink-0">
					<div class="mb-2" style="color: #00aa30;">┌─ SIGIL ─────────────────────────┐</div>
					<div
						class="relative p-4"
						style="border: 1px solid rgba(0, 255, 65, 0.3); background: rgba(0, 255, 65, 0.02);"
					>
						<!-- Inner phosphor glow -->
						<div
							class="absolute inset-0 opacity-20"
							style="background: radial-gradient(circle at center, rgba(0, 255, 65, 0.3) 0%, transparent 70%);"
						></div>
						<Sigil key={agent.publicKey} size={220} class="relative md:h-[280px] md:w-[280px]" />
					</div>
					<div style="color: #00aa30;">└─────────────────────────────────┘</div>
				</div>

				<!-- Right: Agent Data -->
				<div
					class="flex-1 space-y-4"
					style="color: #00ff41; text-shadow: 0 0 6px rgba(0, 255, 65, 0.2);"
				>
					<!-- Agent Info Table -->
					<div>
						<div style="color: #00aa30;">┌─ AGENT DATA ────────────────────┐</div>
						<div class="py-2 pl-2" style="border-left: 1px solid rgba(0, 255, 65, 0.3);">
							<div class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
								<span style="color: #00aa30;">ID:</span>
								<span>{agent.id}</span>
								<span style="color: #00aa30;">NAME:</span>
								<span>{agent.displayName}</span>
								<span style="color: #00aa30;">STATUS:</span>
								<span style="color: #00ff00;">[{agent.status.toUpperCase()}]</span>
								<span style="color: #00aa30;">GRANTED:</span>
								<span>{formatGrantDate(agent.grantDate)}</span>
							</div>
						</div>
						<div style="color: #00aa30;">└─────────────────────────────────┘</div>
					</div>

					<!-- Blazon -->
					{#if sigilData}
						<div>
							<div style="color: #00aa30;">┌─ BLAZON ────────────────────────┐</div>
							<div class="py-2 pl-2" style="border-left: 1px solid rgba(0, 255, 65, 0.3);">
								<p class="mb-2 leading-relaxed" style="max-width: 50ch;">{sigilData.blazon}</p>
								<p style="color: #006620; font-size: 12px;">{sigilData.machineBlazon}</p>
							</div>
							<div style="color: #00aa30;">└─────────────────────────────────┘</div>
						</div>
					{/if}

					<!-- Certificate -->
					<div>
						<span style="color: #00aa30;">CERTIFICATE:</span>
						<a
							href="#certificate"
							class="ml-2 underline"
							style="color: #4080ff; text-shadow: 0 0 8px rgba(64, 128, 255, 0.3);"
						>
							[DOWNLOAD]
						</a>
					</div>
				</div>
			</div>

			<!-- Audit Trail -->
			<div class="mt-8" style="color: #00ff41; text-shadow: 0 0 6px rgba(0, 255, 65, 0.2);">
				<div style="color: #00aa30;">
					┌─ AUDIT TRAIL ───────────────────────────────────────────────────┐
				</div>
				<div class="py-2" style="border-left: 1px solid rgba(0, 255, 65, 0.3);">
					<table class="w-full">
						<thead>
							<tr style="color: #00aa30;">
								<th class="pb-1 pl-2 text-left">TIMESTAMP</th>
								<th class="pb-1 text-left">ACTION</th>
							</tr>
						</thead>
						<tbody>
							{#each agent.auditTrail as entry (entry.timestamp)}
								<tr>
									<td class="py-0.5 pl-2" style="color: #006620;"
										>{formatAuditDate(entry.timestamp)}</td
									>
									<td class="py-0.5">{entry.action}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
				<div style="color: #00aa30;">
					└─────────────────────────────────────────────────────────────────┘
				</div>
			</div>

			<!-- Command prompt with blinking cursor -->
			<div class="mt-6" style="color: #00ff41; text-shadow: 0 0 8px rgba(0, 255, 65, 0.3);">
				<span style="color: #00aa30;">root@clawdex</span>:<span style="color: #4080ff;">~</span>$
				<span
					class="-mb-0.5 ml-1 inline-block h-4 w-2"
					style="background: {cursorVisible ? '#00ff41' : 'transparent'}; box-shadow: {cursorVisible
						? '0 0 8px rgba(0, 255, 65, 0.5)'
						: 'none'};"
				></span>
			</div>
		</main>

		<!-- Terminal Footer -->
		<footer
			class="relative z-20 flex items-center justify-between px-4 py-2"
			style="border-top: 1px solid rgba(0, 255, 65, 0.3); color: #00aa30;"
		>
			<span>College of Crustaceous Arms</span>
			<div class="flex gap-4" style="color: #006620;">
				<span>MEM: 64K</span>
				<span>CPU: 4.77MHz</span>
				<span>CONN: SECURE</span>
			</div>
		</footer>
	</div>
{:else}
	<div
		class="flex min-h-screen items-center justify-center"
		style="background: #0a0a0a; font-family: 'Courier New', Courier, monospace;"
	>
		<div style="color: #ff0000; text-shadow: 0 0 10px rgba(255, 0, 0, 0.5);">
			ERROR: Entry not found
			<br />
			<span style="color: #00ff41;">$</span> <span class="animate-pulse">_</span>
		</div>
	</div>
{/if}
