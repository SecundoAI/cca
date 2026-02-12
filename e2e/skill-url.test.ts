import { expect, test } from '@playwright/test';
import { config } from 'dotenv';

config({ path: '.env.local', quiet: true });

function getConvexSiteFromCloudUrl() {
	const convexCloudUrl = process.env.PUBLIC_CONVEX_URL?.trim();

	if (!convexCloudUrl) {
		return null;
	}

	try {
		const parsedUrl = new URL(convexCloudUrl);
		if (!parsedUrl.hostname.endsWith('.convex.cloud')) {
			return null;
		}

		return `${parsedUrl.protocol}//${parsedUrl.hostname.replace(/\.convex\.cloud$/, '.convex.site')}/skill.md`;
	} catch {
		return null;
	}
}

test('skill action URL falls back to derived convex.site host when canonical site URL is missing', async ({
	page
}) => {
	const canonicalSiteUrl = process.env.PUBLIC_CONVEX_SITE_URL?.trim();
	test.skip(
		Boolean(canonicalSiteUrl),
		'canonical PUBLIC_CONVEX_SITE_URL is present; this test targets fallback behavior'
	);

	const fallbackSiteUrl = getConvexSiteFromCloudUrl();
	test.skip(!fallbackSiteUrl, 'PUBLIC_CONVEX_URL must be set and valid for fallback derivation');

	if (!fallbackSiteUrl) {
		return;
	}

	const response = await page.goto('/');
	const skillLink = page.getByRole('navigation').getByRole('link', { name: 'Skill' });
	expect(response?.status()).toBe(200);
	await expect(skillLink).toBeVisible();
	await expect(skillLink).toHaveAttribute('href', fallbackSiteUrl);
});

test('skill action URL uses explicit PUBLIC_CONVEX_SITE_URL when provided', async ({ page }) => {
	if (!process.env.PUBLIC_CONVEX_URL?.trim()) {
		test.skip(true, 'PUBLIC_CONVEX_URL is required for this test');
	}

	const canonicalSiteUrl = process.env.PUBLIC_CONVEX_SITE_URL?.trim();
	if (!canonicalSiteUrl) {
		test.skip(true, 'canonical PUBLIC_CONVEX_SITE_URL is required for this test');
	}

	const canonicalSiteUrlNoSlash = canonicalSiteUrl?.replace(/\/$/, '');
	test.skip(!canonicalSiteUrlNoSlash, 'canonical PUBLIC_CONVEX_SITE_URL is required for this test');

	const response = await page.goto('/');
	const skillLink = page.getByRole('navigation').getByRole('link', { name: 'Skill' });
	expect(response?.status()).toBe(200);
	await expect(skillLink).toBeVisible();
	await expect(skillLink).toHaveAttribute('href', `${canonicalSiteUrlNoSlash}/skill.md`);
});
