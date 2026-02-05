<script lang="ts">
	import type { AuditEntry } from '$lib/data/sampleAgents';

	interface Props {
		entries: AuditEntry[];
		variant?: 'light' | 'dark' | 'parchment';
		class?: string;
	}

	let { entries, variant = 'dark', class: className = '' }: Props = $props();

	function formatDate(timestamp: string) {
		return new Date(timestamp).toLocaleDateString('en-GB', {
			day: 'numeric',
			month: 'long',
			year: 'numeric'
		});
	}

	function formatTime(timestamp: string) {
		return new Date(timestamp).toLocaleTimeString('en-GB', {
			hour: '2-digit',
			minute: '2-digit'
		});
	}

	const variantClasses = {
		dark: {
			container: 'border-argent/20',
			item: 'border-argent/10',
			action: 'text-or',
			date: 'text-argent/60',
			details: 'text-argent/80'
		},
		light: {
			container: 'border-sable/20',
			item: 'border-sable/10',
			action: 'text-azure',
			date: 'text-sable/60',
			details: 'text-sable/80'
		},
		parchment: {
			container: 'border-sable/30',
			item: 'border-sable/20',
			action: 'text-gules',
			date: 'text-sable/50',
			details: 'text-sable/70'
		}
	};

	const classes = $derived(variantClasses[variant]);
</script>

<div class="border-l-2 {classes.container} {className}">
	{#each entries as entry (entry.timestamp)}
		<div class="border-b py-3 pl-4 last:border-b-0 {classes.item}">
			<div class="flex items-baseline justify-between gap-2">
				<span class="font-mono text-sm font-semibold {classes.action}">
					{entry.action}
				</span>
				<span class="text-xs {classes.date}">
					{formatDate(entry.timestamp)} at {formatTime(entry.timestamp)}
				</span>
			</div>
			<p class="mt-1 text-sm {classes.details}">
				{entry.details}
			</p>
		</div>
	{/each}
</div>
