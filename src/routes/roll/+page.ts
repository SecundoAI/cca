import { ConvexHttpClient } from 'convex/browser';
import { PUBLIC_CONVEX_URL } from '$env/static/public';
import { api } from '$convex/_generated/api';

const convex = new ConvexHttpClient(PUBLIC_CONVEX_URL);

export const load = async () => {
	try {
		await convex.mutation(api.agents.ensureCollegeAgent, {});
	} catch (error) {
		console.error('Failed to seed College agent:', error);
	}

	return {};
};
