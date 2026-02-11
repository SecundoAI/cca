import { error } from '@sveltejs/kit';
import { ConvexHttpClient } from 'convex/browser';
import { PUBLIC_CONVEX_URL } from '$env/static/public';
import { api } from '$convex/_generated/api';
import type { PageLoad } from './$types';

const convex = new ConvexHttpClient(PUBLIC_CONVEX_URL);

export const load = (async ({ params }) => {
	const ccaNumber = Number(params.id);
	if (Number.isNaN(ccaNumber)) {
		error(404, 'Invalid agent number');
	}

	const agent = await convex.query(api.agents.getAgentByCcaNumber, { ccaNumber });
	if (!agent) {
		error(404, 'Agent not found');
	}

	return { agent };
}) satisfies PageLoad;
