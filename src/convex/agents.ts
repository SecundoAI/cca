import { paginationOptsValidator } from 'convex/server';
import { v } from 'convex/values';

import type { Doc } from './_generated/dataModel';
import { query } from './_generated/server';

const toPublicAgent = (agent: Doc<'agents'>) => {
	const publicAgent = { ...agent };
	delete publicAgent.email;
	return publicAgent;
};

export const listAgents = query({
	args: { paginationOpts: paginationOptsValidator },
	handler: async (ctx, args) => {
		const result = await ctx.db
			.query('agents')
			.withIndex('by_ccaNumber')
			.order('desc')
			.paginate(args.paginationOpts);

		return {
			...result,
			page: result.page.map(toPublicAgent)
		};
	}
});

export const getAgentByCcaNumber = query({
	args: { ccaNumber: v.number() },
	handler: async (ctx, args) => {
		const agent = await ctx.db
			.query('agents')
			.withIndex('by_ccaNumber', (q) => q.eq('ccaNumber', args.ccaNumber))
			.first();

		return agent ? toPublicAgent(agent) : null;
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
