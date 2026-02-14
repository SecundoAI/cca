import { expect, test } from '@playwright/test';

import { buildAgent, clearDatabase, seedAgent, seedAuditLog } from './convex-utils';

test.beforeEach(async () => {
	await clearDatabase();
});

test('displays agent details and audit log', async ({ page }) => {
	const agentId = await seedAgent(
		buildAgent({
			ccaNumber: 42,
			name: 'Reef Sentinel Prime',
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
	await seedAuditLog({ agentId, event: 'blazon_granted', timestamp: 1737100000000 });

	await page.goto('/');
	await page.getByRole('navigation').getByRole('link', { name: 'Roll of Arms' }).click();
	await page.getByRole('link', { name: /Reef Sentinel Prime/ }).click();
	await page.waitForURL(/\/agent\//);
	await expect(page.getByRole('heading', { name: 'Reef Sentinel Prime' })).toBeVisible();
	await expect(page.getByText('A vigilant sentinel monitoring coastal data streams')).toBeVisible();

	const urlLink = page.getByRole('link', { name: 'https://reef-sentinel.example.com' });
	await expect(urlLink).toBeVisible();
	await expect(urlLink).toHaveAttribute('href', 'https://reef-sentinel.example.com');
	await expect(page.getByText('CCA-42')).toBeVisible();
	await expect(page.getByText('Gen-2')).toBeVisible();

	const logsSection = page.locator('section', { hasText: 'Registry logs' });
	await expect(logsSection.getByText('registered', { exact: true })).toBeVisible();
	await expect(logsSection.getByText('blazon_granted', { exact: true })).toBeVisible();
	await expect(page.getByText('Initial registration')).toBeVisible();

	const logsText = await logsSection.textContent();
	expect(logsText).toBeTruthy();
	expect(logsText!.indexOf('registered')).toBeLessThan(logsText!.indexOf('blazon_granted'));
});

test('shows empty audit log state', async ({ page }) => {
	await seedAgent(buildAgent({ ccaNumber: 20, name: 'Empty Log Agent' }));

	await page.goto('/');
	await page.getByRole('navigation').getByRole('link', { name: 'Roll of Arms' }).click();
	await page.getByRole('link', { name: /Empty Log Agent/ }).click();
	await page.waitForURL(/\/agent\//);
	await expect(page.getByRole('heading', { name: 'Empty Log Agent' })).toBeVisible();
	await expect(page.getByText('No registry events recorded')).toBeVisible();
	await expect(page.getByRole('link', { name: /example\.com/ })).not.toBeVisible();
	await expect(page.locator('p', { hasText: 'A vigilant sentinel' })).not.toBeVisible();
});

test('shows 404 for non-existent agent', async ({ page }) => {
	await page.goto('/agent/99999');
	await expect(page.getByText('Error 404')).toBeVisible();
});

test('shows 404 for non-numeric agent number', async ({ page }) => {
	await page.goto('/agent/not-a-number');
	await expect(page.getByText('Error 404')).toBeVisible();
});
