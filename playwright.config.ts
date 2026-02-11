import { defineConfig } from '@playwright/test';
import { CONVEX_READY_MESSAGE } from './scripts/server-ready';

const isCI = process.env.CI === 'true';

export default defineConfig({
	webServer: [
		{
			command: 'bun run server',
			stdout: 'pipe',
			wait: { stdout: new RegExp(CONVEX_READY_MESSAGE) },
			reuseExistingServer: !isCI
		},
		{
			command: 'bun run build && bun run preview',
			port: 4173
		}
	],
	testDir: 'e2e',
	workers: 1,
	use: {
		baseURL: 'http://localhost:4173'
	}
});
