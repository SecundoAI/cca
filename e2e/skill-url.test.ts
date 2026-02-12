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

let expectedSkillUrl: string | null = null;
let testBranch: 'canonical' | 'fallback' | null = null;

test.beforeAll(async () => {
	const canonicalSiteUrl = process.env.PUBLIC_CONVEX_SITE_URL?.trim();
	const convexUrl = process.env.PUBLIC_CONVEX_URL?.trim();

	// Determine which branch we're testing based on environment
	if (canonicalSiteUrl) {
		expectedSkillUrl = `${canonicalSiteUrl.replace(/\/$/, '')}/skill.md`;
		testBranch = 'canonical';
	} else if (convexUrl) {
		expectedSkillUrl = getConvexSiteFromCloudUrl();
		if (expectedSkillUrl) {
			testBranch = 'fallback';
		} else {
			test.skip(true, 'Unable to derive fallback skill URL from PUBLIC_CONVEX_URL');
		}
	} else {
		test.skip(true, 'PUBLIC_CONVEX_URL or PUBLIC_CONVEX_SITE_URL is required for skill URL tests');
	}
});

test('skill action URL uses explicit PUBLIC_CONVEX_SITE_URL when provided (canonical branch)', async ({
	page
}) => {
	const canonicalSiteUrl = process.env.PUBLIC_CONVEX_SITE_URL?.trim();
	test.skip(!canonicalSiteUrl, 'This test targets canonical site URL branch; not configured');

	if (!expectedSkillUrl || testBranch !== 'canonical') {
		test.skip(true, 'Skipping canonical branch test');
	}

	const response = await page.goto('/');
	expect(response?.status()).toBe(200);

	const skillLink = page.getByRole('navigation').getByRole('link', { name: 'Skill' });
	await expect(skillLink).toBeVisible();
	await expect(skillLink).toHaveAttribute('href', expectedSkillUrl!);
});

test('skill action URL falls back to derived convex.site host when canonical site URL is missing (fallback branch)', async ({
	page
}) => {
	const canonicalSiteUrl = process.env.PUBLIC_CONVEX_SITE_URL?.trim();
	test.skip(
		Boolean(canonicalSiteUrl),
		'This test targets fallback branch; canonical site URL is configured'
	);

	if (!expectedSkillUrl || testBranch !== 'fallback') {
		test.skip(true, 'Skipping fallback branch test');
	}

	const response = await page.goto('/');
	expect(response?.status()).toBe(200);

	const skillLink = page.getByRole('navigation').getByRole('link', { name: 'Skill' });
	await expect(skillLink).toBeVisible();
	await expect(skillLink).toHaveAttribute('href', expectedSkillUrl!);
});
