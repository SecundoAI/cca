import { customAction, customMutation, customQuery } from 'convex-helpers/server/customFunctions';

import {
	action as baseAction,
	mutation as baseMutation,
	query as baseQuery
} from '../_generated/server';

function ensureDevEnvironment() {
	if (process.env.DANGEROUSLY_RUN_IN_DEV !== 'true') {
		throw new Error('Dev functions are disabled in production');
	}
}

export const devQuery = customQuery(baseQuery, {
	args: {},
	input: async () => {
		ensureDevEnvironment();
		return { ctx: {}, args: {} };
	}
});

export const devMutation = customMutation(baseMutation, {
	args: {},
	input: async () => {
		ensureDevEnvironment();
		return { ctx: {}, args: {} };
	}
});

export const devAction = customAction(baseAction, {
	args: {},
	input: async () => {
		ensureDevEnvironment();
		return { ctx: {}, args: {} };
	}
});
