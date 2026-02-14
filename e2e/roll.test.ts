import { expect, test } from '@playwright/test';

import { buildAgent, clearDatabase, PAGE_SIZE, seedAgent, seedAgents } from './convex-utils';

test.beforeEach(async () => {
	await clearDatabase();
});

test('shows seeded College agent when no agents are registered', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('navigation').getByRole('link', { name: 'Roll of Arms' }).click();
	await expect(
		page.getByRole('link', { name: /College of Crustaceous Arms.*CCA-1/i })
	).toBeVisible();
	await expect(page.getByText(/no agents/i)).not.toBeVisible();
});

test('paginates with "See more arms" button', async ({ page }) => {
	await seedAgents(PAGE_SIZE + 5);

	await page.goto('/');
	await page.getByRole('navigation').getByRole('link', { name: 'Roll of Arms' }).click();
	const agentLinks = page.getByRole('link', { name: /CCA-\d+/ });
	await expect(agentLinks).toHaveCount(PAGE_SIZE);
	await expect(page.getByText('Agent 005')).not.toBeVisible();
	await expect(page.getByText('Agent 025')).toBeVisible();
	await expect(page.getByText('Agent 006')).toBeVisible();

	const seeMoreButton = page.getByRole('button', { name: 'See more arms' });
	await expect(seeMoreButton).toBeVisible();

	await seeMoreButton.click();
	await expect(agentLinks).toHaveCount(PAGE_SIZE + 5);
	await expect(page.getByText('Agent 005')).toBeVisible();
	await expect(page.getByText('Agent 001')).toBeVisible();
	await expect(seeMoreButton).not.toBeVisible();
});

test('displays seeded agents', async ({ page }) => {
	await seedAgent(buildAgent({ ccaNumber: 1, displayName: 'Test Agent Alpha' }));
	await seedAgent(buildAgent({ ccaNumber: 2, displayName: 'Test Agent Beta' }));

	await page.goto('/');
	await page.getByRole('navigation').getByRole('link', { name: 'Roll of Arms' }).click();
	await expect(page.getByText('Test Agent Alpha')).toBeVisible();
	await expect(page.getByText('Test Agent Beta')).toBeVisible();
	await expect(page.getByText('CCA-2')).toBeVisible();
	await expect(page.getByText('CCA-1')).toBeVisible();
});
