<script lang="ts">
	import { resolve } from '$app/paths';

	let { activePath }: { activePath?: string } = $props();
</script>

<header class="border-b border-border py-4 md:py-6">
	<nav class="container mx-auto flex items-center justify-center gap-6 px-6 md:gap-16">
		<a
			href={resolve('/about')}
			class="font-mono text-xs tracking-widest text-text-muted uppercase transition-colors hover:text-text md:text-sm"
			class:text-text={activePath === '/about'}
		>
			ABOUT
		</a>
		<a
			href={resolve('/roll')}
			class="font-mono text-xs tracking-widest text-text-muted uppercase transition-colors hover:text-text md:text-sm"
			class:text-text={activePath === '/roll'}
		>
			ROLL OF ARMS
		</a>
		<a
			href="#"
			class="font-mono text-xs tracking-widest text-text-muted uppercase transition-colors hover:text-text md:text-sm"
			class:text-text={activePath === '/docs'}
		>
			DOCS
		</a>
	</nav>
</header>
