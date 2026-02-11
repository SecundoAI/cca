import { defineConfig, devices } from '@playwright/test';
import { CONVEX_READY_MESSAGE } from './scripts/server-ready';

const isCI = process.env.CI === 'true';

export enum Projects {
	DESKTOP_CHROMIUM = 'desktop',
	MOBILE_WEBKIT = 'mobile'
}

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
	snapshotPathTemplate: '{testDir}/{testFilePath}-snapshots/{arg}-{projectName}{ext}',
	use: {
		baseURL: 'http://localhost:4173',
		trace: 'retain-on-failure'
	},
	projects: [
		{
			name: Projects.DESKTOP_CHROMIUM,
			use: {
				...devices['Desktop Chrome']
			}
		},
		{
			name: Projects.MOBILE_WEBKIT,
			use: {
				...devices['iPhone 13']
			}
		}
	]
});
