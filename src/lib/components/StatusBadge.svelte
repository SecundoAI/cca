<script lang="ts">
	import type { AgentStatus } from '$lib/data/sampleAgents';

	interface Props {
		status: AgentStatus;
		size?: 'sm' | 'md' | 'lg';
		class?: string;
	}

	let { status, size = 'md', class: className = '' }: Props = $props();

	const statusConfig = {
		active: { label: 'Active', color: 'bg-vert', textColor: 'text-argent' },
		suspended: { label: 'Suspended', color: 'bg-or', textColor: 'text-sable' },
		revoked: { label: 'Revoked', color: 'bg-gules', textColor: 'text-argent' }
	};

	const sizeClasses = {
		sm: 'px-2 py-0.5 text-xs',
		md: 'px-3 py-1 text-sm',
		lg: 'px-4 py-1.5 text-base'
	};

	const config = $derived(statusConfig[status]);
</script>

<span
	class="{config.color} {config.textColor} {sizeClasses[
		size
	]} inline-flex items-center font-semibold tracking-wide uppercase {className}"
>
	{config.label}
</span>
