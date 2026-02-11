import { paginationOptsValidator } from 'convex/server';
import { v } from 'convex/values';

import { query } from './_generated/server';

export const listAgents = query({
	args: { paginationOpts: paginationOptsValidator },
	handler: async (ctx, args) => {
		return ctx.db
			.query('agents')
			.withIndex('by_ccaNumber')
			.order('desc')
			.paginate(args.paginationOpts);
	}
});

export const getAgentByCcaNumber = query({
	args: { ccaNumber: v.number() },
	handler: async (ctx, args) => {
		const agent = await ctx.db
			.query('agents')
			.withIndex('by_ccaNumber', (q) => q.eq('ccaNumber', args.ccaNumber))
			.first();

		return agent ?? null;
	}
});

export const getAuditLog = query({
	args: { agentId: v.id('agents') },
	handler: async (ctx, args) => {
		return ctx.db
			.query('auditLogs')
			.withIndex('by_agentId', (q) => q.eq('agentId', args.agentId))
			.order('asc')
			.take(20);
	}
});
