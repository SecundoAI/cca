import { PUBLIC_CONVEX_SITE_URL } from '$env/static/public';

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
	const explicitSiteUrl = PUBLIC_CONVEX_SITE_URL?.trim();
	if (explicitSiteUrl) {
		const normalized = explicitSiteUrl.replace(/\/$/, '');
		const parsed = parseHttpUrl(normalized);
		if (parsed) {
			return parsed.origin;
		}
	}

	return '';
}

const convexHttpBaseUrl = getSkillActionBaseUrl();

export const skillMdUrl = convexHttpBaseUrl ? `${convexHttpBaseUrl}/skill.md` : FALLBACK_SKILL_URL;
export const skillMdCurlCommand = `curl -s ${skillMdUrl}`;
