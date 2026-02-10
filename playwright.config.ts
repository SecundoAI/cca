import { defineConfig } from '@playwright/test';

export default defineConfig({
	webServer: [
		{
			command: 'bunx convex dev --local',
			port: 3210,
			reuseExistingServer: true
		},
		{
			command: 'bun run build && bun run preview',
			port: 4173
		}
	],
	testDir: 'e2e'
});
