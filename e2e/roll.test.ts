import { expect, test } from '@playwright/test';

import { clearAgents, seedAgent } from './helpers';

test.beforeEach(async () => {
	await clearAgents();
});

test('shows empty state when no agents are registered', async ({ page }) => {
	await page.goto('/roll');
	await expect(page.getByText(/no agents/i)).toBeVisible();
});

test('displays seeded agents', async ({ page }) => {
	const now = Date.now();
	await seedAgent({
		publicKey: 'test-key-1',
		keyFingerprint: 'fp-1',
		displayName: 'Test Agent Alpha',
		description: 'A test agent',
		ccaNumber: 1,
		machineBlazon: 'test-blazon-1',
		humanBlazon: 'A test blazon',
		generation: 1,
		grantedAt: now,
		updatedAt: now,
		auditLog: [{ timestamp: now, event: 'registered', description: 'Initial registration' }]
	});

	await seedAgent({
		publicKey: 'test-key-2',
		keyFingerprint: 'fp-2',
		displayName: 'Test Agent Beta',
		description: 'Another test agent',
		ccaNumber: 2,
		machineBlazon: 'test-blazon-2',
		humanBlazon: 'Another test blazon',
		generation: 1,
		grantedAt: now,
		updatedAt: now,
		auditLog: [{ timestamp: now, event: 'registered', description: 'Initial registration' }]
	});

	await page.goto('/roll');

	await expect(page.getByText('Test Agent Alpha')).toBeVisible();
	await expect(page.getByText('Test Agent Beta')).toBeVisible();

	await expect(page.getByText('CCA-2')).toBeVisible();
	await expect(page.getByText('CCA-1')).toBeVisible();
});
