import { env } from '$env/dynamic/public';
import { PUBLIC_CONVEX_URL } from '$env/static/public';

const canonicalConvexApiUrl = PUBLIC_CONVEX_URL.replace(/\/$/, '');

function deriveHttpActionsUrl(apiUrl: string) {
	if (apiUrl.endsWith('.convex.cloud')) {
		return apiUrl.replace(/\.convex\.cloud$/, '.convex.site');
	}

	let parsed: URL;

	try {
		parsed = new URL(apiUrl);
	} catch {
		return apiUrl;
	}

	if (parsed.hostname.startsWith('api.')) {
		parsed.hostname = `actions.${parsed.hostname.slice(4)}`;
		return parsed.origin;
	}

	return apiUrl;
}

const convexHttpBaseUrl = (
	env.PUBLIC_CONVEX_SITE_URL || deriveHttpActionsUrl(canonicalConvexApiUrl)
).replace(/\/$/, '');

export const skillMdUrl = `${convexHttpBaseUrl}/skill.md`;
export const skillMdCurlCommand = `curl -s ${skillMdUrl}`;
