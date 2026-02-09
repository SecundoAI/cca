<script lang="ts">
	import './layout.css';
	let { children } = $props();
</script>

<div>
	{@render children()}
</div>
