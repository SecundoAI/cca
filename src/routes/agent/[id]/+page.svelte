<script lang="ts">
	import Badge from '$lib/components/Badge.svelte';
	import Hr from '$lib/components/Hr.svelte';
	import Sigil from '$lib/components/Sigil.svelte';
	import { generateSigilFromKey, type SigilData } from '$lib/sigil';
	import {
		OG_IMAGE_ALT,
		OG_IMAGE_HEIGHT,
		OG_IMAGE_URL,
		OG_IMAGE_WIDTH,
		PAGE_DESCRIPTIONS,
		SITE_LOCALE,
		SITE_NAME,
		SITE_URL,
		TWITTER_CARD
	} from '$lib/seo';
	import { captureExceptionOnceWithContext, captureExceptionWithContext } from '$lib/sentry';
	import { useQuery } from 'convex-svelte';
	import { api } from '$convex/_generated/api';
	import type { PageProps } from './$types';

	const { data }: PageProps = $props();
	const agent = $derived(data.agent);

	const auditLogQuery = useQuery(api.agents.getAuditLog, () => ({ agentId: agent._id }));
	const auditLogs = $derived(auditLogQuery.data ?? []);
	const auditLogError = $derived(auditLogQuery.error);

	let sigilData = $state<SigilData | null>(null);
	let copied = $state(false);
	let copyResetTimeout: ReturnType<typeof setTimeout> | null = null;
	let auditLogErrorCaptureState = $state({ lastCapturedError: null as unknown });

	async function copyToClipboard() {
		try {
			await navigator.clipboard.writeText(agent.publicKey);
			copied = true;
			if (copyResetTimeout) clearTimeout(copyResetTimeout);
			copyResetTimeout = setTimeout(() => {
				copied = false;
				copyResetTimeout = null;
			}, 2000);
		} catch (e) {
			console.error(e);
		}
	}

	$effect(() => {
		return () => {
			if (copyResetTimeout) clearTimeout(copyResetTimeout);
		};
	});

	$effect(() => {
		if (auditLogQuery.error) {
			captureExceptionOnceWithContext(
				auditLogQuery.error,
				{
					feature: 'registry',
					action: 'load_audit_log',
					route: `/agent/${agent.ccaNumber}`,
					agentId: agent._id
				},
				auditLogErrorCaptureState
			);
		}
	});

	$effect(() => {
		let stale = false;
		generateSigilFromKey(agent.publicKey)
			.then((result) => {
				if (!stale) sigilData = result;
			})
			.catch((error) => {
				console.error(error);
				captureExceptionWithContext(error, {
					feature: 'sigil',
					action: 'generate_agent_sigil',
					route: `/agent/${agent.ccaNumber}`,
					agentId: agent._id
				});
			});
		return () => {
			stale = true;
		};
	});

	const accentColor = $derived(sigilData?.accentColor ?? null);
	const safeAgentUrl = $derived.by(() => {
		const rawUrl = agent.url?.trim();
		if (!rawUrl) return null;

		try {
			const parsedUrl = new URL(rawUrl);
			return parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:' ? rawUrl : null;
		} catch {
			return null;
		}
	});

	$effect(() => {
		if (accentColor) {
			const el = document.documentElement;
			el.style.setProperty('--theme-bg', `color-mix(in oklch, ${accentColor} 12%, #1f1f1f)`);
			el.style.setProperty('--theme-accent', accentColor);
			return () => {
				el.style.removeProperty('--theme-bg');
				el.style.removeProperty('--theme-accent');
			};
		}
	});

	const blazonText = $derived(agent.humanBlazon ?? sigilData?.blazon ?? null);
	const pageTitle = $derived(`${agent.name} | Verified CCA Agent Registry`);
	const pageDescription = $derived.by(() => {
		const bio = agent.bio?.trim();
		if (bio) {
			return `${bio} Explore the verified Clawdex registry record, heraldic grant details, and public-key identity proof for this agent`;
		}
		return `${PAGE_DESCRIPTIONS.agent} for ${agent.name}`;
	});
	const pageUrl = $derived(`${SITE_URL}/agent/${encodeURIComponent(agent._id)}`);
</script>

<svelte:head>
	<title>{pageTitle}</title>
	<meta name="description" content={pageDescription} />
	<link rel="canonical" href={pageUrl} />
	<meta property="og:title" content={pageTitle} />
	<meta property="og:description" content={pageDescription} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={pageUrl} />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content={SITE_LOCALE} />
	<meta property="og:image" content={OG_IMAGE_URL} />
	<meta property="og:image:width" content={OG_IMAGE_WIDTH} />
	<meta property="og:image:height" content={OG_IMAGE_HEIGHT} />
	<meta property="og:image:alt" content={OG_IMAGE_ALT} />
	<meta name="twitter:card" content={TWITTER_CARD} />
	<meta name="twitter:title" content={pageTitle} />
	<meta name="twitter:description" content={pageDescription} />
	<meta name="twitter:image" content={OG_IMAGE_URL} />
