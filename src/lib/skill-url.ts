import { PUBLIC_CONVEX_SITE_URL } from '$env/static/public';

if (!PUBLIC_CONVEX_SITE_URL) {
	throw new Error(
		'Missing PUBLIC_CONVEX_SITE_URL: required for actions-domain skill URLs (/skill.md). Set this env var in local/dev/CI before building or running checks.'
	);
}

const convexHttpBaseUrl = PUBLIC_CONVEX_SITE_URL.replace(/\/$/, '');

export const skillMdUrl = `${convexHttpBaseUrl}/skill.md`;
export const skillMdCurlCommand = `curl -s ${skillMdUrl}`;
