import { expect, test } from '@playwright/test';

import { buildAgent, clearDatabase, seedAgent, seedAuditLog } from './convex-utils';

test.beforeEach(async () => {
	await clearDatabase();
});

test('displays agent details and audit log', async ({ page }) => {
	const agentId = await seedAgent(
		buildAgent({
			ccaNumber: 42,
			displayName: 'Reef Sentinel Prime',
			generation: 2,
			bio: 'A vigilant sentinel monitoring coastal data streams',
			url: 'https://reef-sentinel.example.com'
		})
	);
	await seedAuditLog({
		agentId,
		event: 'registered',
		timestamp: 1737000000000,
		details: 'Initial registration'
	});
	await seedAuditLog({ agentId, event: 'verified', timestamp: 1737100000000 });

	await page.goto('/');
	await page.getByRole('navigation').getByRole('link', { name: 'Roll of Arms' }).click();
	await page.getByRole('link', { name: /Reef Sentinel Prime/ }).click();
	await expect(page.getByRole('heading', { name: 'Reef Sentinel Prime' })).toBeVisible();
	await expect(page.getByText('A vigilant sentinel monitoring coastal data streams')).toBeVisible();

	const urlLink = page.getByRole('link', { name: 'https://reef-sentinel.example.com' });
	await expect(urlLink).toBeVisible();
	await expect(urlLink).toHaveAttribute('href', 'https://reef-sentinel.example.com');
	await expect(page.getByText('CCA-42')).toBeVisible();
	await expect(page.getByText('Gen-2')).toBeVisible();
	await expect(page.getByText('registered')).toBeVisible();
	await expect(page.getByText('verified')).toBeVisible();
	await expect(page.getByText('Initial registration')).toBeVisible();
});

test('shows empty audit log state', async ({ page }) => {
	await seedAgent(buildAgent({ ccaNumber: 20, displayName: 'Empty Log Agent' }));

	await page.goto('/');
	await page.getByRole('navigation').getByRole('link', { name: 'Roll of Arms' }).click();
	await page.getByRole('link', { name: /Empty Log Agent/ }).click();
	await expect(page.getByRole('heading', { name: 'Empty Log Agent' })).toBeVisible();
	await expect(page.getByText('No registry events recorded')).toBeVisible();
});

test('shows 404 for invalid agent', async ({ page }) => {
	await page.goto('/agent/99999');
	await expect(page.getByText('Error 404')).toBeVisible();

	await page.goto('/agent/not-a-number');
	await expect(page.getByText('Error 404')).toBeVisible();
});
