import { error } from '@sveltejs/kit';
import { ConvexHttpClient } from 'convex/browser';
import { PUBLIC_CONVEX_URL } from '$env/static/public';
import { api } from '$convex/_generated/api';
import type { PageLoad } from './$types';

const convex = new ConvexHttpClient(PUBLIC_CONVEX_URL);

export const load = (async ({ params }) => {
	const ccaNumber = Number(params.id);
	if (!Number.isInteger(ccaNumber) || ccaNumber < 1) {
		error(404, 'The College finds no grant bearing such a number');
	}

	let agent;
	try {
		agent = await convex.query(api.agents.getAgentByCcaNumber, { ccaNumber });
	} catch {
		error(503, 'The College is momentarily unable to consult its records');
	}
	if (!agent) {
		error(404, 'No agent bearing this number has petitioned the College');
	}

	return { agent };
}) satisfies PageLoad;
