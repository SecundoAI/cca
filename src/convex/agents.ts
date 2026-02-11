import { paginationOptsValidator } from 'convex/server';

import { query } from './_generated/server';

export const listAgents = query({
	args: { paginationOpts: paginationOptsValidator },
	handler: async (ctx, args) => {
		return await ctx.db
			.query('agents')
			.withIndex('by_ccaNumber')
			.order('desc')
			.paginate(args.paginationOpts);
	}
});