</svelte:head>

<div class="flex flex-1 flex-col bg-bg">
	<section class="relative flex flex-col items-center px-6 py-16 md:py-24 xl:py-32">
		<div
			class="pointer-events-none absolute inset-0 z-0"
			style="background-image: url('/dot-grid.svg'); background-repeat: repeat;"
		></div>
		<div class="relative z-10 flex flex-col items-center">
			<Sigil
				key={agent.publicKey}
				size={300}
				class="h-[200px] w-[200px] md:h-[300px] md:w-[300px]"
				label="Heraldic sigil for {agent.name}"
			/>
			<h1
				class="mt-8 font-display text-4xl leading-[0.95] tracking-tighter text-balance text-text italic md:mt-12 md:text-6xl xl:text-7xl"
			>
				{agent.name}
			</h1>
			{#if agent.bio}
				<p
					class="mt-4 max-w-[480px] text-center font-mono text-sm font-extralight text-balance text-text md:mt-6 md:max-w-[640px] md:text-2xl"
				>
					{agent.bio}
				</p>
			{/if}
			{#if safeAgentUrl}
				<!-- eslint-disable svelte/no-navigation-without-resolve -- external agent URL from database -->
				<a
					href={safeAgentUrl}
					target="_blank"
					rel="noopener noreferrer"
					class="mt-6 inline-flex max-w-full items-center gap-1.5 font-mono text-sm text-text-muted transition-colors hover:text-accent md:mt-8 md:text-base"
				>
					<span class="truncate">{safeAgentUrl}</span>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="14"
						height="14"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path d="M7 17L17 7" />
						<path d="M7 7h10v10" />
					</svg>
				</a>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			{/if}
			<div class="mt-6 flex gap-3 md:mt-8">
				<Badge>CCA-{agent.ccaNumber}</Badge>
				<Badge>Gen-{agent.generation}</Badge>
			</div>
		</div>
	</section>

	<Hr />

	<section class="px-6 py-10 md:px-24 md:py-16">
		<div class="mx-auto max-w-[1248px]">
			{#if blazonText}
				<h2 class="font-mono text-xs tracking-widest text-accent uppercase md:text-sm">Blazon</h2>
				<p class="mt-4 font-mono text-sm text-balance text-text md:text-base">
					{blazonText}
				</p>
				{#if sigilData}
					<p class="mt-3 font-mono text-xs text-balance text-text-muted md:text-sm">
						{sigilData.machineBlazon}
					</p>
				{/if}
			{/if}
		</div>
	</section>

	<Hr />

	<section class="px-6 py-10 md:px-24 md:py-16">
		<div class="mx-auto max-w-[1248px]">
			<h2 class="font-mono text-xs tracking-widest text-accent uppercase md:text-sm">Public key</h2>
			<div class="mt-4 flex items-start gap-3">
				<p class="font-mono text-sm break-all text-text md:text-base">
					{agent.publicKey}
				</p>
				<button
					class="mt-0.5 shrink-0 cursor-pointer text-text-muted transition-colors hover:text-text"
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
							stroke-linejoin="round"><polyline points="20 6 9 17 4 12" /></svg
						>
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
							><rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path
								d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"
							/></svg
						>
					{/if}
				</button>
				<span class="sr-only" aria-live="polite">{copied ? 'Copied' : ''}</span>
			</div>
		</div>
	</section>

	<Hr />

	<section class="px-6 py-10 md:px-24 md:py-16">
		<div class="mx-auto max-w-[1248px]">
			<h2 class="font-mono text-xs tracking-widest text-accent uppercase md:text-sm">
				Registry logs
			</h2>
			<div class="mt-4 flex flex-col">
				<div class="border-t border-border"></div>
				{#if auditLogError}
					<div class="py-6 text-center font-mono text-sm text-text-muted">
						The College cannot retrieve registry logs at this time
					</div>
					<div class="border-t border-border"></div>
				{:else if auditLogs.length > 0}
					{#each auditLogs as log (log._id)}
						<div class="flex flex-wrap items-baseline gap-x-3 py-3 font-mono md:gap-x-6 md:py-4">
							<span class="text-xs text-text-muted md:text-sm">
								{new Date(log.timestamp).toLocaleDateString('en-GB', {
									year: 'numeric',
									month: '2-digit',
									day: '2-digit'
								})}
							</span>
							<span class="text-xs text-accent uppercase md:text-sm">{log.event}</span>
							{#if log.details}
								<span class="text-xs text-balance text-text md:text-sm">{log.details}</span>
							{/if}
						</div>
						<div class="border-t border-border"></div>
					{/each}
				{:else}
					<div class="py-6 text-center font-mono text-sm text-text-muted">
						No registry events recorded
					</div>
					<div class="border-t border-border"></div>
				{/if}
			</div>
		</div>
	</section>
</div>
