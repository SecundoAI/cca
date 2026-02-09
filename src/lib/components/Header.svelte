<script lang="ts">
	import { resolve } from '$app/paths';

	let { activePath }: { activePath?: string } = $props();
</script>

<header class="border-b border-border py-6">
	<nav class="container mx-auto flex items-center justify-center gap-16 px-6">
		<a
			href={resolve('/about')}
			class="font-mono text-sm tracking-widest text-text-muted uppercase transition-colors hover:text-text"
			class:text-text={activePath === '/about'}
		>
			ABOUT
		</a>
		<a
			href={resolve('/roll')}
			class="font-mono text-sm tracking-widest text-text-muted uppercase transition-colors hover:text-text"
			class:text-text={activePath === '/roll'}
		>
			ROLL OF ARMS
		</a>
		<a
			href="#"
			class="font-mono text-sm tracking-widest text-text-muted uppercase transition-colors hover:text-text"
			class:text-text={activePath === '/docs'}
		>
			DOCS
		</a>
	</nav>
</header>
