import { PUBLIC_CONVEX_SITE_URL, PUBLIC_CONVEX_URL } from '$env/static/public';

function getSkillActionBaseUrl() {
	if (PUBLIC_CONVEX_SITE_URL?.trim()) {
		const normalized = PUBLIC_CONVEX_SITE_URL.trim().replace(/\/$/, '');
		try {
			new URL(normalized);
			return normalized;
		} catch {
			throw new Error(
				'Invalid PUBLIC_CONVEX_SITE_URL for actions-domain skill URLs (/skill.md). Provide a valid HTTPS URL.'
			);
		}
	}

	const publicConvexUrl = PUBLIC_CONVEX_URL?.trim();
	if (!publicConvexUrl) {
		throw new Error(
			'Missing or invalid actions URL: set PUBLIC_CONVEX_SITE_URL or provide a PUBLIC_CONVEX_URL ending in .convex.cloud.'
		);
	}

	const parsed = (() => {
		try {
			return new URL(publicConvexUrl);
		} catch {
			return null;
		}
	})();

	if (!parsed || !parsed.hostname.endsWith('.convex.cloud')) {
		throw new Error(
			'Missing or invalid actions URL: set PUBLIC_CONVEX_SITE_URL or provide a PUBLIC_CONVEX_URL ending in .convex.cloud.'
		);
	}

	return `${parsed.protocol}//${parsed.hostname.replace(/\.convex\.cloud$/, '.convex.site')}`;
}

const convexHttpBaseUrl = getSkillActionBaseUrl();

export const skillMdUrl = `${convexHttpBaseUrl}/skill.md`;
export const skillMdCurlCommand = `curl -s ${skillMdUrl}`;
