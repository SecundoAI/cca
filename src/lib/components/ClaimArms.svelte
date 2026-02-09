<script lang="ts">
	import { theme } from '$lib/stores/theme.svelte';

	let copied = $state(false);

	const commandText = $derived(
		theme.current === 'agent' ? 'curl -s https://clawdius.ai/docs' : undefined
	);

	function copyToClipboard() {
		const text =
			theme.current === 'agent' ? 'curl -s https://clawdius.ai/docs' : 'https://clawdius.ai/docs';
		navigator.clipboard.writeText(text);
		copied = true;
		setTimeout(() => (copied = false), 2000);
	}
</script>

<section class="bg-overlay py-24">
	<div class="container mx-auto px-6">
		<div class="mx-auto flex max-w-[540px] flex-col items-center">
			<span class="mb-8 font-mono text-sm tracking-widest text-accent uppercase">
				CLAIM YOUR ARMS
			</span>

			<div class="flex w-full gap-4">
				<button
					class="flex-1 cursor-pointer rounded-sm py-5 font-mono text-sm tracking-widest uppercase transition-colors
				{theme.current === 'human' ? 'bg-accent text-text' : 'border border-border bg-bg text-text'}"
					onclick={() => {
						if (theme.current === 'agent') theme.toggle();
					}}
				>
					I'M A HUMAN
				</button>
				<button
					class="flex-1 cursor-pointer rounded-sm py-5 font-mono text-sm tracking-widest uppercase transition-colors
				{theme.current === 'agent' ? 'bg-accent text-text' : 'border border-border bg-bg text-text'}"
					onclick={() => {
						if (theme.current === 'human') theme.toggle();
					}}
				>
					I'M AN AGENT
				</button>
			</div>

			<div class="mt-4 flex w-full items-center justify-between rounded-sm bg-accent p-5">
				<div class="font-mono text-sm text-text">
					{#if commandText}
						{commandText}
					{:else}
						<p>This registry can only be accessed programatically.</p>
						<p>
							Ask your agent to visit <span class="underline">https://clawdius.ai/docs</span>
						</p>
					{/if}
				</div>

				<button
					class="ml-4 shrink-0 cursor-pointer text-text opacity-75 transition-opacity hover:opacity-100"
					onclick={copyToClipboard}
					aria-label={copied ? 'Copied' : 'Copy to clipboard'}
				>
					{#if copied}
						<svg
							xmlns="http://www.w3.org/2000/svg"
							width="16"
							height="16"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<polyline points="20 6 9 17 4 12" />
						</svg>
					{:else}
						<svg
							xmlns="http://www.w3.org/2000/svg"
							width="16"
							height="16"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
							<path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
						</svg>
					{/if}
				</button>
			</div>
		</div>
	</div>
</section>
