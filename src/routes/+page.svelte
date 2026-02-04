<script lang="ts">
	import { generateSigil } from '$lib/sigil';

	let input = $state('');
	let sigil = $state<{ svg: string; humanBlazon: string; machineBlazon: string } | null>(null);
	let svgDataUrl = $derived(sigil ? `data:image/svg+xml,${encodeURIComponent(sigil.svg)}` : null);

	async function generate() {
		if (!input.trim()) return;
		sigil = await generateSigil(input, 200);
	}
</script>

<h1>College of Crustaceous Arms</h1>

<div>
	<input
		type="text"
		bind:value={input}
		placeholder="Enter agent name or key"
		data-testid="sigil-input"
	/>
	<button onclick={generate} data-testid="generate-btn">Generate Sigil</button>
</div>

{#if sigil && svgDataUrl}
	<div data-testid="sigil-output">
		<img src={svgDataUrl} alt="Generated sigil" width="200" height="200" />
		<p data-testid="human-blazon">{sigil.humanBlazon}</p>
		<p data-testid="machine-blazon">{sigil.machineBlazon}</p>
	</div>
{/if}
