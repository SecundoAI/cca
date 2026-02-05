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
	<!-- V7: 90s Retro Classic - Windows 95 / Mac OS 9 aesthetic -->
	<div
		class="flex min-h-screen flex-col"
		style="background: #008080; font-family: 'Segoe UI', Tahoma, sans-serif;"
	>
		<!-- Title Bar -->
		<header
			class="flex items-center justify-between px-1 py-0.5"
			style="background: linear-gradient(90deg, #000080 0%, #1084d0 100%); border-bottom: 2px solid #000080;"
		>
			<div class="flex items-center gap-2 px-2">
				<div
					class="flex h-4 w-4 items-center justify-center"
					style="background: #c0c0c0; border: 1px solid; border-color: #ffffff #808080 #808080 #ffffff;"
				>
					<span style="font-size: 10px; color: #000080;">C</span>
				</div>
				<span class="text-sm font-bold text-white">Clawdex Entry - {agent.id}</span>
			</div>
			<div class="flex gap-0.5">
				<button
					class="flex h-5 w-5 items-center justify-center text-xs font-bold"
					style="background: #c0c0c0; border: 2px solid; border-color: #ffffff #808080 #808080 #ffffff;"
					>_</button
				>
				<button
					class="flex h-5 w-5 items-center justify-center text-xs font-bold"
					style="background: #c0c0c0; border: 2px solid; border-color: #ffffff #808080 #808080 #ffffff;"
					>X</button
				>
			</div>
		</header>

		<!-- Menu Bar -->
		<div
			class="flex gap-4 px-2 py-1"
			style="background: #c0c0c0; border-bottom: 2px solid; border-color: #ffffff #808080 #808080 #ffffff;"
		>
			<span class="text-sm" style="color: #000000;"><u>F</u>ile</span>
			<span class="text-sm" style="color: #000000;"><u>E</u>dit</span>
			<span class="text-sm" style="color: #000000;"><u>V</u>iew</span>
			<span class="text-sm" style="color: #000000;"><u>H</u>elp</span>
		</div>

		<!-- Main Window Content -->
		<main
			class="m-2 flex flex-1 flex-col gap-4 p-4"
			style="background: #c0c0c0; border: 2px solid; border-color: #ffffff #808080 #808080 #ffffff;"
		>
			<!-- Top Panel: Sigil Display -->
			<div class="flex flex-col items-center gap-4 md:flex-row md:items-start md:gap-8">
				<!-- Sigil in sunken frame -->
				<div
					class="shrink-0 p-2"
					style="background: #808080; border: 2px solid; border-color: #808080 #ffffff #ffffff #808080;"
				>
					<div class="p-4" style="background: #ffffff; border: 1px solid #000000;">
						<Sigil key={agent.publicKey} size={200} class="md:h-[280px] md:w-[280px]" />
					</div>
				</div>

				<!-- Info Panel -->
				<div class="flex-1">
					<!-- Agent Info Group -->
					<fieldset
						class="mb-4 p-3"
						style="border: 2px solid; border-color: #808080 #ffffff #ffffff #808080; background: #c0c0c0;"
					>
						<legend class="px-2 text-sm" style="color: #000000;">Agent Information</legend>
						<div class="space-y-2">
							<div class="flex items-center gap-2">
								<label class="w-20 text-sm" style="color: #000000;">ID:</label>
								<div
									class="flex-1 px-2 py-1"
									style="background: #ffffff; border: 2px solid; border-color: #808080 #ffffff #ffffff #808080;"
								>
									<span class="font-mono text-sm" style="color: #000000;">{agent.id}</span>
								</div>
							</div>
							<div class="flex items-center gap-2">
								<label class="w-20 text-sm" style="color: #000000;">Name:</label>
								<div
									class="flex-1 px-2 py-1"
									style="background: #ffffff; border: 2px solid; border-color: #808080 #ffffff #ffffff #808080;"
								>
									<span class="text-sm font-bold" style="color: #000000;">{agent.displayName}</span>
								</div>
							</div>
							<div class="flex items-center gap-2">
								<label class="w-20 text-sm" style="color: #000000;">Status:</label>
								<StatusBadge status={agent.status} size="sm" />
							</div>
							<div class="flex items-center gap-2">
								<label class="w-20 text-sm" style="color: #000000;">Granted:</label>
								<div
									class="flex-1 px-2 py-1"
									style="background: #ffffff; border: 2px solid; border-color: #808080 #ffffff #ffffff #808080;"
								>
									<span class="text-sm" style="color: #000000;"
										>{formatGrantDate(agent.grantDate)}</span
									>
								</div>
							</div>
						</div>
					</fieldset>

					<!-- Blazon Group -->
					{#if sigilData}
						<fieldset
							class="p-3"
							style="border: 2px solid; border-color: #808080 #ffffff #ffffff #808080; background: #c0c0c0;"
						>
							<legend class="px-2 text-sm" style="color: #000000;">Blazon Description</legend>
							<div
								class="p-2"
								style="background: #ffffff; border: 2px solid; border-color: #808080 #ffffff #ffffff #808080; max-height: 120px; overflow-y: auto;"
							>
								<p class="font-mono text-sm leading-relaxed" style="color: #000000;">
									{sigilData.blazon}
								</p>
								<hr style="border: none; border-top: 1px solid #808080; margin: 8px 0;" />
								<p class="font-mono text-xs" style="color: #808080;">{sigilData.machineBlazon}</p>
							</div>
						</fieldset>
					{/if}
				</div>
			</div>

			<!-- Audit Trail Group -->
			<fieldset
				class="flex-1 p-3"
				style="border: 2px solid; border-color: #808080 #ffffff #ffffff #808080; background: #c0c0c0;"
			>
				<legend class="px-2 text-sm" style="color: #000000;">Audit Trail</legend>
				<div
					class="h-32 overflow-y-auto p-2"
					style="background: #ffffff; border: 2px solid; border-color: #808080 #ffffff #ffffff #808080;"
				>
					<table class="w-full font-mono text-sm">
						<thead>
							<tr style="background: #000080; color: #ffffff;">
								<th class="px-2 py-1 text-left">Date</th>
								<th class="px-2 py-1 text-left">Action</th>
							</tr>
						</thead>
						<tbody>
							{#each agent.auditTrail as entry, i (entry.timestamp)}
								<tr style="background: {i % 2 === 0 ? '#ffffff' : '#c0c0c0'}; color: #000000;">
									<td class="px-2 py-0.5">{formatAuditDate(entry.timestamp)}</td>
									<td class="px-2 py-0.5">{entry.action}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</fieldset>

			<!-- Button Bar -->
			<div class="flex justify-end gap-2">
				<button
					class="px-6 py-1 text-sm"
					style="background: #c0c0c0; border: 2px solid; border-color: #ffffff #808080 #808080 #ffffff;"
				>
					Download
				</button>
				<button
					class="px-6 py-1 text-sm"
					style="background: #c0c0c0; border: 2px solid; border-color: #ffffff #808080 #808080 #ffffff;"
				>
					Print...
				</button>
				<button
					class="px-6 py-1 text-sm"
					style="background: #c0c0c0; border: 2px solid; border-color: #ffffff #808080 #808080 #ffffff;"
				>
					Close
				</button>
			</div>
		</main>

		<!-- Status Bar -->
		<footer
			class="flex items-center justify-between px-2 py-1"
			style="background: #c0c0c0; border-top: 2px solid; border-color: #808080 #ffffff #ffffff #808080;"
		>
			<div
				class="flex-1 px-2 py-0.5"
				style="border: 1px solid; border-color: #808080 #ffffff #ffffff #808080;"
			>
				<span class="text-xs" style="color: #000000;">Ready</span>
			</div>
			<div
				class="ml-2 px-4 py-0.5"
				style="border: 1px solid; border-color: #808080 #ffffff #ffffff #808080;"
			>
				<span class="text-xs" style="color: #000000;">College of Crustaceous Arms</span>
			</div>
		</footer>
	</div>
{:else}
	<div class="flex min-h-screen items-center justify-center" style="background: #008080;">
		<div
			class="p-8 text-center"
			style="background: #c0c0c0; border: 2px solid; border-color: #ffffff #808080 #808080 #ffffff;"
		>
			<p class="text-sm" style="color: #000000;">Entry not found</p>
		</div>
	</div>
{/if}
