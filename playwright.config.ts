import { defineConfig } from '@playwright/test';

const isCI = process.env.CI === 'true';

export default defineConfig({
	webServer: [
		...(isCI
			? [
					{
						command: 'bun run setup:local-convex',
						port: 3210
					}
				]
			: []),
		{
			command: 'bun run build && bun run preview',
			port: 4173
		}
	],
	testDir: 'e2e',
	use: {
		baseURL: 'http://localhost:4173'
	}
});
