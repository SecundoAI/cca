import { expect, test } from '@playwright/test';

import { buildAgent, clearAgents, PAGE_SIZE, seedAgent, seedAgents } from './helpers';

test.beforeEach(async () => {
	await clearAgents();
});

test('shows empty state when no agents are registered', async ({ page }) => {
	await page.goto('/roll');
	await expect(page.getByText(/no agents/i)).toBeVisible();
});

test('paginates with "See more arms" button', async ({ page }) => {
	await seedAgents(PAGE_SIZE + 5);
	await page.goto('/roll');

	const agentLinks = page.locator('[data-testid="agent-list-item"]');
	await expect(agentLinks).toHaveCount(PAGE_SIZE);

	await expect(page.getByText('Agent 025')).toBeVisible();
	await expect(page.getByText('Agent 006')).toBeVisible();
	await expect(page.getByText('Agent 005')).not.toBeVisible();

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

	await page.goto('/roll');

	await expect(page.getByText('Test Agent Alpha')).toBeVisible();
	await expect(page.getByText('Test Agent Beta')).toBeVisible();

	await expect(page.getByText('CCA-2')).toBeVisible();
	await expect(page.getByText('CCA-1')).toBeVisible();
});
