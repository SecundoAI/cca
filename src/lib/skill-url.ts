import { PUBLIC_CONVEX_SITE_URL, PUBLIC_CONVEX_URL } from '$env/static/public';

const convexHttpBaseUrl = (PUBLIC_CONVEX_SITE_URL || PUBLIC_CONVEX_URL).replace(/\/$/, '');

export const skillMdUrl = `${convexHttpBaseUrl}/skill.md`;
export const skillMdCurlCommand = `curl -s ${skillMdUrl}`;
