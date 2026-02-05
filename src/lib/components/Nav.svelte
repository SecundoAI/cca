<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';

	function isActive(href: string) {
		return page.url.pathname === href || page.url.pathname.startsWith(href + '/');
	}
</script>

<nav class="border-b border-peat bg-stone/80 backdrop-blur-sm">
	<div class="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 md:px-8">
		<a href={resolve('/')} class="font-serif text-lg tracking-wide text-mist hover:text-cloud">
			CCA
		</a>
		<div class="flex items-center gap-6">
			<a
				href={resolve('/roll')}
				class="font-mono text-sm transition-colors {isActive('/roll')
					? 'text-cloud'
					: 'text-fog hover:text-mist'}"
			>
				Roll of Arms
			</a>
			<a
				href={resolve('/explorer')}
				class="font-mono text-sm transition-colors {isActive('/explorer')
					? 'text-cloud'
					: 'text-fog hover:text-mist'}"
			>
				Explorer
			</a>
			<a
				href={resolve('/verify')}
				class="font-mono text-sm transition-colors {isActive('/verify')
					? 'text-cloud'
					: 'text-fog hover:text-mist'}"
			>
				Verify
			</a>
		</div>
	</div>
</nav>
