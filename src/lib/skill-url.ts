import { PUBLIC_CONVEX_SITE_URL, PUBLIC_CONVEX_URL } from '$env/static/public';

const FALLBACK_SKILL_URL = '/skill.md';

function parseHttpUrl(value: string) {
	try {
		const parsed = new URL(value);
		if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
			return null;
		}
		return parsed;
	} catch {
		return null;
	}
}

function getSkillActionBaseUrl(): string {
	// Fallback 1: Try PUBLIC_CONVEX_SITE_URL if set and valid
	const explicitSiteUrl = PUBLIC_CONVEX_SITE_URL?.trim();
	if (explicitSiteUrl) {
		const normalized = explicitSiteUrl.replace(/\/$/, '');
		const parsed = parseHttpUrl(normalized);
		if (parsed) {
			return parsed.origin;
		}
	}

	// Fallback 2: Try PUBLIC_CONVEX_URL if valid and ends with .convex.cloud
	const publicConvexUrl = PUBLIC_CONVEX_URL?.trim();
	if (publicConvexUrl) {
		const parsedCloudUrl = parseHttpUrl(publicConvexUrl);
		if (parsedCloudUrl && parsedCloudUrl.hostname.endsWith('.convex.cloud')) {
			return `${parsedCloudUrl.protocol}//${parsedCloudUrl.hostname.replace(/\.convex\.cloud$/, '.convex.site')}`;
		}
	}

	// Fallback 3: Return empty string (no exception, safe graceful degradation)
	return '';
}

const convexHttpBaseUrl = getSkillActionBaseUrl();

export const skillMdUrl = convexHttpBaseUrl ? `${convexHttpBaseUrl}/skill.md` : FALLBACK_SKILL_URL;
export const skillMdCurlCommand = `curl -s ${skillMdUrl}`;
