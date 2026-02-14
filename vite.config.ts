import { sentrySvelteKit } from '@sentry/sveltekit';
import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

const sentryPluginEnabled =
	Boolean(process.env.SENTRY_AUTH_TOKEN) &&
	Boolean(process.env.SENTRY_ORG) &&
	Boolean(process.env.SENTRY_PROJECT);

const plugins = [
	tailwindcss(),
	...(sentryPluginEnabled
		? [
				sentrySvelteKit({
					sourceMapsUploadOptions: {
						authToken: process.env.SENTRY_AUTH_TOKEN,
						org: process.env.SENTRY_ORG,
						project: process.env.SENTRY_PROJECT
					}
				})
			]
		: []),
	sveltekit()
];

export default defineConfig({
	plugins,
	build: {
		sourcemap: true
	},
	server: {
		watch: {
			usePolling: true,
			interval: 200
		}
	}
});
