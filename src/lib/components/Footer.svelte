<script lang="ts">
	import { resolve } from '$app/paths';
	import SecundoLogo from './SecundoLogo.svelte';
</script>

<footer class="bg-overlay-dark">
	<div class="container mx-auto flex items-start justify-between px-6 py-12">
		<div class="font-display text-[32px] leading-tight tracking-tighter text-text">
			<span class="font-semibold">College</span>
			<span class="font-light italic">of</span>
			<span class="font-semibold">Crustaceous Arms</span>
		</div>

		<div class="flex gap-24">
			<div class="flex flex-col gap-2">
				<span class="font-mono text-sm tracking-wide text-accent uppercase">REGISTRY</span>
				<a
					href={resolve('/roll')}
					class="font-mono text-sm tracking-wide text-text-secondary uppercase transition-colors hover:text-text"
				>
					ROLL OF ARMS
				</a>
			</div>

			<div class="flex flex-col gap-2">
				<span class="font-mono text-sm tracking-wide text-accent uppercase">CCA</span>
				<a
					href={resolve('/about')}
					class="font-mono text-sm tracking-wide text-text-secondary uppercase transition-colors hover:text-text"
				>
					ABOUT
				</a>
				<a
					href="#"
					class="font-mono text-sm tracking-wide text-text-secondary uppercase transition-colors hover:text-text"
				>
					SPONSORS
				</a>
				<a
					href="#"
					class="font-mono text-sm tracking-wide text-text-secondary uppercase transition-colors hover:text-text"
				>
					ADVISORS
				</a>
			</div>

			<div class="flex flex-col gap-2">
				<span class="font-mono text-sm tracking-wide text-accent uppercase">LINKS</span>
				<a
					href="#"
					class="font-mono text-sm tracking-wide text-text-secondary uppercase transition-colors hover:text-text"
				>
					DOCS
				</a>
				<a
					href="#"
					class="font-mono text-sm tracking-wide text-text-secondary uppercase transition-colors hover:text-text"
				>
					GITHUB
				</a>
			</div>
		</div>
	</div>

	<div class="border-t border-border">
		<div class="container mx-auto flex items-center justify-between px-6 py-6">
			<div class="flex items-center gap-3">
				<span class="font-mono text-sm tracking-wide text-accent uppercase">A PROJECT BY</span>
				<a href="https://secundo.ai" target="_blank" rel="noopener noreferrer">
					<SecundoLogo class="h-3 w-[94px] text-accent" />
				</a>
			</div>
			<span class="font-mono text-sm tracking-wide text-accent uppercase"> &copy; MMXXVI CCA </span>
		</div>
	</div>
</footer>
