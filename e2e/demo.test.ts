import { expect, test } from '@playwright/test';

test('home page has expected h1', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('h1')).toBeVisible();
});

test('sigil generator produces deterministic output', async ({ page }) => {
	await page.goto('/');

	await page.getByTestId('sigil-input').fill('test-agent-001');
	await page.getByTestId('generate-btn').click();

	await expect(page.getByTestId('sigil-output')).toBeVisible();
	await expect(page.locator('svg')).toBeVisible();
	await expect(page.getByTestId('human-blazon')).toBeVisible();
	await expect(page.getByTestId('machine-blazon')).toBeVisible();

	const blazon1 = await page.getByTestId('human-blazon').textContent();

	await page.getByTestId('sigil-input').fill('test-agent-001');
	await page.getByTestId('generate-btn').click();

	const blazon2 = await page.getByTestId('human-blazon').textContent();
	expect(blazon1).toBe(blazon2);
});
