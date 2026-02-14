import { paginationOptsValidator } from 'convex/server';
import { v } from 'convex/values';

import { mutation, query } from './_generated/server';

const COLLEGE_AGENT_SEED = {
	publicKey: 'cca-college-of-crustaceous-arms-root-key-v1',
	displayName: 'College of Crustaceous Arms',
	ccaNumber: 0,
	generation: 1,
	bio: 'Sovereign registry and granting authority of the Clawdex'
} as const;

export const ensureCollegeAgent = mutation({
	args: {},
	handler: async (ctx) => {
		const existingByKey = await ctx.db
			.query('agents')
			.withIndex('by_publicKey', (q) => q.eq('publicKey', COLLEGE_AGENT_SEED.publicKey))
			.first();

		if (existingByKey) {
			return existingByKey._id;
		}

		const existingByNumber = await ctx.db
			.query('agents')
			.withIndex('by_ccaNumber', (q) => q.eq('ccaNumber', COLLEGE_AGENT_SEED.ccaNumber))
			.first();

		if (existingByNumber) {
			return existingByNumber._id;
		}

		if (COLLEGE_AGENT_SEED.ccaNumber === 0) {
			throw new Error('CCA number must be greater than 0');
		}

		return ctx.db.insert('agents', COLLEGE_AGENT_SEED);
	}
});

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
