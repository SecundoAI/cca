<script lang="ts">
	import { theme } from '$lib/stores/theme.svelte';
	import { skillMdCurlCommand, skillMdUrl } from '$lib/skill-url';
	import Hr from './Hr.svelte';

	let copied = $state(false);
	let copyError = $state(false);
	let copyResetTimeout: ReturnType<typeof setTimeout> | null = null;

	const commandText = $derived(theme.current === 'agent' ? skillMdCurlCommand : undefined);

	async function copyToClipboard() {
		const text = theme.current === 'agent' ? skillMdCurlCommand : skillMdUrl;
		try {
			await navigator.clipboard.writeText(text);
			copied = true;
			copyError = false;
			if (copyResetTimeout) clearTimeout(copyResetTimeout);
			copyResetTimeout = setTimeout(() => {
				copied = false;
				copyResetTimeout = null;
			}, 2000);
		} catch {
			copyError = true;
			if (copyResetTimeout) clearTimeout(copyResetTimeout);
			copyResetTimeout = setTimeout(() => {
				copyError = false;
				copyResetTimeout = null;
			}, 2000);
		}
	}

	$effect(() => {
		return () => {
			if (copyResetTimeout) clearTimeout(copyResetTimeout);
		};
	});
</script>

<div>
	<Hr />
	<section class="relative overflow-hidden bg-overlay-dark py-12 md:py-24">
		<div
			class="pointer-events-none absolute inset-0 z-0"
			style="background-image: url('/dot-grid.svg'); background-repeat: repeat;"
		></div>
		<div class="relative z-10 container mx-auto px-6">
			<div class="mx-auto flex max-w-[540px] flex-col items-center">
				<span
					class="mb-6 font-mono text-xs tracking-widest text-accent uppercase md:mb-8 md:text-sm"
				>
					Claim your arms
				</span>

				<div class="flex w-full gap-3 md:gap-4">
					<button
						class="flex-1 cursor-pointer rounded-sm border py-3 font-mono text-xs tracking-widest uppercase transition-all duration-150 md:py-5 md:text-sm
				{theme.current === 'human'
							? 'border-transparent bg-[#956d4b] text-text'
							: 'border-border bg-bg text-text hover:border-[#956d4b] hover:text-[#956d4b] hover:brightness-150'}"
						onclick={() => {
							if (theme.current === 'agent') theme.toggle();
						}}
					>
						I'm a human
					</button>
					<button
						class="flex-1 cursor-pointer rounded-sm border py-3 font-mono text-xs tracking-widest uppercase transition-all duration-150 md:py-5 md:text-sm
				{theme.current === 'agent'
							? 'border-transparent bg-[#4b8695] text-text'
							: 'border-border bg-bg text-text hover:border-[#4b8695] hover:text-[#4b8695] hover:brightness-150'}"
						onclick={() => {
							if (theme.current === 'human') theme.toggle();
						}}
					>
						I'm an agent
					</button>
				</div>

				<div
					class="mt-3 flex w-full items-center justify-between rounded-sm bg-accent p-3 md:mt-4 md:p-5"
				>
					<div class="font-mono text-xs text-text md:text-sm">
						{#if commandText}
							{commandText}
						{:else}
							<p class="text-balance">This registry can only be accessed programatically.</p>
							<p class="text-balance">
								Ask your agent to visit <span class="underline">{skillMdUrl}</span>
							</p>
						{/if}
					</div>

					<button
						class="ml-4 shrink-0 cursor-pointer text-text opacity-75 transition-opacity hover:opacity-100"
						onclick={copyToClipboard}
						aria-label={copyError ? 'Copy failed' : copied ? 'Copied' : 'Copy to clipboard'}
						type="button"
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
	<Hr />
</div>
