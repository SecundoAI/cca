<script lang="ts">
	import { resolve } from '$app/paths';
	import { skillMdUrl } from '$lib/skill-url';
	import CCALogo from './CCALogo.svelte';
	import SecundoLogo from './SecundoLogo.svelte';
</script>

<footer class="bg-overlay-dark">
	<div
		class="container mx-auto flex flex-col gap-10 px-6 py-10 md:flex-row md:items-start md:justify-between md:py-12"
	>
		<a href={resolve('/')} class="transition-opacity hover:opacity-75">
			<CCALogo />
		</a>

		<div class="flex flex-wrap gap-x-16 gap-y-6 md:gap-x-12 md:gap-y-6 xl:gap-24">
			<div class="flex flex-col gap-2">
				<span class="font-mono text-xs tracking-wide text-accent uppercase md:text-sm"
					>Registry</span
				>
				<a
					href={resolve('/roll')}
					class="font-mono text-xs tracking-wide whitespace-nowrap text-text-secondary uppercase transition-colors hover:text-text md:text-sm"
				>
					Roll of Arms
				</a>
				<a
					href={resolve('/gen-1')}
					class="font-mono text-xs tracking-wide text-text-secondary uppercase transition-colors hover:text-text md:text-sm"
				>
					Gen-1
				</a>
			</div>

			<div class="flex flex-col gap-2">
				<span class="font-mono text-xs tracking-wide text-accent uppercase md:text-sm">CCA</span>
				<a
					href={resolve('/about')}
					class="font-mono text-xs tracking-wide text-text-secondary uppercase transition-colors hover:text-text md:text-sm"
				>
					About
				</a>
				<a
					href="{resolve('/about')}#sponsors"
					class="font-mono text-xs tracking-wide text-text-secondary uppercase transition-colors hover:text-text md:text-sm"
				>
					Sponsors
				</a>
				<a
					href="{resolve('/about')}#advisors"
					class="font-mono text-xs tracking-wide text-text-secondary uppercase transition-colors hover:text-text md:text-sm"
				>
					Advisors
				</a>
			</div>

			<div class="flex flex-col gap-2">
				<span class="font-mono text-xs tracking-wide text-accent uppercase md:text-sm">Links</span>
				<!-- eslint-disable svelte/no-navigation-without-resolve -- external URL, not a SvelteKit route -->
				<a
					href={skillMdUrl}
					class="font-mono text-xs tracking-wide text-text-secondary uppercase transition-colors hover:text-text md:text-sm"
				>
					Skill
				</a>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
				<a
					href="https://github.com/secundoai/cca"
					target="_blank"
					rel="noopener noreferrer"
					class="font-mono text-xs tracking-wide text-text-secondary uppercase transition-colors hover:text-text md:text-sm"
				>
					GitHub
				</a>
			</div>
		</div>
	</div>

	<div class="border-t border-border">
		<div class="container mx-auto flex items-center justify-between px-6 py-5 md:py-6">
			<div class="flex items-baseline gap-2">
				<span class="font-mono text-xs tracking-wide text-accent uppercase md:text-sm"
					>A playground by</span
				>
				<a
					href="https://secundo.ai"
					target="_blank"
					rel="noopener noreferrer"
					aria-label="Secundo AI"
					class="group"
				>
					<SecundoLogo
						class="h-2.5 w-auto text-accent transition-[filter] duration-300 group-hover:brightness-150"
					/>
				</a>
			</div>
			<span class="font-mono text-xs tracking-wide text-accent uppercase md:text-sm">
				&copy; MMXXVI CCA
			</span>
		</div>
	</div>
</footer>
